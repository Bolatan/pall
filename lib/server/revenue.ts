import {randomUUID} from 'node:crypto';
import mongoose from 'mongoose';
import {database,HttpError,cleanText} from './db';
import {actorFor,audit} from './auth';

export const financeRoles=['SUPER_ADMIN','PALACE_ADMIN','UNION_OFFICER'];
const vendorKinds=['product','tour'];
const vendorFilter={$or:[{kind:{$in:vendorKinds}},{kind:'festival-event',ticketRevenueShare:true}]};
const isVendorSale=(p:any)=>vendorKinds.includes(p.kind)||p.kind==='festival-event'&&p.ticketRevenueShare===true;
const net=(p:any)=>p.amountMinor-(p.refundedMinor||0);
const fee=(p:any)=>Math.round(net(p)*(p.commissionBps||0)/10000);
const sum=(a:any[],f:(x:any)=>number)=>a.reduce((t,x)=>t+f(x),0);

export async function rates(){const s=await (await database()).collection('hub_revenue_settings').findOne({key:'commission'});return {bookingBps:Number(s?.bookingBps||0),transactionBps:Number(s?.transactionBps||0),ticketBps:Number(s?.ticketBps||0)};}
/** Rate is stamped on each checkout, so later changes never rewrite history. */
export async function commissionFor(kind:string){const r=await rates();return kind==='tour'?r.bookingBps:kind==='product'?r.transactionBps:kind==='festival-event'?r.ticketBps:0;}

async function balance(ownerId:string,session?:any){
 const db=await database();
 const paid=await db.collection('hub_payments').find({ownerId,state:'paid',...vendorFilter},{session}).toArray();
 const settlements=await db.collection('hub_settlements').find({ownerId},{session,projection:{_id:0}}).sort({createdAt:-1}).toArray();
 const earn=(p:any)=>net(p)-fee(p);
 // Only fulfilled orders with no refund in progress can be paid out.
 const released=sum(paid.filter(p=>p.fulfilment==='fulfilled'&&!p.refundReservedMinor),earn),earned=sum(paid,earn),settled=sum(settlements,x=>x.amountMinor);
 return {gross:sum(paid,net),commission:sum(paid,fee),earned,held:earned-released,settled,available:released-settled,settlements};
}

export async function revenueView(request:Request){
 const a=(await actorFor(request))!,db=await database(),q=new URL(request.url).searchParams,view=q.get('view'),staff=financeRoles.includes(a.role);
 const payments=db.collection('hub_payments'),records=db.collection('hub_records');
 if(view==='invoice'){
  const p=await payments.findOne({reference:q.get('ref')||''});
  if(!p||!(staff||p.actorId===a.id||p.ownerId===a.id))throw new HttpError(404,'Document not found.');
  return {reference:p.reference,item:p.recordTitle,quantity:p.quantity,amount:p.amountMinor,refunded:p.refundedMinor||0,state:p.state,createdAt:p.createdAt,paidAt:p.paidAt,provider:p.provider,email:staff||p.actorId===a.id?p.email:undefined};
 }
 if(view==='platform'){
  if(!staff)throw new HttpError(403,'You do not have permission.');
  const from=q.get('from')||'0000',to=(q.get('to')||'9999')+'~';
  const within=(d:string)=>d>=from&&d<=to;
  const paid=(await payments.find({state:'paid'}).toArray()).filter(p=>within(String(p.paidAt)));
  const expenses=(await records.find({kind:'expense',status:'approved'}).toArray()).filter(r=>within(String(r.fields.date||r.createdAt)));
  const split=(p:any)=>({platform:isVendorSale(p)?fee(p):['campaign','due'].includes(p.kind)?0:net(p),community:['campaign','due'].includes(p.kind)?net(p):0,vendor:isVendorSale(p)?net(p)-fee(p):0,gross:net(p)});
  const rows:Record<string,any>={};
  const row=(month:string,type:string)=>rows[month+type]??={month,type,count:0,gross:0,platform:0,community:0,vendor:0,expenditure:0};
  for(const p of paid){const r=row(String(p.paidAt).slice(0,7),p.kind),s=split(p);r.count++;for(const k of ['gross','platform','community','vendor'] as const)r[k]+=s[k];}
  for(const e of expenses){const r=row(String(e.fields.date||e.createdAt).slice(0,7),'expense');r.count++;r.expenditure+=Math.round(Number(e.fields.amount)*100);}
  const report=Object.values(rows).sort((x,y)=>(y.month+x.type).localeCompare(x.month+y.type));
  const owners=(await payments.distinct('ownerId',{state:'paid',...vendorFilter})).filter(Boolean) as string[];
  const vendors=await Promise.all(owners.map(async id=>{const u=mongoose.Types.ObjectId.isValid(id)?await db.collection('users').findOne({_id:new mongoose.Types.ObjectId(id)}):null;const {settlements,...b}=await balance(id);return {id,name:u?.name||id,...b};}));
  const totals=Object.fromEntries(['gross','platform','community','vendor','expenditure'].map(k=>[k,sum(report,r=>r[k])]));
  return {totals,report,vendors,rates:await rates(),canManage:a.role==='SUPER_ADMIN'};
 }
 const listings=await records.find({ownerId:a.id,status:'approved',kind:{$in:['product','classified','service','guide','tour']}},{projection:{_id:0,id:1,title:1,featuredUntil:1}}).toArray();
 const plans=await records.find({kind:'promotion',status:'approved'},{projection:{_id:0,id:1,title:1,description:1,'fields.price':1,'fields.durationDays':1}}).toArray();
 const documents=await payments.find({actorId:a.id},{projection:{_id:0,reference:1,recordTitle:1,amountMinor:1,state:1,createdAt:1}}).sort({createdAt:-1}).limit(100).toArray();
 return {listings,plans,documents,earnings:await balance(a.id)};
}

