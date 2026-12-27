import {NextResponse} from 'next/server';
import {failure,HttpError} from '@/lib/server/db';
import {actorFor,adminRoles} from '@/lib/server/auth';
import {cmsDatabase,canReadCms,publishDue} from '@/lib/server/cms';
export const dynamic='force-dynamic';
export async function POST(){return NextResponse.json({error:'Use the CMS multi-file uploader.'},{status:405});}
export async function GET(req:Request){try{
 const id=new URL(req.url).searchParams.get('id')||'';
 if(!/^[a-z0-9-]{1,80}$/i.test(id))throw new HttpError(404,'Not found.');
 const db=await cmsDatabase(),actor=await actorFor(req,false);await publishDue(db);
 if(!actor||!adminRoles.includes(actor.role)){
  const url='/api/content/media?id='+id;
  const rows=await db.collection('site_cms_items').find({status:'published',deleted:{$ne:true}}).toArray();
  if(!rows.some(x=>canReadCms(x as any,actor)&&JSON.stringify(x.data).includes(JSON.stringify(url))))throw new HttpError(404,'Not found.');
 }
 const doc=await db.collection('site_media').findOne({id});
 if(!doc||!['image/jpeg','image/png','image/webp'].includes(doc.mime))throw new HttpError(404,'Not found.');
 return new NextResponse(Buffer.from(doc.data.buffer.subarray(0,doc.data.position??doc.data.buffer.length)),{headers:{'Content-Type':doc.mime,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}catch(e){return failure(e);}}
