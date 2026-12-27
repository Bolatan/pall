import {NextResponse} from 'next/server';
import {database,failure} from '@/lib/server/db';
export const dynamic='force-dynamic';
export async function GET(){try{
 const db=await database();
 const [listingCounts,projects,expenses,payments,issues]=await Promise.all([
 db.collection('hub_records').aggregate([{$match:{status:'approved',kind:{$nin:['audience','expense','vendor','issue','itinerary','advertisement','legacy-financial']},'fields.visibility':{$nin:['restricted','members']}}},{$group:{_id:'$kind',count:{$sum:1}}}]).toArray(),
 db.collection('hub_records').find({kind:'project',status:{$in:['approved','in_progress','resolved']}},{projection:{_id:0,id:1,title:1,'fields.budget':1,'fields.progress':1}}).toArray(),
 db.collection('hub_records').aggregate([{$match:{kind:'expense',status:'approved'}},{$group:{_id:'$fields.projectRef',total:{$sum:'$fields.amount'}}}]).toArray(),
 db.collection('hub_payments').aggregate([{$match:{state:'paid',currency:'NGN',kind:{$in:['campaign','due','sponsorship','promotion']}}},{$group:{_id:'$kind',total:{$sum:{$subtract:['$amountMinor',{$ifNull:['$refundedMinor',0]}]}},count:{$sum:1}}}]).toArray(),
 db.collection('hub_records').aggregate([{$match:{kind:'issue'}},{$group:{_id:'$status',count:{$sum:1}}}]).toArray()]);
 return NextResponse.json({listingCounts,projects:projects.map(p=>({...p,spent:expenses.find(e=>e._id===p.id)?.total||0})),payments:payments.map(p=>({...p,total:p.total/100})),issues});
}catch(e){return failure(e);}}
