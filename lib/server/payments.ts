import {randomUUID,createHmac,timingSafeEqual} from 'node:crypto';
import mongoose from 'mongoose';
import {database,HttpError,cleanText,validEmail} from './db';
import {actorFor,audit,rateLimit} from './auth';
import {getKind,type HubRecord} from '@/lib/hub/catalog';
import {canModerate,publishedHubRecord} from './hub';
import {commissionFor} from './revenue';
import {snapshotEvent,issueEventTickets} from './ticketing';
import type {TicketEventSnapshot} from '@/lib/hub/ticketing';
import {trackedNotification} from './notifications';
import {providerCall,providerSecret,ProviderError,verifiedCharge,type Provider} from './payment-provider';
import {reconcileRefundEvent} from './refunds';
import {registerSubscription,subscriptionEvent,renewalCharge,closePendingSubscription} from './subscriptions';
export type Payment={commissionBps?:number;ticketEvent?:TicketEventSnapshot;ticketBuyerName?:string;ticketIssued?:boolean;ticketCheckinCount?:number;ticketRevenueShare?:boolean;reference:string;provider:Provider;recordId:string;recordTitle:string;kind:string;actorId:string;ownerId?:string;email:string;amountMinor:number;currency:'NGN';quantity:number;state:'pending'|'paid'|'cancelled';createdAt:string;paidAt?:string;providerId?:string;providerRef?:string;fulfilment?:string;checkoutUrl?:string;targetRecordId?:string;durationDays?:number;planCode?:string;subscriptionKey?:string;subscriptionCode?:string;nextCheckAt?:Date;refundedMinor?:number;refundReservedMinor?:number;reservationReleased?:boolean;initializationFailed?:boolean;reservationExpiresAt?:Date;reconciliationNote?:string};
const checkoutPath=(p:Payment)=>p.provider==='paystack'?'/transaction/verify/'+encodeURIComponent(p.reference):'/transactions/verify_by_reference?tx_ref='+encodeURIComponent(p.reference);
const quantityPayment=(p:Payment)=>getKind(p.kind)?.payment==='quantity';
const expireMs=24*3600000;
export async function initialize(request:Request,body:any){
 const actor=(await actorFor(request))!,db=await database();await rateLimit('checkout:'+actor.id,12,60);
 const provider=body.provider as Provider;if(!['paystack','flutterwave'].includes(provider))throw new HttpError(400,'Select a payment provider.');providerSecret(provider);
 const email=actor.email;if(!email||!validEmail(email))throw new HttpError(400,'An email-verified account is required for hosted payments.');
 const id=cleanText(body.recordId,64),record=await db.collection<HubRecord>('hub_records').findOne({id,status:'approved'});
 if(!record)throw new HttpError(404,'Listing unavailable.');const k=getKind(record.kind);
 if(!k?.payment||k.private||k.restricted||(['festival-event','sponsorship'].includes(k.id)&&!publishedHubRecord(record,null,k)))throw new HttpError(400,'Payment unavailable.');
 if(record.fields.endDate&&Date.parse(String(record.fields.endDate)+'T23:59:59Z')<Date.now())throw new HttpError(400,'This listing has closed.');
 if((record.kind==='tour'||record.kind==='festival-event'&&!record.fields.eventRef)&&record.fields.date&&Date.parse(String(record.fields.date)+'T23:59:59Z')<Date.now())throw new HttpError(400,'This event has ended.');
 const quantity=k.payment==='quantity'?Number(body.quantity):1;
 const amountMinor=Math.round((k.payment==='donation'?Number(body.amount):Number(record.fields.price)*quantity)*100);
 if(!Number.isInteger(quantity)||quantity<1||quantity>10||!Number.isSafeInteger(amountMinor)||amountMinor<100||amountMinor>10000000000)throw new HttpError(400,'Invalid amount or quantity.');
 const base=process.env.APP_BASE_URL;if(!base||!/^https:\/\//.test(base))throw new HttpError(503,'Configure HTTPS APP_BASE_URL before accepting payments.');
 const reference='IFE-'+randomUUID(),callback=new URL(k.id==='festival-event'?'/hub/ticketing':'/hub/payments',base);callback.searchParams.set('reference',reference);if(k.id==='festival-event')callback.searchParams.set('tab','my');
 const payment:Payment&{commissionBps:number}={commissionBps:await commissionFor(record.kind),reference,provider,recordId:id,recordTitle:record.title,kind:record.kind,actorId:actor.id,ownerId:record.ownerId,email,amountMinor,currency:'NGN',quantity,state:'pending',createdAt:new Date().toISOString(),reservationExpiresAt:new Date(Date.now()+expireMs),nextCheckAt:new Date(Date.now()+15*60000)};
 if(k.id==='promotion'){const target=await db.collection<HubRecord>('hub_records').findOne({id:cleanText(body.targetRecordId,64),ownerId:actor.id,status:'approved',kind:{$in:['product','classified','service','guide','tour']}});if(!target)throw new HttpError(400,'Provide the reference of your approved eligible listing.');payment.targetRecordId=target.id;payment.durationDays=Number(record.fields.durationDays);}
 if(k.id==='festival-event'){payment.ticketBuyerName=actor.name;payment.ticketRevenueShare=!!record.ownerId;}
 if(body.recurring===true){
  if(process.env.ENABLE_SUBSCRIPTIONS!=='true')throw new HttpError(400,'Subscriptions are not offered. Please make a one-time payment.');
  if(provider!=='paystack'||!['promotion','due'].includes(k.id)||!record.fields.paystackPlan)throw new HttpError(400,'Recurring billing is available only for a configured Paystack plan.');
  if(body.recurringConsent!==true)throw new HttpError(400,'Explicit recurring-payment consent is required.');
  const plan=String(record.fields.paystackPlan);const info=(await providerCall('paystack','/plan/'+encodeURIComponent(plan))).data;
  if(info?.plan_code!==plan||Number(info.amount)!==amountMinor||info.currency!=='NGN'||info.interval!==record.fields.billingInterval||info.is_deleted||info.is_archived)throw new HttpError(409,'The Paystack plan price or billing interval does not match the published listing.');
  payment.planCode=plan;payment.subscriptionKey=reference;
 }
 const cap=Number(record.fields.stock??record.fields.capacity);
 const session=await mongoose.startSession();
 try{await session.withTransaction(async()=>{
   if(k.id==='festival-event')payment.ticketEvent=await snapshotEvent(record,session);
   const match:any={id,status:'approved',updatedAt:record.updatedAt};
   if(k.payment==='quantity'){if(!Number.isInteger(cap))throw new HttpError(400,'A valid stock or capacity must be published.');match.$expr={$lte:[{$add:[{$ifNull:['$unitsCommitted',0]},quantity]},cap]};}
   // Touch the record even for non-inventory checkout to serialize concurrent edits.
   const reservation=await db.collection<HubRecord>('hub_records').updateOne(match,{$inc:{unitsCommitted:k.payment==='quantity'?quantity:0}},{session});
   if(!reservation.matchedCount)throw new HttpError(409,'The listing changed or there is insufficient stock.');
   if(payment.subscriptionKey)await registerSubscription(payment,session);
   await db.collection<Payment>('hub_payments').insertOne(payment,{session});
 });}finally{await session.endSession();}
 try{
  const data=provider==='paystack'?await providerCall(provider,'/transaction/initialize',{email,amount:amountMinor,currency:'NGN',reference,callback_url:callback.href,metadata:{reference},...(payment.planCode?{plan:payment.planCode}:{} )}):await providerCall(provider,'/payments',{tx_ref:reference,amount:amountMinor/100,currency:'NGN',redirect_url:callback.href,customer:{email,name:actor.name},customizations:{title:'Ile-Ife community hub',description:record.title}});
  const url=provider==='paystack'?data.data?.authorization_url:data.data?.link;
  if(typeof url!=='string'||!url.startsWith('https://'))throw new HttpError(502,'Payment provider did not supply a secure checkout link.');
  await db.collection('hub_payments').updateOne({reference},{$set:{checkoutUrl:url}});
  await audit(actor,'CHECKOUT_INITIALIZED','FINANCIAL',reference,{provider,amountMinor,recordId:id,recurring:!!payment.planCode});
  return {reference,checkoutUrl:url};
 }catch(e){await db.collection('hub_payments').updateOne({reference},{$set:{initializationFailed:true}});throw e;}
}
export async function extendPromotion(p:Payment,session:any){if(!p.targetRecordId||!p.durationDays)return;const db=await database(),target=await db.collection('hub_records').findOne({id:p.targetRecordId},{session});if(!target)return;const base=Math.max(Date.now(),Date.parse(String(target.featuredUntil||''))||0);await db.collection('hub_records').updateOne({id:p.targetRecordId},{$set:{featuredUntil:new Date(base+p.durationDays*86400000).toISOString()}},{session});}
export async function settlePayment(p:Payment,data:any){
 if(!verifiedCharge(p.provider,data,p.reference,p.amountMinor)){if(['success','successful'].includes(data?.data?.status)){const db=await database();await db.collection('hub_payments').updateOne({reference:p.reference,state:{$ne:'paid'}},{$set:{reconciliationNote:'Provider reported payment but reference, amount or currency did not match. Manual review required.'}});}return {reference:p.reference,state:p.state};}
 const db=await database(),d=data.data,paidAt=new Date().toISOString(),session=await mongoose.startSession();let settled=false;
 try{await session.withTransaction(async()=>{
   settled=false;const current=await db.collection<Payment>('hub_payments').findOne({reference:p.reference},{session});if(!current||current.state==='paid')return;
   const late=current.state==='cancelled'||current.reservationReleased;
   const changes:Partial<Payment>={state:'paid',paidAt,providerId:String(d.id),providerRef:d.flw_ref?String(d.flw_ref):'',fulfilment:late?'needs_review':'pending',nextCheckAt:new Date(0)};
   if(late)changes.reconciliationNote='Late payment after reservation cancellation. Do not fulfil until reconciled; refund if stock is unavailable.';
   const change=await db.collection<Payment>('hub_payments').updateOne({reference:p.reference,state:current.state},{$set:changes},{session});settled=!!change.modifiedCount;
   if(settled&&!late){await extendPromotion(current,session);await issueEventTickets({...current,...changes} as Payment,session);}
 });}finally{await session.endSession();}
 if(settled){await db.collection('hub_audit_logs').insertOne({id:randomUUID(),timestamp:paidAt,actorId:p.actorId,actorName:'Payment provider',actorRole:'SYSTEM',action:'PAYMENT_VERIFIED',category:'FINANCIAL',targetId:p.reference,details:{amountMinor:p.amountMinor,provider:p.provider}});
  await trackedNotification({email:p.email},'Ile-Ife payment receipt',`Your payment has been verified.\n\nStatus: Paid\nAmount paid: NGN ${(p.amountMinor/100).toFixed(2)}\nReference: ${p.reference}\nItem: ${p.recordTitle.replace(/[\r\n]+/g,' ')}\n\nReceipt: ${(process.env.APP_BASE_URL||process.env.NEXT_PUBLIC_SITE_URL||'').replace(/\/$/,'')}/revenue/invoice?ref=${encodeURIComponent(p.reference)}${p.kind==='festival-event'?'\nTickets: '+(process.env.APP_BASE_URL||process.env.NEXT_PUBLIC_SITE_URL||'').replace(/\/$/,'')+'/hub/ticketing?tab=my&reference='+encodeURIComponent(p.reference):''}`,p.actorId,p.reference);}
 return {reference:p.reference,state:'paid'};
}
export async function verifyPayment(reference:string,provider?:Provider){
 const db=await database(),p=await db.collection<Payment>('hub_payments').findOne({reference});
 if(!p||provider&&p.provider!==provider)throw new HttpError(404,'Payment reference was not found.');
 if(p.state==='paid')return {reference,state:'paid'};
 return settlePayment(p,await providerCall(p.provider,checkoutPath(p)));
}
async function cancelReservation(p:Payment,reason:string){
 const db=await database(),session=await mongoose.startSession();let changed=false;
 try{await session.withTransaction(async()=>{changed=false;const r=await db.collection<Payment>('hub_payments').updateOne({reference:p.reference,state:'pending'},{$set:{state:'cancelled',reservationReleased:true,reconciliationNote:reason},$unset:{checkoutUrl:'',nextCheckAt:''}},{session});if(!r.modifiedCount)return;changed=true;
  if(quantityPayment(p))await db.collection('hub_records').updateOne({id:p.recordId},[{$set:{unitsCommitted:{$max:[0,{$subtract:[{$ifNull:['$unitsCommitted',0]},p.quantity]}]}}}],{session});
  if(p.subscriptionKey)await closePendingSubscription(p,session);
 });}finally{await session.endSession();}
 return changed;
}
export async function reconcilePayment(p:Payment){
 const db=await database();let data:any,disabled=false;
 const expired=Date.now()>=(p.reservationExpiresAt?.getTime?.()??Date.parse(p.createdAt)+expireMs);
 // Disable Flutterwave hosted links before releasing an unpaid reservation; failed disable stays pending.
 if(expired&&p.provider==='flutterwave'&&p.checkoutUrl){
  try{await providerCall('flutterwave','/payments/link/disable',{link:p.checkoutUrl});disabled=true;}catch(e){if(e instanceof ProviderError&&e.providerStatus===400&&/currently inactive|already disabled/i.test(e.providerMessage)){disabled=true;}else throw e;}
  if(disabled)await db.collection('hub_payments').updateOne({reference:p.reference,state:'pending'},{$set:{checkoutDisabled:true}});
 }
 if((p as any).checkoutDisabled)disabled=true;
 try{data=await providerCall(p.provider,checkoutPath(p));}
 catch(e){if(expired&&disabled&&e instanceof ProviderError&&e.providerStatus===404)return {state:(await cancelReservation(p,'Expired and provider checkout link disabled.'))?'cancelled':'pending'};throw e;}
 if(verifiedCharge(p.provider,data,p.reference,p.amountMinor))return settlePayment(p,data);
 const status=String(data.data?.status||'');
 if(expired&&(p.provider==='paystack'&&['failed','abandoned'].includes(status)||p.provider==='flutterwave'&&disabled&&['failed','cancelled'].includes(status)))return {state:(await cancelReservation(p,'Expired unpaid checkout; provider reported '+status))?'cancelled':'pending'};
 await db.collection('hub_payments').updateOne({reference:p.reference,state:'pending'},{$set:{nextCheckAt:new Date(Date.now()+3600000),reconciliationNote:expired?'Provider payment not final; reservation retained for safety.':'Awaiting provider confirmation.'}});
 return {state:'pending'};
}
export async function reconcilePendingPayments(limit=4){const db=await database(),now=new Date();const rows=await db.collection<Payment>('hub_payments').find({state:'pending',$or:[{nextCheckAt:{$lte:now}},{nextCheckAt:{$exists:false}}]}).sort({nextCheckAt:1,createdAt:1}).limit(limit).toArray();return Promise.all(rows.map(async p=>{try{return await reconcilePayment(p);}catch{await db.collection('hub_payments').updateOne({reference:p.reference,state:'pending'},{$set:{nextCheckAt:new Date(Date.now()+3600000),reconciliationNote:'Provider reconciliation unavailable. Reservation retained.'}});return {state:'retry'};}}));}
export async function listPayments(request:Request){
 const a=(await actorFor(request))!,db=await database();const scope=new URL(request.url).searchParams.get('scope');
 const filter=scope==='owned'?{ownerId:a.id,kind:{$in:['product','tour']}}:scope==='review'?{$or:[{ownerId:a.id},{kind:{$in:['campaign','due','product','tour','festival-event','sponsorship','promotion'].filter(id=>canModerate(getKind(id)!,a))}}]}:{actorId:a.id};
 return db.collection<Payment>('hub_payments').find(filter,{projection:{_id:0,email:0,providerId:0,providerRef:0,actorId:0,ownerId:0,subscriptionKey:0,planCode:0,...(scope==='owned'?{checkoutUrl:0}:{})}}).sort({createdAt:-1}).limit(200).toArray();
}
export async function verifyOwnPayment(request:Request,ref:string,reconcile=false){const a=(await actorFor(request))!,db=await database();await rateLimit('check:'+a.id,30,60);const p=await db.collection<Payment>('hub_payments').findOne({reference:ref});if(!p||p.actorId!==a.id&&!canModerate(getKind(p.kind)!,a)&&p.ownerId!==a.id)throw new HttpError(404,'Payment not found.');return reconcile&&p.state==='pending'?reconcilePayment(p):verifyPayment(ref);}
export async function fulfil(request:Request,body:any){const a=(await actorFor(request))!,db=await database(),p=await db.collection<Payment>('hub_payments').findOne({reference:cleanText(body.reference,64),state:'paid'});if(!p||p.ownerId!==a.id&&!canModerate(getKind(p.kind)!,a))throw new HttpError(403,'Fulfilment review not permitted.');if(p.kind==='festival-event'&&p.ticketIssued)throw new HttpError(409,'Event tickets are fulfilled by individual gate check-in.');const state=cleanText(body.fulfilment,30);if(!['processing','fulfilled'].includes(state))throw new HttpError(400,'Invalid fulfilment status.');if(['fulfilled','needs_review','refunded'].includes(p.fulfilment||'')||(p.refundedMinor||0)||(p.refundReservedMinor||0))throw new HttpError(409,'Fulfilment unavailable while payment is refunded or requires review.');const result=await db.collection('hub_payments').updateOne({reference:p.reference,state:'paid',fulfilment:p.fulfilment,$and:[{$or:[{refundReservedMinor:{$exists:false}},{refundReservedMinor:0}]},{$or:[{refundedMinor:{$exists:false}},{refundedMinor:0}]}]},{$set:{fulfilment:state}});if(!result.matchedCount)throw new HttpError(409,'Payment changed. Refresh and try again.');await audit(a,'PAYMENT_FULFILMENT_UPDATED','FINANCIAL',p.reference,{state});return {state};}
function equal(a:string,b:string){const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);}
export async function webhook(request:Request,provider:Provider){
 const raw=await request.text();if(raw.length>1024*1024)throw new HttpError(413,'Event too large.');
 if(provider==='paystack'){if(!equal(request.headers.get('x-paystack-signature')||'',createHmac('sha512',providerSecret(provider)).update(raw).digest('hex')))throw new HttpError(401,'Invalid signature.');}
 else{const key=process.env.FLUTTERWAVE_WEBHOOK_SECRET;if(!key||!(equal(request.headers.get('flutterwave-signature')||'',createHmac('sha256',key).update(raw).digest('base64'))||equal(request.headers.get('verif-hash')||'',key)))throw new HttpError(401,'Invalid signature.');}
 const event=JSON.parse(raw),name=String(event.event||event.type||'');
 if(name.startsWith('refund')){await reconcileRefundEvent(provider,event.data);return {received:true};}
 if(provider==='paystack'&&(name.startsWith('subscription.')||name.startsWith('invoice.'))){await subscriptionEvent(name,event.data);return {received:true};}
 if(provider==='paystack'&&name!=='charge.success')return {received:true};
 const ref=provider==='paystack'?event.data?.reference:event.data?.tx_ref;
 if(typeof ref==='string'){
 const db=await database(),p=await db.collection<Payment>('hub_payments').findOne({reference:ref,provider});
 if(p)await verifyPayment(ref,provider);
 else if(provider==='paystack')await renewalCharge(ref,event.data);
 }
 return {received:true};
}
