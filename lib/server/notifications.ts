import {accountEnabled} from '@/lib/auth/account-state';
import nodemailer from 'nodemailer';
import {renderEmailHtml,type EmailPresentation} from '@/lib/hub/email-template';
import { database, HttpError, validEmail, validPhone } from './db';
import { randomUUID } from 'node:crypto';

export function emailConfigured() {
  return !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD && process.env.SMTP_FROM);
}
export function smsConfigured() {
  return !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM);
}
export async function sendEmail(to: string, subject: string, text: string, presentation:EmailPresentation='standard') {
  if (!emailConfigured()) throw new HttpError(503, 'Email delivery is not configured.');
  if (!validEmail(to)) throw new HttpError(400, 'Valid email address required.');
  const port = Number(process.env.SMTP_PORT || 587);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port, secure: port === 465, requireTLS: port !== 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 15000,
  });
  const html=renderEmailHtml(subject,text,{site:process.env.APP_BASE_URL||process.env.NEXT_PUBLIC_SITE_URL,presentation});
  const result = await transport.sendMail({ from: process.env.SMTP_FROM, to, subject, text, html });
  if (!result.accepted.length) throw new HttpError(502, 'Email provider did not accept delivery.');
  return result.messageId;
}
export async function sendSms(to: string, body: string) {
  if (!smsConfigured()) throw new HttpError(503, 'SMS delivery is not configured.');
  if (!validPhone(to)) throw new HttpError(400, 'Use an international phone number.');
  const sid = process.env.TWILIO_ACCOUNT_SID!;
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`, {
    method:'POST', headers: { Authorization: 'Basic ' + Buffer.from(sid + ':' + process.env.TWILIO_AUTH_TOKEN).toString('base64'), 'Content-Type':'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ To:to, From:process.env.TWILIO_FROM!, Body:body }), cache:'no-store', signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new HttpError(502, 'SMS provider rejected delivery.');
  return String((await response.json()).sid);
}
export async function notifyContact(contact: {email?: string; phone?: string}, subject: string, body: string, presentation:EmailPresentation='standard') {
  if (contact.email) return sendEmail(contact.email, subject, body,presentation);
  if (contact.phone) return sendSms(contact.phone, body);
  throw new HttpError(400, 'A verified contact is required.');
}
// Persist outcome, not secrets, and never label provider acceptance as final delivery.
export async function trackedNotification(to: {email?:string; phone?:string}, subject:string, body:string, actorId:string, ref:string) {
  const db=await database(),channel=to.email?'email':'sms',address=to.email||to.phone||'';
  const {User}=await import('@/lib/models');const recipient=await User.findOne(channel==='email'?{email:address}:{phone:address}).select('_id').lean();
  const id=randomUUID();
  await db.collection('hub_notifications').insertOne({id,key:id,actorId,recipientId:recipient?String(recipient._id):undefined,ref,channel,to:address,subject,body,state:'queued',createdAt:new Date(),nextAttemptAt:new Date()});
  return {id,state:await deliverNotification(id)};
}

export async function enqueueNotification({to,subject,body,actorId,ref,key,recipientId,jobId,channel='email'}:{to?:string;subject:string;body:string;actorId:string;ref:string;key:string;recipientId?:string;jobId?:string;channel?:'email'|'sms'}){
 const db=await database(),id=randomUUID();const result=await db.collection('hub_notifications').updateOne({key},{$setOnInsert:{id,key,to,subject,body,actorId,ref,recipientId,jobId,channel,state:'queued',createdAt:new Date(),nextAttemptAt:new Date()}},{upsert:true});return result.upsertedCount?1:0;
}
export async function deliverNotification(id:string){
 const db=await database(),notifications=db.collection('hub_notifications');
 const job=await notifications.findOneAndUpdate({id,state:'queued',nextAttemptAt:{$lte:new Date()}},{$set:{state:'sending',claimedAt:new Date()}},{returnDocument:'after'});if(!job)return 'skipped';
 if(job.approvalAlert){
  const {User}=await import('@/lib/models');
  const user=await User.findById(job.recipientId).lean();
  if(!user?.isActive||!accountEnabled(user)||!Array.isArray(job.approvalRoles)||!job.approvalRoles.includes(user.role)){
   await notifications.updateOne({id,state:'sending'},{$set:{state:'skipped',updatedAt:new Date()}});return 'skipped';
  }
  const target=job.approvalTarget;
  const pending=target?.type==='record'?await db.collection('hub_records').findOne({id:target.id,status:'pending'}):
   target?.type==='action'?await db.collection('hub_actions').findOne({id:target.id,status:'pending'}):
   target?.type==='cms'?await db.collection('site_cms_items').findOne({id:target.id,status:'pending_review',deleted:{$ne:true}}):
   target?.type==='refund'?await db.collection('hub_refunds').findOne({id:target.id,state:'requested'}):
   target?.type==='newsletter'?await db.collection('hub_newsletters').findOne({id:target.id,status:'pending'}):
   target?.type==='membership'?await User.findOne({_id:target.id,isActive:true,membershipStatus:'PENDING'}).lean():null;
  if(!pending){await notifications.updateOne({id,state:'sending'},{$set:{state:'skipped',updatedAt:new Date()}});return 'skipped';}
  if(!user.email){await notifications.updateOne({id,state:'sending'},{$set:{state:'in_app',channel:'in_app',updatedAt:new Date()}});return 'in_app';}
  // Resolve the address at delivery time; never email a stale address.
  const {approvalReviewHref,approvalMessage}=await import('@/lib/hub/approval-alerts');
  job.to=user.email;Object.assign(job,approvalMessage(job.approvalLabel,target.id,approvalReviewHref(target,user.role),process.env.APP_BASE_URL||process.env.NEXT_PUBLIC_SITE_URL));
 }
 if(job.cmsPublication){
  const source=await db.collection('site_cms_items').findOne({id:job.ref,publication:job.cmsPublication,status:'published',deleted:{$ne:true},notify:true,sample:false});
  const preference=await db.collection('hub_preferences').findOne({userId:job.recipientId,email:true});
  const {User}=await import('@/lib/models');const user=await User.findById(job.recipientId).lean();
  const {cmsVisible}=await import('@/lib/cms');
  if(!source||!cmsVisible(source as any)||!preference||!user?.isActive||!accountEnabled(user)||!user.email){await notifications.updateOne({id,state:'sending'},{$set:{state:'skipped',updatedAt:new Date()}});return 'skipped';}
  job.to=user.email;
 }
 let presentation:EmailPresentation='standard';
 if(job.jobId){
  const {resolveBroadcastSource}=await import('./broadcast-content');
  const {parseAudience,parseChannels,canReceive,objectIdPattern}=await import('@/lib/announcements');
  const broadcast=await db.collection('hub_broadcast_jobs').findOne({id:job.jobId,state:{$in:['queued','dispatching','dispatched']}});
  const preference=await db.collection('hub_preferences').findOne({userId:job.recipientId,[job.channel]:true});
  const content=broadcast?await resolveBroadcastSource(db,{noticeRef:broadcast.noticeRef,sourceType:broadcast.sourceType,sourceVersion:broadcast.sourceVersion}):null;
  const audience=broadcast?(broadcast.audience===undefined?{mode:'all' as const}:parseAudience(broadcast.audience)):null;
  const channels=broadcast?parseChannels(broadcast.channels,broadcast.sourceType==='newsletter'):null;
  const {User}=await import('@/lib/models');const user=typeof job.recipientId==='string'&&objectIdPattern.test(job.recipientId)?await User.findById(job.recipientId).lean():null;
  if(!broadcast||!content||!audience||!channels||!['email','sms'].includes(job.channel)||!channels[job.channel as 'email'|'sms']||!canReceive(user,preference,audience,job.channel as 'email'|'sms')){await notifications.updateOne({id,state:'sending'},{$set:{state:'skipped',updatedAt:new Date()}});return 'skipped';}
  job.to=user![job.channel==='sms'?'phone':'email'];job.subject=content.title;job.body=content.body.slice(0,job.channel==='sms'?600:10000);
  if(content.type==='newsletter')presentation='newsletter';
 }
 const configured=job.channel==='email'?emailConfigured():smsConfigured();
 if(!configured){await notifications.updateOne({id,state:'sending'},{$set:{state:'queued',nextAttemptAt:new Date(Date.now()+6*3600000),note:'Provider not configured.'}});return 'queued';}
 try{
  const providerId=job.channel==='email'?await sendEmail(job.to,job.subject,job.body,presentation):await sendSms(job.to,job.body);
  await notifications.updateOne({id,state:'sending'},{$set:{state:'accepted',providerId,updatedAt:new Date()},$unset:{to:''}});return 'accepted';
 }catch(e){
  // An ambiguous network failure might follow provider acceptance. Do not blindly resend.
  await notifications.updateOne({id,state:'sending'},{$set:{state:'needs_review',updatedAt:new Date(),note:'Provider delivery not confirmed; inspect provider before retrying.'}});return 'needs_review';
 }
}
export async function processNotificationQueue(limit=6,broadcastJobId?:string){
 const db=await database(),scope=broadcastJobId?{jobId:broadcastJobId}:{};
 await db.collection('hub_notifications').updateMany({...scope,state:'sending',claimedAt:{$lt:new Date(Date.now()-10*60000)}},{$set:{state:'needs_review',note:'Previously claimed delivery was interrupted; check provider logs.'}});
 const jobs=await db.collection('hub_notifications').find({...scope,state:'queued',nextAttemptAt:{$lte:new Date()}}).sort({createdAt:1}).limit(limit).toArray();
 return Promise.all(jobs.map(j=>deliverNotification(j.id)));
}
