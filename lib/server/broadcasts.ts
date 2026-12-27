import {randomUUID} from 'node:crypto';
import {database,HttpError,cleanText} from './db';
import {actorFor,rateLimit,audit} from './auth';
import {enqueueNotification} from './notifications';
const roles=['PALACE_ADMIN','SUPER_ADMIN','UNION_OFFICER'];
export async function notificationSettings(req:Request){const a=(await actorFor(req))!,db=await database(),prefs=await db.collection('hub_preferences').findOne({userId:a.id});const jobs=roles.includes(a.role)?await db.collection('hub_broadcast_jobs').find(a.role==='SUPER_ADMIN'?{}:{actorId:a.id},{projection:{_id:0}}).sort({createdAt:-1}).limit(100).toArray():[];const inbox=await db.collection('hub_notifications').find({recipientId:a.id},{projection:{_id:0,to:0,key:0,actorId:0,providerId:0}}).sort({createdAt:-1}).limit(60).toArray();
 const stats=jobs.length?await db.collection('hub_notifications').aggregate([{$match:{jobId:{$in:jobs.map(j=>j.id)}}},{$group:{_id:{jobId:'$jobId',state:'$state'},count:{$sum:1}}}]).toArray():[];
 return {email:!!prefs?.email,sms:!!prefs?.sms,jobs:jobs.map(j=>({...j,counts:Object.fromEntries(stats.filter(x=>x._id.jobId===j.id).map(x=>[x._id.state,x.count]))})),inbox};}
export async function changeNotifications(req:Request,body:any){
 const a=(await actorFor(req))!,db=await database();
 if(!['broadcast','schedule','cancel'].includes(body.operation)){await db.collection('hub_preferences').updateOne({userId:a.id},{$set:{email:body.email===true&&!!a.email,sms:body.sms===true&&!!a.phone,updatedAt:new Date()}},{upsert:true});return {saved:true};}
 if(!roles.includes(a.role))throw new HttpError(403,'Broadcast permission required.');
 await rateLimit('broadcast:'+a.id,10,60);
 if(body.operation==='cancel'){const result=await db.collection('hub_broadcast_jobs').updateOne({id:cleanText(body.id,36),...(a.role==='SUPER_ADMIN'?{}:{actorId:a.id}),state:{$in:['queued','dispatching','dispatched']}},{$set:{state:'cancelled',cancelledAt:new Date()}});if(!result.modifiedCount)throw new HttpError(409,'Broadcast cannot be cancelled.');return {state:'cancelled'};}
 const ref=cleanText(body.reference,64),notice=await db.collection('hub_records').findOne({id:ref,status:'approved',kind:{$in:a.role==='UNION_OFFICER'?['notice']:['notice','palace-notice']}});
 if(!notice)throw new HttpError(404,'Approved notice required.');
 const now=new Date(),scheduledAt=body.scheduledAt?new Date(body.scheduledAt):now;
 if(isNaN(+scheduledAt)||+scheduledAt<Date.now()-60000||+scheduledAt>Date.now()+365*86400000)throw new HttpError(400,'Choose a valid schedule within the next year.');
 const id=randomUUID();try{await db.collection('hub_broadcast_jobs').insertOne({id,noticeRef:ref,actorId:a.id,scheduledAt,createdAt:now,state:'queued',title:notice.title,subject:notice.title,body:notice.description,cursor:'',channels:{email:body.email!==false,sms:body.sms!==false}});}catch(e:any){if(e.code===11000)throw new HttpError(409,'A broadcast has already been scheduled for this notice.');throw e;}
 await audit(a,'NOTICE_BROADCAST_SCHEDULED','ADMIN',ref,{id,scheduledAt});return {id,state:'queued',scheduledAt};
}
export async function dispatchBroadcasts(batch=100){
 const db=await database(),now=new Date();const job=await db.collection('hub_broadcast_jobs').findOneAndUpdate({state:{$in:['queued','dispatching']},scheduledAt:{$lte:now},$or:[{leaseUntil:{$exists:false}},{leaseUntil:{$lt:now}}]},{$set:{state:'dispatching',leaseUntil:new Date(Date.now()+5*60000)}},{sort:{scheduledAt:1},returnDocument:'after'});
 if(!job)return {queued:0};
 const notice=await db.collection('hub_records').findOne({id:job.noticeRef,status:'approved'});
 if(!notice){await db.collection('hub_broadcast_jobs').updateOne({id:job.id},{$set:{state:'cancelled',note:'Notice is no longer approved.'},$unset:{leaseUntil:''}});return {queued:0};}
 const source=await db.collection('hub_preferences').find({userId:{$gt:job.cursor||''},$or:[{email:true},{sms:true}]}).sort({userId:1}).limit(batch).toArray();let queued=0;
 for(const entry of source){for(const channel of ['email','sms'] as const){if(!job.channels[channel]||!entry[channel])continue;queued+=await enqueueNotification({key:job.noticeRef+':'+entry.userId+':'+channel,recipientId:entry.userId,jobId:job.id,actorId:job.actorId,ref:job.noticeRef,channel,subject:job.subject,body:String(job.body).slice(0,channel==='sms'?600:6000)});}}
 await db.collection('hub_broadcast_jobs').updateOne({id:job.id,state:'dispatching'},{$set:{cursor:source[source.length-1]?.userId||job.cursor,state:source.length<batch?'dispatched':'queued'},$unset:{leaseUntil:''}});return {queued};
}
