import {randomUUID,createHmac,timingSafeEqual} from 'node:crypto';
import mongoose from 'mongoose';
import {database,HttpError,cleanText,validEmail} from './db';
import {actorFor,audit,rateLimit} from './auth';
import {getKind,type HubRecord} from '@/lib/hub/catalog';
import {canModerate} from './hub';
import {trackedNotification} from './notifications';
import {User} from '@/lib/models';
type Provider='paystack'|'flutterwave';
type Payment={reference:string;provider:Provider;recordId:string;recordTitle:string;kind:string;actorId:string;ownerId?:string;email:string;amountMinor:number;currency:'NGN';quantity:number;state:'pending'|'paid'|'cancelled';createdAt:string;paidAt?:string;providerId?:string;fulfilment?:string;checkoutUrl?:string;targetRecordId?:string;durationDays?:number};
function secret(provider:Provider){const value=provider==='paystack'?process.env.PAYSTACK_SECRET_KEY:process.env.FLUTTERWAVE_SECRET_KEY;if(!value)throw new HttpError(503,'The selected payment provider has not been configured.');return value;}
async function providerCall(provider:Provider,path:string,body?:object){
 const base=provider==='paystack'?'https://api.paystack.co':'https://api.flutterwave.com/v3';
 const res=await fetch(base+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+secret(provider),'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(18000)});
 const data=await res.json();if(!res.ok)throw new HttpError(502,'Payment provider could not complete the request. Check your payment history before retrying.');return data;
}
export async function initialize(request:Request,body:any){
 const actor=(await actorFor(request))!,db=await database();await rateLimit('checkout:'+actor.id,12,60);
 const provider=body.provider as Provider;if(!['paystack','flutterwave'].includes(provider))throw new HttpError(400,'Select a payment provider.');secret(provider);
 const email=actor.email;if(!email||!validEmail(email))throw new HttpError(400,'An email-verified account is required for hosted payments.');
 const id=cleanText(body.recordId,64),record=await db.collection<HubRecord>('hub_records').findOne({id,status:'approved'});
 if(!record)throw new HttpError(404,'Listing unavailable.');const k=getKind(record.kind);
 if(!k?.payment||k.private||k.restricted)throw new HttpError(400,'Payment unavailable.');
 if(record.fields.endDate&&Date.parse(String(record.fields.endDate)+'T23:59:59Z')<Date.now())throw new HttpError(400,'This listing has closed.');
 const quantity=k.payment==='quantity'?Number(body.quantity):1;
 const amountMinor=Math.round((k.payment==='donation'?Number(body.amount):Number(record.fields.price)*quantity)*100);
 if(!Number.isInteger(quantity)||quantity<1||quantity>10||!Number.isSafeInteger(amountMinor)||amountMinor<100||amountMinor>10000000000)throw new HttpError(400,'Invalid amount or quantity.');
 const base=process.env.APP_BASE_URL;if(!base||!/^https:\/\//.test(base))throw new HttpError(503,'Configure the HTTPS APP_BASE_URL before accepting payments.');
 const reference='IFE-'+randomUUID(),callback=new URL('/hub/payments',base);callback.searchParams.set('reference',reference);
 const payment:Payment={reference,provider,recordId:id,recordTitle:record.title,kind:record.kind,actorId:actor.id,ownerId:record.ownerId,email,amountMinor,currency:'NGN',quantity,state:'pending',createdAt:new Date().toISOString()};
 if(k.id==='promotion'){const target=await db.collection<HubRecord>('hub_records').findOne({id:cleanText(body.targetRecordId,64),ownerId:actor.id,status:'approved',kind:{$in:['product','classified','service','guide']}});if(!target)throw new HttpError(400,'Provide the reference of your approved eligible listing.');payment.targetRecordId=target.id;payment.durationDays=Number(record.fields.durationDays);}
 const cap=Number(record.fields.stock??record.fields.capacity);
 const session=await mongoose.startSession();
 try{await session.withTransaction(async()=>{
   const match:any={id,status:'approved',updatedAt:record.updatedAt};
   if(k.payment==='quantity'&&Number.isFinite(cap)){match.$expr={$lte:[{$add:[{$ifNull:['$unitsCommitted',0]},quantity]},cap]};}
   const reservation=await db.collection<HubRecord>('hub_records').updateOne(match,{$inc:{unitsCommitted:quantity}},{session});
   if(!reservation.matchedCount)throw new HttpError(409,'The listing changed or there is insufficient stock.');
   await db.collection<Payment>('hub_payments').insertOne(payment,{session});
 });}finally{await session.endSession();}
 try{
  const data=provider==='paystack'?await providerCall(provider,'/transaction/initialize',{email,amount:amountMinor,currency:'NGN',reference,callback_url:callback.href,metadata:{reference}}):await providerCall(provider,'/payments',{tx_ref:reference,amount:amountMinor/100,currency:'NGN',redirect_url:callback.href,customer:{email,name:actor.name},customizations:{title:'Ile-Ife community hub',description:record.title}});
  const url=provider==='paystack'?data.data?.authorization_url:data.data?.link;
  if(typeof url!=='string'||!url.startsWith('https://'))throw new HttpError(502,'Payment provider did not supply a secure checkout link.');
  await db.collection('hub_payments').updateOne({reference},{$set:{checkoutUrl:url}});
  await audit(actor,'CHECKOUT_INITIALIZED','FINANCIAL',reference,{provider,amountMinor,recordId:id});
  return {reference,checkoutUrl:url};
 }catch(e){await db.collection('hub_payments').updateOne({reference},{$set:{initializationFailed:true}});throw e;}
}
export async function verifyPayment(reference:string,provider?:Provider){
 const db=await database(),p=await db.collection<Payment>('hub_payments').findOne({reference});
 if(!p||provider&&p.provider!==provider)throw new HttpError(404,'Payment reference was not found.');
 if(p.state==='paid')return {reference,state:'paid'};
 if(p.state!=='pending')throw new HttpError(409,'Payment is not pending.');
 const data=await providerCall(p.provider,p.provider==='paystack'?'/transaction/verify/'+encodeURIComponent(reference):'/transactions/verify_by_reference?tx_ref='+encodeURIComponent(reference));
 const d=data.data;
 const success=p.provider==='paystack'?d?.status==='success'&&d.reference===reference&&Number(d.amount)===p.amountMinor:d?.status==='successful'&&d.tx_ref===reference&&Math.round(Number(d.amount)*100)===p.amountMinor;
 if(!success||d.currency!=='NGN')return {reference,state:'pending'};
 const paidAt=new Date().toISOString(),session=await mongoose.startSession();let settled=false;
 try{await session.withTransaction(async()=>{
   const change=await db.collection<Payment>('hub_payments').updateOne({reference,state:'pending'},{$set:{state:'paid',paidAt,providerId:String(d.id),fulfilment:'pending'}},{session});settled=!!change.modifiedCount;
   if(settled&&p.targetRecordId&&p.durationDays)await db.collection('hub_records').updateOne({id:p.targetRecordId},{$max:{featuredUntil:new Date(Date.now()+p.durationDays*86400000).toISOString()}},{session});
 });}finally{await session.endSession();}
 if(settled){const u=await User.findById(p.actorId).lean();if(u){await trackedNotification({email:p.email},'Ile-Ife payment receipt',`Payment verified: NGN ${(p.amountMinor/100).toFixed(2)}. Reference: ${reference}. Item: ${p.recordTitle}.`,p.actorId,reference);}}
 return {reference,state:'paid'};
}
export async function listPayments(request:Request){
 const a=(await actorFor(request))!,db=await database();const scope=new URL(request.url).searchParams.get('scope');
 const eligible=scope==='review'?getKind:undefined;
 const filter=eligible?{$or:[{ownerId:a.id},{kind:{$in:['campaign','due','product','tour','festival-event','sponsorship','promotion'].filter(id=>canModerate(getKind(id)!,a))}}]}:{actorId:a.id};
 return db.collection<Payment>('hub_payments').find(filter,{projection:{_id:0,email:0,providerId:0,actorId:0,ownerId:0}}).sort({createdAt:-1}).limit(200).toArray();
}
export async function verifyOwnPayment(request:Request,ref:string){const a=(await actorFor(request))!,db=await database();await rateLimit('check:'+a.id,30,60);const p=await db.collection<Payment>('hub_payments').findOne({reference:ref});if(!p||p.actorId!==a.id&&!canModerate(getKind(p.kind)!,a))throw new HttpError(404,'Payment not found.');return verifyPayment(ref);}
export async function fulfil(request:Request,body:any){const a=(await actorFor(request))!,db=await database(),p=await db.collection<Payment>('hub_payments').findOne({reference:cleanText(body.reference,64),state:'paid'});if(!p||p.ownerId!==a.id&&!canModerate(getKind(p.kind)!,a))throw new HttpError(403,'Fulfilment review not permitted.');const state=cleanText(body.fulfilment,30);if(!['processing','fulfilled'].includes(state))throw new HttpError(400,'Invalid fulfilment status.');if(p.fulfilment==='fulfilled')throw new HttpError(409,'Already fulfilled.');await db.collection('hub_payments').updateOne({reference:p.reference,state:'paid',fulfilment:{$ne:'fulfilled'}},{$set:{fulfilment:state}});await audit(a,'PAYMENT_FULFILMENT_UPDATED','FINANCIAL',p.reference,{state});return {state};}
function equal(a:string,b:string){const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);}
export async function webhook(request:Request,provider:Provider){
 const raw=await request.text();
 if(provider==='paystack'){if(!equal(request.headers.get('x-paystack-signature')||'',createHmac('sha512',secret(provider)).update(raw).digest('hex')))throw new HttpError(401,'Invalid signature.');}
 else{const key=process.env.FLUTTERWAVE_WEBHOOK_SECRET;if(!key||!(equal(request.headers.get('flutterwave-signature')||'',createHmac('sha256',key).update(raw).digest('base64'))||equal(request.headers.get('verif-hash')||'',key)))throw new HttpError(401,'Invalid signature.');}
 const event=JSON.parse(raw);if(provider==='paystack'&&event.event!=='charge.success')return {received:true};
 const reference=provider==='paystack'?event.data?.reference:event.data?.tx_ref;if(typeof reference==='string'&&reference.startsWith('IFE-'))await verifyPayment(reference,provider);
 return {received:true};
}
