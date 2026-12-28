import {database,cleanText,HttpError} from './db';
import {actorFor} from './auth';
import {commerceKinds,sellerKinds} from '@/lib/commerce-routes';
import type {HubRecord,HubAction} from '@/lib/hub/catalog';
export async function vendorWorkspace(request:Request){
 const actor=(await actorFor(request))!,db=await database(),view=new URL(request.url).searchParams.get('view')||'overview';
 const records=db.collection<HubRecord>('hub_records'),payments=db.collection('hub_payments');
 const own={ownerId:actor.id,kind:{$in:[...commerceKinds]}};
 if(view==='overview'){
  const [listings,orders]=await Promise.all([
   records.aggregate([{$match:own},{$group:{_id:{kind:'$kind',status:'$status'},count:{$sum:1}}}]).toArray(),
   payments.aggregate([{$match:{ownerId:actor.id,kind:{$in:[...sellerKinds]}}},{$group:{_id:'$state',count:{$sum:1},net:{$sum:{$cond:[{$eq:['$state','paid']},{$subtract:['$amountMinor',{$ifNull:['$refundedMinor',0]}]},0]}},unfulfilled:{$sum:{$cond:[{$and:[{$eq:['$state','paid']},{$in:[{$ifNull:['$fulfilment','pending']},['pending','processing','needs_review']]}]},1,0]}}}}]).toArray(),
  ]);
  return {listings,orders};
 }
 if(view==='enquiries'){
  const owned=await records.distinct('id',{ownerId:actor.id,kind:{$in:['product','tour','service','guide']}});
  return {actions:await db.collection<HubAction>('hub_actions').find({recordId:{$in:owned},action:'enquire'},{projection:{_id:0,id:1,recordId:1,recordTitle:1,kind:1,action:1,message:1,status:1,createdAt:1,reviewNote:1}}).sort({createdAt:-1}).limit(200).toArray()};
 }
 if(view==='reviews'){
  // A review's order reference is private. Join it to paid orders owned by this actor;
  // return only approved reviews and the public product/booking title, never buyer data.
  const refs=await payments.distinct('reference',{ownerId:actor.id,kind:{$in:[...sellerKinds]},state:'paid'});
  const reviews=await records.find({kind:'review',status:'approved','fields.orderRef':{$in:refs},sample:{$ne:true},deleted:{$ne:true},internal:{$ne:true},interview:{$ne:true},'fields.internal':{$ne:true},'fields.interview':{$ne:true},'fields.visibility':{$nin:['restricted','members']}},{projection:{_id:0,id:1,title:1,description:1,'fields.rating':1,'fields.orderRef':1,createdAt:1}}).sort({createdAt:-1}).limit(200).toArray();
  const reviewRefs=reviews.map(r=>r.fields.orderRef);
  const related=await payments.find({ownerId:actor.id,reference:{$in:reviewRefs}},{projection:{reference:1,recordTitle:1,_id:0}}).toArray();
  return {reviews:reviews.map(r=>({id:r.id,title:r.title,description:r.description,rating:r.fields.rating,createdAt:r.createdAt,listing:related.find(p=>p.reference===r.fields.orderRef)?.recordTitle||''}))};
 }
 throw new HttpError(400,'Unknown vendor workspace view.');
}
