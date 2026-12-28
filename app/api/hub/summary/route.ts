import {NextResponse} from 'next/server';
import {failure} from '@/lib/server/db';
import {insightsDatabase,insightDetail,publicationInsights} from '@/lib/server/community-insights';
export const dynamic='force-dynamic';
export async function GET(req:Request){try{
 const db=await insightsDatabase(),params=new URL(req.url).searchParams;
 const headers={'Cache-Control':'no-store'};
 if(params.get('view')==='records')return NextResponse.json(await insightDetail(db,params),{headers});
 const [publications,projects,expenses,payments,issues]=await Promise.all([
 publicationInsights(db),
 db.collection('hub_records').find({kind:'project',status:{$in:['approved','in_progress','resolved']}},{projection:{_id:0,id:1,title:1,'fields.budget':1,'fields.progress':1}}).toArray(),
 db.collection('hub_records').aggregate([{$match:{kind:'expense',status:'approved'}},{$group:{_id:'$fields.projectRef',total:{$sum:'$fields.amount'}}}]).toArray(),
 db.collection('hub_payments').aggregate([{$match:{state:'paid',currency:'NGN',kind:{$in:['campaign','due','sponsorship','promotion']}}},{$group:{_id:'$kind',total:{$sum:{$subtract:['$amountMinor',{$ifNull:['$refundedMinor',0]}]}},count:{$sum:1}}}]).toArray(),
 db.collection('hub_records').aggregate([{$match:{kind:'issue'}},{$group:{_id:'$status',count:{$sum:1}}}]).toArray()]);
 return NextResponse.json({...publications,projects:projects.map(p=>({...p,spent:expenses.find(e=>e._id===p.id)?.total||0})),payments:payments.map(p=>({...p,total:p.total/100})),issues},{headers});
}catch(e){return failure(e);}}
