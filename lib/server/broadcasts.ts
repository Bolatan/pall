import {randomUUID} from 'node:crypto';
import {database,HttpError,cleanText} from './db';
import {actorFor,rateLimit,audit} from './auth';
import {enqueueNotification,emailConfigured,processNotificationQueue} from './notifications';
import {parseAudience,parseChannels,canReceive,objectIdPattern,type BroadcastChannel} from '@/lib/announcements';
import type {UserPublic} from '@/lib/auth/types';
import {requireAudience,requireChannels,audiencePreferenceFilter,recipientPreview} from './broadcast-audience';
import {resolveBroadcastSource,noticeFingerprint,newsletterFingerprint} from './broadcast-content';

export const broadcastRoles=['PALACE_ADMIN','SUPER_ADMIN','UNION_OFFICER'] as const;
const roles:readonly string[]=broadcastRoles;
const ownerFilter=(a:UserPublic)=>a.role==='SUPER_ADMIN'?{}:{actorId:a.id};
export const allowedNoticeKinds=(a:UserPublic)=>a.role==='UNION_OFFICER'?['notice']:['notice','palace-notice'];
export async function broadcastJobs(db:any,a:UserPublic){
 if(!roles.includes(a.role))return [];
 const jobs=await db.collection('hub_broadcast_jobs').find(ownerFilter(a),{projection:{_id:0,body:0,leaseUntil:0}}).sort({createdAt:-1}).limit(100).toArray();
 const stats=jobs.length?await db.collection('hub_notifications').aggregate([{$match:{jobId:{$in:jobs.map((j:any)=>j.id)}}},{$group:{_id:{jobId:'$jobId',state:'$state'},count:{$sum:1}}}]).toArray():[];
 return jobs.map((j:any)=>({...j,counts:Object.fromEntries(stats.filter((x:any)=>x._id.jobId===j.id).map((x:any)=>[x._id.state,x.count]))}));
}
export async function notificationSettings(req:Request){
 const a=(await actorFor(req))!,db=await database(),prefs=await db.collection('hub_preferences').findOne({userId:a.id});
 const jobs=await broadcastJobs(db,a),inbox=await db.collection('hub_notifications').find({recipientId:a.id,approvalAlert:{$ne:true}},{projection:{_id:0,to:0,key:0,actorId:0,providerId:0}}).sort({createdAt:-1}).limit(60).toArray();
 return {email:!!prefs?.email,sms:!!prefs?.sms,jobs,inbox};
}
function scheduleTime(value:unknown){
 const now=new Date(),scheduledAt=value?new Date(String(value)):now;
 if(!Number.isFinite(+scheduledAt)||+scheduledAt<Date.now()-60000||+scheduledAt>Date.now()+365*86400000)throw new HttpError(400,'Choose a valid schedule within the next year.');
 return scheduledAt;
}
export async function scheduleBroadcast(a:UserPublic,body:any,legacy=false){
 if(!roles.includes(a.role))throw new HttpError(403,'Broadcast permission required.');
 await rateLimit('broadcast:'+a.id,10,60);
 const db=await database(),ref=cleanText(body.reference,64),sourceType=legacy?'notice':body.sourceType;
 if(sourceType!=='notice'&&sourceType!=='newsletter')throw new HttpError(400,'Select an approved notice or newsletter.');
 const permitted=sourceType==='notice'?await db.collection('hub_records').findOne({id:ref,status:'approved',kind:{$in:allowedNoticeKinds(a)}}):
  await db.collection('hub_newsletters').findOne({id:ref,status:'approved',...(a.role==='SUPER_ADMIN'?{}:{ownerId:a.id})});
 if(!permitted)throw new HttpError(404,'Approved content required.');
 const version=sourceType==='newsletter'?newsletterFingerprint(permitted as any):noticeFingerprint(permitted);
 if(!legacy&&body.expectedVersion!==(sourceType==='newsletter'?permitted.revision:permitted.updatedAt||permitted.createdAt))throw new HttpError(409,'Content changed. Refresh the approved item before scheduling.');
 const source=await resolveBroadcastSource(db,{noticeRef:ref,sourceType,sourceVersion:version});
 if(!source)throw new HttpError(409,'Content is no longer approved or a newsletter source has changed. Review it again.');
 const audience=legacy?{mode:'all' as const}:requireAudience(body.audience);
 const channels=legacy?requireChannels({email:body.email!==false,sms:body.sms!==false}):requireChannels(body.channels,sourceType==='newsletter');
 const scheduledAt=scheduleTime(body.scheduledAt),now=new Date();
 const preview=await recipientPreview(db,audience,channels,'',1,false);
 if(!legacy&&!preview.people)throw new HttpError(400,'No active, opted-in recipients match the selected audience and channels.');
 const id=randomUUID();
 try{await db.collection('hub_broadcast_jobs').insertOne({id,noticeRef:ref,sourceType,sourceVersion:source.version,actorId:a.id,scheduledAt,createdAt:now,state:'queued',title:source.title,subject:source.title,body:source.body,cursor:'',channels,audience,estimatedRecipients:{people:preview.people,email:preview.email,sms:preview.sms}});}
 catch(e:any){if(e.code===11000)throw new HttpError(409,'A broadcast has already been scheduled for this item. Review its history rather than sending a duplicate.');throw e;}
 await audit(a,'NOTICE_BROADCAST_SCHEDULED','ADMIN',ref,{id,scheduledAt,sourceType,audienceMode:audience.mode,channels});
 return {id,state:'queued',scheduledAt,estimatedRecipients:preview.people};
}
export async function cancelBroadcast(a:UserPublic,id:unknown){
 if(!roles.includes(a.role))throw new HttpError(403,'Broadcast permission required.');
 await rateLimit('broadcast:'+a.id,10,60);
 const db=await database(),key=cleanText(id,36);
 const result=await db.collection('hub_broadcast_jobs').updateOne({id:key,...ownerFilter(a),state:{$in:['queued','dispatching','dispatched']}},{$set:{state:'cancelled',cancelledAt:new Date()}});
 if(!result.modifiedCount)throw new HttpError(409,'Broadcast cannot be cancelled.');
 await audit(a,'NOTICE_BROADCAST_CANCELLED','ADMIN',key);
 return {state:'cancelled'};
}
export async function rescheduleBroadcast(a:UserPublic,body:any){
 if(!roles.includes(a.role))throw new HttpError(403,'Broadcast permission required.');
 await rateLimit('broadcast:'+a.id,10,60);
 const db=await database(),id=cleanText(body.id,36),scheduledAt=scheduleTime(body.scheduledAt);
 if(await db.collection('hub_notifications').findOne({jobId:id}))throw new HttpError(409,'Dispatch has begun. Cancel unsent messages instead.');
 const change=await db.collection('hub_broadcast_jobs').updateOne({id,...ownerFilter(a),state:'queued',cursor:'',startedAt:{$exists:false}},{$set:{scheduledAt}});
 if(!change.modifiedCount)throw new HttpError(409,'Only a broadcast that has not started can be rescheduled.');
 await audit(a,'NOTICE_BROADCAST_RESCHEDULED','ADMIN',id,{scheduledAt});
 return {id,state:'queued',scheduledAt};
}
export async function changeNotifications(req:Request,body:any){
 const a=(await actorFor(req))!,db=await database();
 if(!['broadcast','schedule','cancel'].includes(body.operation)){
  await db.collection('hub_preferences').updateOne({userId:a.id},{$set:{email:body.email===true&&!!a.email,sms:body.sms===true&&!!a.phone,updatedAt:new Date()}},{upsert:true});return {saved:true};
 }
 if(body.operation==='cancel')return cancelBroadcast(a,body.id);
 return scheduleBroadcast(a,body,true);
}
export async function dispatchBroadcasts(batch=100,broadcastJobId?:string){
 const db=await database(),now=new Date(),scope=broadcastJobId?{id:broadcastJobId}:{};
 const job=await db.collection('hub_broadcast_jobs').findOneAndUpdate({...scope,state:{$in:['queued','dispatching']},scheduledAt:{$lte:now},$or:[{leaseUntil:{$exists:false}},{leaseUntil:{$lt:now}}]},{$set:{state:'dispatching',leaseUntil:new Date(Date.now()+5*60000),startedAt:now}},{sort:{scheduledAt:1},returnDocument:'after'});
 if(!job)return {queued:0};
 const source=await resolveBroadcastSource(db,{noticeRef:job.noticeRef,sourceType:job.sourceType,sourceVersion:job.sourceVersion}),audience=job.audience===undefined?{mode:'all' as const}:parseAudience(job.audience),channels=parseChannels(job.channels,job.sourceType==='newsletter');
 if(!source||!audience||!channels){await db.collection('hub_broadcast_jobs').updateOne({id:job.id,state:'dispatching'},{$set:{state:'cancelled',note:'Content, newsletter sources or audience are no longer approved or valid.'},$unset:{leaseUntil:''}});return {queued:0};}
 const preferences=await db.collection('hub_preferences').find(audiencePreferenceFilter(audience,channels,job.cursor||'')).sort({userId:1}).limit(batch).toArray();
 const {User}=await import('@/lib/models');
 const ids=preferences.map(p=>p.userId).filter((id):id is string=>typeof id==='string'&&objectIdPattern.test(id));
 const users=ids.length?await User.find({_id:{$in:ids}}).select('_id isActive accountStatus membershipStatus quarter email phone').lean():[];
 const byId=new Map(users.map(u=>[String(u._id),u]));
 let queued=0;
 for(const entry of preferences){
  const user=byId.get(entry.userId);
  for(const channel of ['email','sms'] as BroadcastChannel[]){
   if(!channels[channel]||!canReceive(user,entry,audience,channel))continue;
   // Idempotent even after interrupted dispatch. Recipient eligibility is checked again at SMTP/SMS delivery.
   queued+=await enqueueNotification({key:job.noticeRef+':'+entry.userId+':'+channel,recipientId:entry.userId,jobId:job.id,actorId:job.actorId,ref:job.noticeRef,channel,subject:source.title,body:source.body.slice(0,channel==='sms'?600:10000)});
  }
 }
 await db.collection('hub_broadcast_jobs').updateOne({id:job.id,state:'dispatching'},{$set:{cursor:preferences[preferences.length-1]?.userId||job.cursor,state:preferences.length<batch?'dispatched':'queued'},$unset:{leaseUntil:''}});
 return {queued};
}


