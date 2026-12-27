import {NextResponse} from 'next/server';
import {timingSafeEqual} from 'node:crypto';
import {database,failure,HttpError,sameOrigin} from '@/lib/server/db';
import {requireRole,rateLimit} from '@/lib/server/auth';
import {reconcilePendingPayments} from '@/lib/server/payments';
import {reconcileRefunds} from '@/lib/server/refunds';
import {reconcileSubscriptions} from '@/lib/server/subscriptions';
import {dispatchBroadcasts} from '@/lib/server/broadcasts';
import {processNotificationQueue} from '@/lib/server/notifications';
import {expireUploads} from '@/lib/server/media';
import {runEventDiscovery} from '@/lib/server/event-discovery';
import {runCmsMaintenance} from '@/lib/server/cms';
export const dynamic='force-dynamic';
export const maxDuration=60;
async function run(){
 const db=await database(),now=new Date(),token=crypto.randomUUID();
 const lease=await db.collection('hub_worker_leases').findOneAndUpdate({name:'maintenance',$or:[{until:{$lt:now}},{until:{$exists:false}}]},{$set:{token,until:new Date(Date.now()+120000)}},{upsert:false,returnDocument:'after'});
 if(!lease){try{await db.collection('hub_worker_leases').insertOne({name:'maintenance',token,until:new Date(Date.now()+120000)});}catch(e:any){if(e.code===11000)return {state:'already_running'};throw e;}}
 try{
  const jobs=await Promise.allSettled([reconcilePendingPayments(),reconcileRefunds(),reconcileSubscriptions(),dispatchBroadcasts(),expireUploads(),runCmsMaintenance(),runEventDiscovery()]);
  const delivery=await processNotificationQueue();
  const result={state:'completed',payments:jobs[0].status==='fulfilled'?jobs[0].value:'failed',refunds:jobs[1].status==='fulfilled'?jobs[1].value:'failed',subscriptions:jobs[2].status==='fulfilled'?jobs[2].value:'failed',broadcasts:jobs[3].status==='fulfilled'?jobs[3].value:'failed',expiredUploads:jobs[4].status==='fulfilled'?jobs[4].value:'failed',cms:jobs[5].status==='fulfilled'?jobs[5].value:'failed',eventDiscovery:jobs[6].status==='fulfilled'?jobs[6].value:'failed',delivery};
  await db.collection('hub_maintenance_runs').insertOne({createdAt:now,result});return result;
 }finally{await db.collection('hub_worker_leases').updateOne({name:'maintenance',token},{$set:{until:new Date(0)}});}
}
export async function GET(req:Request){try{const secret=process.env.CRON_SECRET,header=req.headers.get('authorization')||'';if(!secret||secret.length<32)throw new HttpError(503,'Scheduled maintenance secret is not configured.');const a=Buffer.from(header),b=Buffer.from('Bearer '+secret);if(a.length!==b.length||!timingSafeEqual(a,b))throw new HttpError(401,'Not authorized.');return NextResponse.json(await run());}catch(e){return failure(e);}}
export async function POST(req:Request){try{sameOrigin(req);const a=await requireRole(req,['SUPER_ADMIN']);await rateLimit('maintenance:'+a.id,20,60);return NextResponse.json(await run());}catch(e){return failure(e);}}