export async function revenueAction(request:Request,body:any){
 const a=(await actorFor(request))!;if(a.role!=='SUPER_ADMIN')throw new HttpError(403,'Only a super administrator can do this.');
 const db=await database();
 if(body.op==='rates'){
  const bookingBps=Math.round(Number(body.booking)*100),transactionBps=Math.round(Number(body.transaction)*100),ticketBps=body.ticket===undefined?(await rates()).ticketBps:Math.round(Number(body.ticket)*100);
  if([bookingBps,transactionBps,ticketBps].some(n=>!(n>=0&&n<=5000)))throw new HttpError(400,'Commission must be between 0 and 50%.');
  await db.collection('hub_revenue_settings').updateOne({key:'commission'},{$set:{bookingBps,transactionBps,ticketBps}},{upsert:true});
  await audit(a,'COMMISSION_CHANGED','FINANCIAL','commission',{bookingBps,transactionBps,ticketBps});return {ok:true};
 }
 if(body.op!=='settle')throw new HttpError(400,'Unknown action.');
 const ownerId=cleanText(body.ownerId,32),reference=cleanText(body.reference,100),amountMinor=Math.round(Number(body.amount)*100);
 if(!ownerId||reference.length<4||!(amountMinor>0))throw new HttpError(400,'Enter an amount and the bank transfer reference.');
 await db.collection('hub_settlements').createIndex({reference:1},{unique:true});
 await db.collection('hub_settlement_locks').createIndex({ownerId:1},{unique:true});
 await db.collection('hub_settlement_locks').updateOne({ownerId},{$setOnInsert:{version:0}},{upsert:true});
 const session=await mongoose.startSession();
 try{await session.withTransaction(async()=>{
  await db.collection('hub_settlement_locks').updateOne({ownerId},{$inc:{version:1}},{session});
  if(amountMinor>(await balance(ownerId,session)).available)throw new HttpError(409,'Amount exceeds the available balance.');
  await db.collection('hub_settlements').insertOne({id:randomUUID(),ownerId,amountMinor,reference,createdBy:a.id,createdAt:new Date().toISOString()},{session});
 });}catch(e:any){if(e?.code===11000)throw new HttpError(409,'That bank reference is already recorded.');throw e;}finally{await session.endSession();}
 await audit(a,'SETTLEMENT_RECORDED','FINANCIAL',ownerId,{amountMinor,reference});return {ok:true};
}
