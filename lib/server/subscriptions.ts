import mongoose from 'mongoose';
import {database,HttpError,cleanText} from './db';
import {actorFor,audit,rateLimit} from './auth';
import {providerCall,verifiedCharge} from './payment-provider';
import {extendPromotion,settlePayment,type Payment} from './payments';
import {trackedNotification} from './notifications';
export type Subscription={key:string;activeKey?:string;actorId:string;email:string;recordId:string;recordTitle:string;kind:string;amountMinor:number;planCode:string;state:string;subscriptionCode?:string;createdAt:Date;nextPaymentAt?:string;nextCheckAt:Date;targetRecordId?:string;durationDays?:number;ownerId?:string;lastInvoice?:string;lastInvoiceStatus?:string};
export async function registerSubscription(p:Payment,session:any){
 const db=await database();try{await db.collection<Subscription>('hub_subscriptions').insertOne({key:p.subscriptionKey!,activeKey:p.actorId+':'+p.planCode,actorId:p.actorId,email:p.email,recordId:p.recordId,recordTitle:p.recordTitle,kind:p.kind,amountMinor:p.amountMinor,planCode:p.planCode!,state:'pending',createdAt:new Date(),nextCheckAt:new Date(),targetRecordId:p.targetRecordId,durationDays:p.durationDays,ownerId:p.ownerId},{session});}catch(e:any){if(e.code===11000)throw new HttpError(409,'You already have a pending or active subscription for this plan. Manage it under Payments.');throw e;}
}
export async function closePendingSubscription(p:Payment,session:any){const db=await database();await db.collection('hub_subscriptions').updateOne({key:p.subscriptionKey,state:'pending',subscriptionCode:{$exists:false}},{$set:{state:'checkout_expired'},$unset:{activeKey:''}},{session});}
async function fetchSubscription(code:string){if(!/^SUB_[a-zA-Z0-9]+$/.test(code))throw new HttpError(400,'Invalid subscription code.');return (await providerCall('paystack','/subscription/'+encodeURIComponent(code))).data;}
function matches(s:Subscription,d:any){return d?.subscription_code&&d.plan?.plan_code===s.planCode&&String(d.customer?.email||'').toLowerCase()===s.email.toLowerCase()&&Number(d.amount)===s.amountMinor;}
async function sync(s:Subscription,d:any){
 if(!matches(s,d))throw new HttpError(409,'Subscription details do not match the consented plan.');
 const state=String(d.status||'unknown'),terminal=['cancelled','complete','disabled'].includes(state);
 const db=await database();const update:any={$set:{subscriptionCode:d.subscription_code,state,nextPaymentAt:d.next_payment_date||'',nextCheckAt:new Date(Date.now()+6*3600000)}};
 if(terminal)update.$unset={activeKey:''};
 await db.collection('hub_subscriptions').updateOne({key:s.key},update);
 return state;
}
export async function subscriptionEvent(event:string,data:any){
 const code=data?.subscription_code||data?.subscription?.subscription_code;
 if(typeof code!=='string')return;
 const d=await fetchSubscription(code),db=await database();
 let s=await db.collection<Subscription>('hub_subscriptions').findOne({subscriptionCode:code});
 if(!s){
   // Only connect a provider subscription to a uniquely matching, consented checkout for this account and plan.
   const candidates=await db.collection<Subscription>('hub_subscriptions').find({email:String(d.customer?.email||'').toLowerCase(),planCode:d.plan?.plan_code,state:'pending',subscriptionCode:{$exists:false}}).limit(2).toArray();
   if(candidates.length!==1)return;s=candidates[0];
 }
 await sync(s,d);
 if(event.startsWith('invoice.')&&data.invoice_code){
  await db.collection('hub_subscriptions').updateOne({key:s.key},{$set:{lastInvoice:String(data.invoice_code),lastInvoiceStatus:event==='invoice.payment_failed'?'failed':String(data.status||'pending')}});
  const ref=data.transaction?.reference;if(typeof ref==='string'&&(data.paid===true||data.status==='success'||data.transaction?.status==='success'))await applyRenewal(s,ref);
 }
}
async function applyRenewal(s:Subscription,reference:string){
 const db=await database();const charge=await providerCall('paystack','/transaction/verify/'+encodeURIComponent(reference));
 if(!verifiedCharge('paystack',charge,reference,s.amountMinor)||String(charge.data.customer?.email||'').toLowerCase()!==s.email.toLowerCase())throw new HttpError(409,'Renewal does not match provider verification.');
 const existing=await db.collection<Payment>('hub_payments').findOne({reference});
 if(existing){if(existing.actorId!==s.actorId||existing.recordId!==s.recordId)throw new HttpError(409,'Payment reference does not match subscription.');if(existing.state!=='paid')await settlePayment(existing,charge);return;}
 const payment:Payment={reference,provider:'paystack',recordId:s.recordId,recordTitle:s.recordTitle,kind:s.kind,actorId:s.actorId,ownerId:s.ownerId,email:s.email,amountMinor:s.amountMinor,currency:'NGN',quantity:1,state:'paid',createdAt:new Date().toISOString(),paidAt:new Date().toISOString(),providerId:String(charge.data.id),fulfilment:'pending',subscriptionCode:s.subscriptionCode,subscriptionKey:s.key,targetRecordId:s.targetRecordId,durationDays:s.durationDays};
 const session=await mongoose.startSession();let inserted=false;
 try{await session.withTransaction(async()=>{inserted=false;if(await db.collection('hub_payments').findOne({reference},{session}))return;await db.collection<Payment>('hub_payments').insertOne(payment,{session});await extendPromotion(payment,session);inserted=true;});}catch(e:any){if(e.code!==11000)throw e;}finally{await session.endSession();}
 if(inserted)await trackedNotification({email:s.email},'Ile-Ife subscription renewal',`Renewal verified: NGN ${(s.amountMinor/100).toFixed(2)}. Reference: ${reference}. Manage recurring payments in your account.`,s.actorId,reference);
}
export async function renewalCharge(reference:string,data:any){
 // An invoice.update webhook contains the subscription code. A charge event without a provable subscription is ignored, not misattributed by customer email.
 const code=data?.subscription?.subscription_code||data?.subscription_code;
 if(typeof code!=='string')return;
 const db=await database(),s=await db.collection<Subscription>('hub_subscriptions').findOne({subscriptionCode:code});
 if(s){const d=await fetchSubscription(code);if(matches(s,d))await applyRenewal(s,reference);}
}
export async function listSubscriptions(req:Request){const a=(await actorFor(req))!,db=await database();const scope=new URL(req.url).searchParams.get('scope');const query=scope==='review'&&['SUPER_ADMIN','PALACE_ADMIN','UNION_OFFICER'].includes(a.role)?{}:{actorId:a.id};return db.collection<Subscription>('hub_subscriptions').find(query,{projection:{_id:0,email:0,activeKey:0,ownerId:0,actorId:0,planCode:0}}).sort({createdAt:-1}).limit(200).toArray();}
export async function manageSubscription(req:Request,body:any){
 const a=(await actorFor(req))!,db=await database();await rateLimit('subscriptions:'+a.id,20,60);
 const s=await db.collection<Subscription>('hub_subscriptions').findOne({key:cleanText(body.key,70)});
 if(!s||s.actorId!==a.id&&a.role!=='SUPER_ADMIN')throw new HttpError(404,'Subscription not found.');
 if(!s.subscriptionCode)throw new HttpError(409,'Subscription is awaiting provider confirmation. Use payment reconciliation first.');
 const d=await fetchSubscription(s.subscriptionCode);if(!matches(s,d))throw new HttpError(409,'Subscription could not be verified.');
 if(body.operation==='cancel'){if(!d.email_token)throw new HttpError(502,'Provider cancellation token unavailable.');await providerCall('paystack','/subscription/disable',{code:s.subscriptionCode,token:d.email_token});await audit(a,'SUBSCRIPTION_CANCEL_REQUESTED','FINANCIAL',s.key);return {state:await sync(s,await fetchSubscription(s.subscriptionCode))};}
 if(body.operation==='manage'){const link=(await providerCall('paystack','/subscription/'+encodeURIComponent(s.subscriptionCode)+'/manage/link')).data?.link;if(typeof link!=='string'||!link.startsWith('https://'))throw new HttpError(502,'Provider management link unavailable.');return {link};}
 return {state:await sync(s,d)};
}
async function recoverPending(s:Subscription){
 const db=await database(),p=await db.collection<Payment>('hub_payments').findOne({reference:s.key,state:'paid'});if(!p)return 'pending';
 const charge=await providerCall('paystack','/transaction/verify/'+encodeURIComponent(p.reference));
 if(!verifiedCharge('paystack',charge,p.reference,p.amountMinor)||String(charge.data.customer?.email||'').toLowerCase()!==s.email.toLowerCase())return 'needs_review';
 const plan=(await providerCall('paystack','/plan/'+encodeURIComponent(s.planCode))).data;
 if(!charge.data.customer?.id||!plan?.id)return 'needs_review';
 const rows=(await providerCall('paystack','/subscription?customer='+encodeURIComponent(charge.data.customer.id)+'&plan='+encodeURIComponent(plan.id))).data;
 const matchesNew=Array.isArray(rows)?rows.filter(d=>matches(s,d)&&Date.parse(d.createdAt||'')>=+s.createdAt-60000):[];
 return matchesNew.length===1?sync(s,await fetchSubscription(matchesNew[0].subscription_code)):'needs_review';
}
export async function reconcileSubscriptions(limit=3){
 const db=await database(),rows=await db.collection<Subscription>('hub_subscriptions').find({state:{$nin:['cancelled','complete','disabled','checkout_expired']},nextCheckAt:{$lte:new Date()}}).sort({nextCheckAt:1}).limit(limit).toArray();
 return Promise.all(rows.map(async s=>{try{const state=s.subscriptionCode?await sync(s,await fetchSubscription(s.subscriptionCode)):await recoverPending(s);if(!s.subscriptionCode)await db.collection('hub_subscriptions').updateOne({key:s.key},{$set:{nextCheckAt:new Date(Date.now()+3600000)}});return state;}catch{await db.collection('hub_subscriptions').updateOne({key:s.key},{$set:{nextCheckAt:new Date(Date.now()+3600000)}});return 'retry';}}));
}
