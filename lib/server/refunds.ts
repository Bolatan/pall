import {randomUUID} from 'node:crypto';
import mongoose from 'mongoose';
import {database,cleanText,HttpError} from './db';
import {actorFor,audit,rateLimit} from './auth';
import {providerCall,confirmedRefund,verifiedCharge,type Provider} from './payment-provider';
import type {Payment} from './payments';
import {getKind} from '@/lib/hub/catalog';
import {canModerate} from './hub';
import {trackedNotification} from './notifications';
import {queueApprovalAlerts,dispatchApprovalAlerts} from './approval-alerts';
type Refund={id:string;paymentRef:string;provider:Provider;actorId:string;requestedBy:string;amountMinor:number;reason:string;state:string;createdAt:Date;reviewedBy?:string;providerId?:string;providerStatus?:string;nextCheckAt?:Date;note?:string};
const financeRoles=['SUPER_ADMIN','PALACE_ADMIN','UNION_OFFICER'];
export async function requestRefund(req:Request,body:any){
 const a=(await actorFor(req))!,db=await database();await rateLimit('refund:'+a.id,10,60);
 const pay=await db.collection<Payment>('hub_payments').findOne({reference:cleanText(body.reference,70),state:'paid'});
 if(!pay||pay.actorId!==a.id&&!financeRoles.includes(a.role))throw new HttpError(403,'Refund request unavailable.');
 const amountMinor=Math.round(Number(body.amount)*100),reason=cleanText(body.reason,1000);
 if(!reason||!Number.isSafeInteger(amountMinor)||amountMinor<100||amountMinor>pay.amountMinor)throw new HttpError(400,'Enter a valid refund amount and reason.');
 if(pay.kind==='festival-event'&&amountMinor+(pay.refundedMinor||0)!==pay.amountMinor)throw new HttpError(400,'Event tickets require a full remaining-order refund.');
 const id='REF-'+randomUUID(),session=await mongoose.startSession();let alerts:string[]=[];
 try{await session.withTransaction(async()=>{
  const modified=await db.collection<Payment>('hub_payments').updateOne({reference:pay.reference,state:'paid',$expr:{$lte:[{$add:[{$ifNull:['$refundedMinor',0]},{$ifNull:['$refundReservedMinor',0]},amountMinor]},'$amountMinor']}},{$inc:{refundReservedMinor:amountMinor}},{session});
  if(!modified.matchedCount)throw new HttpError(409,'Refund amount exceeds the refundable balance.');
  if(pay.kind==='festival-event'&&await db.collection('hub_event_tickets').findOne({paymentRef:pay.reference,state:'checked_in'},{session}))throw new HttpError(409,'A checked-in ticket cannot be refunded through the automatic workflow. Contact the event administrator.');
  await db.collection<Refund>('hub_refunds').insertOne({id,paymentRef:pay.reference,actorId:pay.actorId,requestedBy:a.id,amountMinor,reason,provider:pay.provider,state:'requested',createdAt:new Date()},{session});
  alerts=await queueApprovalAlerts(db,a,{target:{type:'refund',id},label:'Payment refund request',roles:financeRoles,revision:id},session);
 });}finally{await session.endSession();}
 await dispatchApprovalAlerts(alerts);
 await audit(a,'REFUND_REQUESTED','FINANCIAL',id,{paymentRef:pay.reference,amountMinor});return {id,state:'requested'};
}
async function completeRefund(r:Refund,p:Payment,status:string,providerId?:string){
 const db=await database(),session=await mongoose.startSession();let changed=false;
 try{await session.withTransaction(async()=>{changed=false;
  const now=await db.collection<Refund>('hub_refunds').findOne({id:r.id},{session});if(!now||['processed','rejected','failed'].includes(now.state))return;
  const paid=await db.collection<Payment>('hub_payments').findOne({reference:r.paymentRef},{session});if(!paid)throw new HttpError(404,'Payment not found.');
  const result=await db.collection<Refund>('hub_refunds').updateOne({id:r.id,state:now.state},{$set:{state:'processed',providerStatus:status,providerId:providerId||now.providerId||'',processedAt:new Date()},$unset:{nextCheckAt:''}},{session});if(!result.modifiedCount)return;changed=true;
  const total=(paid.refundedMinor||0)+r.amountMinor,full=total===paid.amountMinor;
  await db.collection<Payment>('hub_payments').updateOne({reference:r.paymentRef},{$inc:{refundedMinor:r.amountMinor,refundReservedMinor:-r.amountMinor},...(full?{$set:{fulfilment:'refunded'}}:{})},{session});
  if(full&&paid.kind==='festival-event')await db.collection('hub_event_tickets').updateMany({paymentRef:paid.reference,state:'valid'},{$set:{state:'void',voidAt:new Date().toISOString()}},{session});
  // Only return stock when a full refund precedes fulfilment and the original quantity is reserved.
  if(full&&!paid.reservationReleased&&getKind(paid.kind)?.payment==='quantity'&&['pending','needs_review'].includes(paid.fulfilment||'')){
    await db.collection('hub_records').updateOne({id:paid.recordId},[{$set:{unitsCommitted:{$max:[0,{$subtract:[{$ifNull:['$unitsCommitted',0]},paid.quantity]}]}}}],{session});
    await db.collection('hub_payments').updateOne({reference:r.paymentRef},{$set:{reservationReleased:true}},{session});
  }
  if(full&&paid.targetRecordId){const other=await db.collection('hub_payments').findOne({reference:{$ne:paid.reference},targetRecordId:paid.targetRecordId,state:'paid',$expr:{$lt:[{$ifNull:['$refundedMinor',0]},'$amountMinor']}},{session});if(!other)await db.collection('hub_records').updateOne({id:paid.targetRecordId},{$unset:{featuredUntil:''}},{session});}
 });}finally{await session.endSession();}
 if(changed)await trackedNotification({email:p.email},'Ile-Ife refund confirmed',`Your refund has been confirmed by the payment provider.\n\nStatus: Confirmed\nAmount: NGN ${(r.amountMinor/100).toFixed(2)}\nRefund reference: ${r.id}\nReference: ${p.reference}`,p.actorId,r.id);
 return {state:'processed'};
}
async function releaseRefund(r:Refund,state:'rejected'|'failed',note:string,reviewedBy?:string){
 const db=await database(),session=await mongoose.startSession();try{await session.withTransaction(async()=>{const change=await db.collection<Refund>('hub_refunds').updateOne({id:r.id,state:r.state},{$set:{state,note,reviewedBy:reviewedBy||r.reviewedBy||''},$unset:{nextCheckAt:''}},{session});if(change.modifiedCount)await db.collection('hub_payments').updateOne({reference:r.paymentRef},{$inc:{refundReservedMinor:-r.amountMinor}},{session});});}finally{await session.endSession();}return {state};
}
async function checkRefund(r:Refund){
 const db=await database(),p=await db.collection<Payment>('hub_payments').findOne({reference:r.paymentRef});if(!p)throw new HttpError(404,'Payment not found.');
 let d:any;
 if(r.provider==='paystack'){const data=(await providerCall('paystack','/refund?reference='+encodeURIComponent(r.id))).data;d=Array.isArray(data)?data.find(x=>x.reference===r.id):null;}
 else if(r.providerId)d=(await providerCall('flutterwave','/refunds/'+encodeURIComponent(r.providerId))).data;
 // If a Flutterwave initiation timed out, match refund records via unique comment and known payment reference; never re-submit blindly.
 else {const data=(await providerCall('flutterwave','/refunds?per_page=50')).data;d=Array.isArray(data)?data.find(x=>String(x.comment||x.comments||'').includes(r.id)&&p.providerRef&&x.flw_ref===p.providerRef):null;}
 if(!d){await db.collection('hub_refunds').updateOne({id:r.id,state:{$nin:['processed','rejected','failed']}},{$set:{nextCheckAt:new Date(Date.now()+3600000),state:'needs_review',note:'Awaiting provider match; do not repeat refund blindly.'}});return {state:'needs_review'};}
 const match=r.provider==='paystack'?String(d.transaction?.id||d.transaction)===p.providerId&&d.currency==='NGN'&&Number(d.amount)===r.amountMinor&&d.reference===r.id:p.providerRef&&d.flw_ref===p.providerRef&&Math.round(Number(d.amount_refunded??d.amount)*100)===r.amountMinor;
 if(!match)throw new HttpError(409,'Refund provider details do not match the payment.');
 const providerStatus=String(d.status||'');
 if(confirmedRefund(r.provider,providerStatus))return completeRefund(r,p,providerStatus,String(d.id));
 if(['failed','cancelled'].includes(providerStatus))return releaseRefund(r,'failed','Provider reported '+providerStatus);
 await db.collection('hub_refunds').updateOne({id:r.id,state:{$nin:['processed','rejected','failed']}},{$set:{state:'processing',providerId:String(d.id),providerStatus,nextCheckAt:new Date(Date.now()+3600000)}});return {state:'processing'};
}
export async function reviewRefund(req:Request,body:any){
 const a=(await actorFor(req))!,db=await database(),r=await db.collection<Refund>('hub_refunds').findOne({id:cleanText(body.id,70)});if(!r)throw new HttpError(404,'Refund not found.');
 if(body.operation==='verify'){if(r.actorId!==a.id&&!financeRoles.includes(a.role))throw new HttpError(403,'Refund not available.');if(['requested','rejected','failed','processed'].includes(r.state))return {state:r.state};return checkRefund(r);}
 if(!financeRoles.includes(a.role)||r.requestedBy===a.id)throw new HttpError(403,'A separate finance administrator must approve or reject this refund.');
 const note=cleanText(body.note,1000);
 if(r.state!=='requested'||!note)throw new HttpError(409,'Only requested refunds can be reviewed; enter a review note.');
 if(body.operation==='reject'){await audit(a,'REFUND_REJECTED','FINANCIAL',r.id,{note});return releaseRefund(r,'rejected',note,a.id);}
 if(body.operation!=='approve')throw new HttpError(400,'Invalid refund action.');
 const p=await db.collection<Payment>('hub_payments').findOne({reference:r.paymentRef,state:'paid'});if(!p||!p.providerId)throw new HttpError(409,'Verified provider transaction missing.');
 if(p.provider==='flutterwave'&&!p.providerRef){const transaction=await providerCall('flutterwave','/transactions/'+encodeURIComponent(p.providerId)+'/verify');if(!verifiedCharge('flutterwave',transaction,p.reference,p.amountMinor)||!transaction.data.flw_ref)throw new HttpError(409,'Could not confirm legacy Flutterwave transaction.');p.providerRef=String(transaction.data.flw_ref);await db.collection('hub_payments').updateOne({reference:p.reference},{$set:{providerRef:p.providerRef}});}

 const claim=await db.collection<Refund>('hub_refunds').updateOne({id:r.id,state:'requested'},{$set:{state:'submitting',reviewedBy:a.id,note,nextCheckAt:new Date(Date.now()+300000)}});if(!claim.modifiedCount)throw new HttpError(409,'Refund already reviewed.');
 await audit(a,'REFUND_APPROVED','FINANCIAL',r.id,{note,amountMinor:r.amountMinor});
 try{const data=await (r.provider==='paystack'?providerCall('paystack','/refund',{transaction:p.reference,amount:r.amountMinor,currency:'NGN',reference:r.id,merchant_note:r.id+' '+note}):providerCall('flutterwave','/transactions/'+encodeURIComponent(p.providerId)+'/refund',{amount:r.amountMinor/100,comments:r.id}));
 await db.collection('hub_refunds').updateOne({id:r.id,state:'submitting'},{$set:{state:'processing',providerId:data.data?.id?String(data.data.id):'',providerStatus:String(data.data?.status||'pending'),nextCheckAt:new Date()}});
 }catch{await db.collection('hub_refunds').updateOne({id:r.id,state:'submitting'},{$set:{state:'needs_review',note:'Provider submission uncertain; verify before any additional refund.',nextCheckAt:new Date(Date.now()+300000)}});}
 const current=await db.collection<Refund>('hub_refunds').findOne({id:r.id});return {state:current?.state||'needs_review'};
}
export async function listRefunds(req:Request){const a=(await actorFor(req))!,db=await database(),params=new URL(req.url).searchParams,review=params.get('scope')==='review'&&financeRoles.includes(a.role),refund=cleanText(params.get('refund'),70),owned=params.get('scope')==='owned';const refs=owned?await db.collection<Payment>('hub_payments').distinct('reference',{ownerId:a.id,kind:{$in:['product','tour']}}):[];return db.collection<Refund>('hub_refunds').find({...(owned?{paymentRef:{$in:refs}}:review?{}:{actorId:a.id}),...(refund?{id:refund}:{})},{projection:{_id:0,actorId:0,requestedBy:0,reviewedBy:0,providerId:0}}).sort({createdAt:-1}).limit(200).toArray();}
export async function reconcileRefundEvent(provider:Provider,data:any){const db=await database(),id=String(data?.reference||''),fallback=String(data?.id||'');const r=await db.collection<Refund>('hub_refunds').findOne({provider,state:{$in:['submitting','processing','needs_review']},$or:[{id},{providerId:fallback&&fallback!=='0'?fallback:'__none__'}]});if(r)await checkRefund(r);}
export async function reconcileRefunds(limit=3){const db=await database(),rows=await db.collection<Refund>('hub_refunds').find({state:{$in:['submitting','processing','needs_review']},nextCheckAt:{$lte:new Date()}}).sort({nextCheckAt:1}).limit(limit).toArray();return Promise.all(rows.map(async r=>{try{return await checkRefund(r);}catch{await db.collection('hub_refunds').updateOne({id:r.id},{$set:{nextCheckAt:new Date(Date.now()+3600000)}});return {state:'retry'};}}));}
