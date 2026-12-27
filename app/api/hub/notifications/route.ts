import {NextResponse} from 'next/server';
import {actorFor,rateLimit,audit} from '@/lib/server/auth';
import {database,failure,HttpError,sameOrigin,cleanText} from '@/lib/server/db';
import {trackedNotification} from '@/lib/server/notifications';
import {User} from '@/lib/models';
export const dynamic='force-dynamic';
export async function GET(req:Request){try{const a=(await actorFor(req))!,db=await database(),prefs=await db.collection('hub_preferences').findOne({userId:a.id});return NextResponse.json({email:!!prefs?.email,sms:!!prefs?.sms});}catch(e){return failure(e);}}
export async function POST(req:Request){try{
 sameOrigin(req);const a=(await actorFor(req))!,db=await database(),body=await req.json();
 if(body.operation!=='broadcast'){await db.collection('hub_preferences').updateOne({userId:a.id},{$set:{email:body.email===true&&!!a.email,sms:body.sms===true&&!!a.phone,updatedAt:new Date()}},{upsert:true});return NextResponse.json({saved:true});}
 if(!['PALACE_ADMIN','SUPER_ADMIN','UNION_OFFICER'].includes(a.role))throw new HttpError(403,'Broadcast permission required.');
 await rateLimit('broadcast:'+a.id,10,60);
 const ref=cleanText(body.reference,64),notice=await db.collection('hub_records').findOne({id:ref,status:'approved',kind:{$in:a.role==='UNION_OFFICER'?['notice']:['notice','palace-notice']}});
 if(!notice)throw new HttpError(404,'Approved notice required.');
 const preferences=await db.collection('hub_preferences').find({$or:[{email:true},{sms:true}]}).sort({userId:1}).toArray();let accepted=0,failed=0,processed=0;
 for(const p of preferences){if(processed>=20)break;const u=await User.findById(p.userId).lean();if(!u?.isActive)continue;
  for(const channel of ['email','sms'] as const){if(processed>=20)break;if(!p[channel]||!u[channel==='sms'?'phone':'email'])continue;
   const key=ref+':'+p.userId+':'+channel;try{await db.collection('hub_broadcasts').insertOne({key,ref,state:'pending',createdAt:new Date()});}catch(e:any){if(e?.code===11000)continue;throw e;}
   processed++;const result=await trackedNotification(channel==='email'?{email:u.email}:{phone:u.phone},notice.title,String(notice.description).slice(0,channel==='sms'?600:6000),a.id,ref);
   await db.collection('hub_broadcasts').updateOne({key},{$set:{state:result.state}});if(result.state==='accepted')accepted++;else failed++;
  }
 }
 await audit(a,'NOTICE_BROADCAST_BATCH','ADMIN',ref,{accepted,failed});return NextResponse.json({accepted,failed,processed});
}catch(e){return failure(e);}}