// Immediate delivery uses the same durable, deduplicated job and per-recipient
// eligibility checks as the cron. Never run unrelated jobs or an unbounded SMTP
// loop inside a Vercel request. The page can continue in bounded requests.
export async function sendNewsletterNow(a:UserPublic,body:any){
 if(!roles.includes(a.role))throw new HttpError(403,'Broadcast permission required.');
 if(body.sourceType!=='newsletter')throw new HttpError(400,'Select an approved newsletter.');
 if(!emailConfigured())throw new HttpError(503,'Email delivery is not configured.');
 // Override any client schedule: this operation always makes the job due now.
 const job=await scheduleBroadcast(a,{...body,sourceType:'newsletter',scheduledAt:new Date().toISOString()});
 await audit(a,'NEWSLETTER_SEND_NOW','ADMIN',body.reference,{id:job.id});
 try{return {...job,...await runNewsletterDeliveryNow(a,job.id)};}
 catch(e){console.error('Newsletter immediate batch failed',e instanceof Error?e.name:'Unknown error');return {...job,more:false,warning:'Newsletter was queued but immediate delivery could not complete. Use Continue sending in broadcast history.'};}
}

export async function runNewsletterDeliveryNow(a:UserPublic,id:unknown,expedite=false){
 if(!roles.includes(a.role))throw new HttpError(403,'Broadcast permission required.');
 if(!emailConfigured())throw new HttpError(503,'Email delivery is not configured.');
 await rateLimit('newsletter-delivery:'+a.id,120,60);
 const db=await database(),key=cleanText(id,36),jobs=db.collection('hub_broadcast_jobs'),notifications=db.collection('hub_notifications');
 const filter={id:key,sourceType:'newsletter',...ownerFilter(a)};
 const job=await jobs.findOne(filter);
 if(!job)throw new HttpError(404,'Newsletter broadcast not found.');
 if(job.state==='cancelled')throw new HttpError(409,'This newsletter broadcast has been cancelled.');
 if(!await resolveBroadcastSource(db,{noticeRef:job.noticeRef,sourceType:job.sourceType,sourceVersion:job.sourceVersion}))throw new HttpError(409,'Newsletter or its source stories are no longer approved or current. Review before sending.');
 if(+new Date(job.scheduledAt)>Date.now()){
  if(!expedite)throw new HttpError(409,'This newsletter is scheduled for later. Choose Send now to change its schedule.');
  const changed=await jobs.updateOne({...filter,state:'queued',cursor:'',startedAt:{$exists:false},scheduledAt:job.scheduledAt},{$set:{scheduledAt:new Date()}});
  if(!changed.modifiedCount)throw new HttpError(409,'Broadcast changed. Refresh before continuing.');
  await audit(a,'NEWSLETTER_SEND_NOW','ADMIN',job.noticeRef,{id:key,previousSchedule:job.scheduledAt});
 }
 // The existing job lease and atomic notification claims make concurrent cron,
 // retry, or multiple clicks safe. No direct SMTP call can bypass these checks.
 await dispatchBroadcasts(100,key);
 const delivery=await processNotificationQueue(6,key);
 const current=await jobs.findOne(filter);
 const stats=await notifications.aggregate([{$match:{jobId:key}},{$group:{_id:'$state',count:{$sum:1}}}]).toArray();
 const counts:Record<string,number>=Object.fromEntries(stats.map(x=>[String(x._id),Number(x.count)]));
 const due=await notifications.countDocuments({jobId:key,state:'queued',nextAttemptAt:{$lte:new Date()}});
 const state=String(current?.state||'cancelled');
 return {id:key,state,counts,processed:delivery.length,more:state!=='cancelled'&&(state==='queued'||due>0),preparing:state==='dispatching',scheduledAt:current?.scheduledAt||job.scheduledAt};
}
