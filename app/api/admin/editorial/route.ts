import {NextResponse} from 'next/server';
import {requireRole,adminRoles,rateLimit,audit} from '@/lib/server/auth';
import {failure,sameOrigin,HttpError} from '@/lib/server/db';
import {cmsDatabase,canReadCms} from '@/lib/server/cms';
import {itemTitle,sectionLabels,type CmsItem} from '@/lib/cms';
import {lagosDate} from '@/lib/hub/ticketing';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'private, no-store'},key='homepage_featured_order';
async function featured(db:Awaited<ReturnType<typeof cmsDatabase>>){
 const rows=await db.collection<CmsItem>('site_cms_items').find({status:'published',featured:true,deleted:{$ne:true},sample:{$ne:true}}).sort({publishedAt:-1,id:1}).limit(200).toArray();
 const order=await db.collection('site_cms_control').findOne({key}),ids=Array.isArray(order?.ids)?order!.ids as string[]:[];
 return rows.filter(r=>canReadCms(r,null)).sort((a,b)=>(ids.indexOf(a.id)<0?9999:ids.indexOf(a.id))-(ids.indexOf(b.id)<0?9999:ids.indexOf(b.id))).map(r=>({id:r.id,title:itemTitle(r.data),section:r.section,slug:r.slug}));
}
export async function GET(req:Request){try{
 await requireRole(req,adminRoles);const db=await cmsDatabase(),month=new URL(req.url).searchParams.get('month')||lagosDate().slice(0,7);
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||Number(month.slice(0,4))<1900||Number(month.slice(0,4))>2200)throw new HttpError(400,'Choose a valid month.');
 const start=new Date(month+'-01T00:00:00+01:00'),end=new Date(Date.UTC(Number(month.slice(0,4)),Number(month.slice(5,7)),1)-3600000);
 const [selection,entries]=await Promise.all([featured(db),db.collection<CmsItem>('site_cms_items').find({deleted:{$ne:true},$or:[{status:'scheduled',scheduledAt:{$gte:start.toISOString(),$lt:end.toISOString()}},{status:'published',publishedAt:{$gte:start.toISOString(),$lt:end.toISOString()}}]},{projection:{_id:0,id:1,section:1,slug:1,data:1,status:1,scheduledAt:1,publishedAt:1}}).sort({scheduledAt:1,publishedAt:1}).limit(300).toArray()]);
 return NextResponse.json({featured:selection,entries:entries.map(r=>({id:r.id,title:itemTitle(r.data),section:r.section,status:r.status,date:lagosDate(Date.parse((r.status==='scheduled'?r.scheduledAt:r.publishedAt)!)),slug:r.slug})),month},{headers});
}catch(e){return failure(e);}}
export async function POST(req:Request){try{
 sameOrigin(req);const actor=await requireRole(req,adminRoles);await rateLimit('editorial:'+actor.id,20,15);const db=await cmsDatabase(),body=await req.json();
 if(!Array.isArray(body.ids)||body.ids.length>200||body.ids.some((id:unknown)=>typeof id!=='string')||new Set(body.ids).size!==body.ids.length)throw new HttpError(400,'Select valid featured records.');
 const current=await featured(db),eligible=new Set(current.map(r=>r.id));if(body.ids.length!==eligible.size||body.ids.some((id:string)=>!eligible.has(id)))throw new HttpError(409,'Featured content changed. Refresh and try again.');
 await db.collection('site_cms_control').updateOne({key},{$set:{ids:body.ids,updatedAt:new Date().toISOString(),updatedBy:actor.id}},{upsert:true});await audit(actor,'homepage_featured_reordered','ADMIN',key,{count:body.ids.length});return NextResponse.json({ok:true},{headers});
}catch(e){return failure(e);}}
