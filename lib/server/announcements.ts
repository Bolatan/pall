import {randomUUID} from 'node:crypto';
import {database,HttpError,cleanText} from './db';
import {requireRole,rateLimit,audit} from './auth';
import {createRecord,updateRecord} from './hub';
import {broadcastRoles,allowedNoticeKinds,broadcastJobs,scheduleBroadcast,cancelBroadcast,rescheduleBroadcast,sendNewsletterNow,runNewsletterDeliveryNow} from './broadcasts';
import {requireAudience,requireChannels,recipientPreview} from './broadcast-audience';
import {generateNewsletterEntries,newsletterSourcesCurrent,newsletterBody,siteOrigin} from './broadcast-content';
import {newsletterMaxEntries,type Newsletter} from '@/lib/announcements';
import {emailConfigured,smsConfigured} from './notifications';
import {renderEmailHtml} from '@/lib/hub/email-template';
import type {UserPublic} from '@/lib/auth/types';

const actorForAnnouncements=(req:Request)=>requireRole(req,[...broadcastRoles]);
const safeTitle=(value:unknown)=>cleanText(value,180).replace(/[\r\n\x00-\x1f\x7f]+/g,' ').trim();
const escapeRegex=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const ownNewsletter=(actor:UserPublic)=>actor.role==='SUPER_ADMIN'?{}:{ownerId:actor.id};
const newsletterPublic=(row:Newsletter)=>({id:row.id,title:row.title,intro:row.intro,entries:row.entries,status:row.status,revision:row.revision,createdAt:row.createdAt,updatedAt:row.updatedAt,reviewNote:row.reviewNote,history:row.history});
const sourceNotice=(row:any)=>({id:row.id,kind:row.kind,title:row.title,description:row.description,titleYo:row.titleYo,descriptionYo:row.descriptionYo,fields:row.fields,status:row.status,createdAt:row.createdAt,updatedAt:row.updatedAt||row.createdAt,reviewNote:row.reviewNote,history:row.history});

export async function announcementSettings(req:Request){
 const actor=await actorForAnnouncements(req),db=await database(),params=new URL(req.url).searchParams;
 if(params.get('view')==='recipients'){
  const q=cleanText(params.get('q'),100),page=Math.max(1,Math.min(10000,Math.floor(Number(params.get('page')))||1));
  const channels=requireChannels({email:params.get('email')!=='false',sms:params.get('sms')!=='false'});
  return recipientPreview(db,{mode:'all'},channels,q,page);
 }
 const q=cleanText(params.get('q'),100),search=q?{title:{$regex:escapeRegex(q),$options:'i'}}:{};
 const [notices,newsletters,jobs]=await Promise.all([
  db.collection('hub_records').find({kind:{$in:allowedNoticeKinds(actor)},...search},{projection:{_id:0,id:1,kind:1,title:1,description:1,titleYo:1,descriptionYo:1,fields:1,status:1,createdAt:1,updatedAt:1,reviewNote:1,history:1}}).sort({createdAt:-1}).limit(150).toArray(),
  db.collection<Newsletter>('hub_newsletters').find({...ownNewsletter(actor),...search},{projection:{_id:0}}).sort({createdAt:-1}).limit(150).toArray(),
  broadcastJobs(db,actor)
 ]);
 return {notices:notices.map(sourceNotice),newsletters:newsletters.map(newsletterPublic),jobs,role:actor.role,noticeKinds:allowedNoticeKinds(actor),providers:{email:emailConfigured(),sms:smsConfigured()}};
}

async function noticeOperation(req:Request,actor:UserPublic,body:any){
 if(body.operation==='create-notice'){
  if(!allowedNoticeKinds(actor).includes(body.kind))throw new HttpError(403,'Choose a permitted notice type.');
  // The existing Hub validates all fields and starts the record in pending review.
  const record=await createRecord(req,{kind:body.kind,title:safeTitle(body.title),description:cleanText(body.description,6000),fields:body.fields||{}});
  return {id:record.id,status:record.status};
 }
 const db=await database(),id=cleanText(body.id,64);
 const row=await db.collection('hub_records').findOne({id,kind:{$in:allowedNoticeKinds(actor)}});
 if(!row)throw new HttpError(404,'Notice not found.');
 if(body.expectedUpdatedAt!==(row.updatedAt||row.createdAt))throw new HttpError(409,'Notice changed. Refresh before continuing.');
 if(body.operation==='edit-notice'){
  if(row.status==='archived')throw new HttpError(409,'Archived notices cannot be edited.');
  return updateRecord(req,{id,operation:'edit',expectedUpdatedAt:body.expectedUpdatedAt,title:safeTitle(body.title),description:cleanText(body.description,6000),titleYo:row.titleYo,descriptionYo:row.descriptionYo,fields:body.fields||{}});
 }
 if(!['approved','rejected','pending','archived'].includes(body.status))throw new HttpError(400,'Choose a valid notice status.');
 return updateRecord(req,{id,expectedUpdatedAt:body.expectedUpdatedAt,status:body.status,note:cleanText(body.note,1000)});
}

async function newsletterOperation(actor:UserPublic,body:any){
 const db=await database(),collection=db.collection<Newsletter>('hub_newsletters'),now=new Date().toISOString();
 if(body.operation==='generate-newsletter'){
  const count=Number(body.count??5);if(!Number.isInteger(count)||count<1||count>newsletterMaxEntries)throw new HttpError(400,'Choose between one and eight stories.');
  await rateLimit('newsletter-generate:'+actor.id,12,60);
  const entries=await generateNewsletterEntries(db,count);
  const title=safeTitle(body.title)||'Ilé-Ifẹ̀ Community Newsletter — '+new Intl.DateTimeFormat('en-NG',{timeZone:'Africa/Lagos',dateStyle:'long'}).format(new Date());
  const row:Newsletter={id:randomUUID(),ownerId:actor.id,title,intro:'Explore a selection of published stories, community updates and cultural heritage from the Ilé-Ifẹ̀ Community Platform.',entries,status:'draft',revision:1,createdAt:now,updatedAt:now,history:[{at:now,by:actor.id,status:'draft'}]};
  await collection.insertOne(row);await audit(actor,'NEWSLETTER_GENERATED','ADMIN',row.id,{stories:entries.length});
  return {newsletter:newsletterPublic(row)};
 }
 const id=cleanText(body.id,64),row=await collection.findOne({id,...ownNewsletter(actor)});
 if(!row)throw new HttpError(404,'Newsletter not found.');
 if(body.revision!==row.revision)throw new HttpError(409,'Newsletter changed. Refresh before editing or approving.');
 const change:Partial<Newsletter>={updatedAt:now,reviewNote:''};
 let status:Newsletter['status'];
 if(body.operation==='edit-newsletter'){
  if(row.status==='archived')throw new HttpError(409,'Archived newsletters cannot be edited.');
  const title=safeTitle(body.title),intro=cleanText(body.intro,1000);
  // Entries remain server-generated summaries. The editor may choose/remove/reorder them, never substitute private or fabricated items.
  if(!title||!intro||!Array.isArray(body.entries)||!body.entries.length||body.entries.length>newsletterMaxEntries)throw new HttpError(400,'Enter a title, introduction and at least one story.');
  const chosen=body.entries.map((key:unknown)=>typeof key==='string'?row.entries.find(e=>e.source+':'+e.id===key):undefined);
  if(chosen.some((x:unknown)=>!x)||new Set(body.entries).size!==body.entries.length)throw new HttpError(400,'Select unique stories from this newsletter draft.');
  if(!await newsletterSourcesCurrent(db,chosen))throw new HttpError(409,'A selected story has changed or is no longer public. Generate a fresh newsletter.');
  Object.assign(change,{title,intro,entries:chosen});status='draft';
 }else{
  const allowed:Record<Newsletter['status'],Newsletter['status'][]>= {draft:['pending','archived'],pending:['approved','rejected','archived'],approved:['archived'],rejected:['draft','archived'],archived:[]};
  status=body.status;
  if(!allowed[row.status]?.includes(status))throw new HttpError(400,'Invalid newsletter status transition.');
  if(['pending','approved'].includes(status)&&!await newsletterSourcesCurrent(db,row.entries))throw new HttpError(409,'One or more source stories have changed or are no longer published. Generate a fresh newsletter.');
  const note=cleanText(body.note,1000);
  if(status==='rejected'&&!note)throw new HttpError(400,'Enter a rejection reason.');
  change.reviewNote=note;
 }
 change.status=status;
 const result=await collection.updateOne({id,revision:row.revision,...ownNewsletter(actor)},{$set:change,$inc:{revision:1},$push:{history:{$each:[{at:now,by:actor.id,status}],$slice:-50}}});
 if(!result.modifiedCount)throw new HttpError(409,'Newsletter changed. Refresh and try again.');
 if(status==='pending'){
  const {notifyApproval}=await import('./approval-alerts');
  await notifyApproval(db,actor,{target:{type:'newsletter',id},label:'Community newsletter',roles:['SUPER_ADMIN'],revision:String(row.revision+1)});
 }
 await audit(actor,'NEWSLETTER_'+status.toUpperCase(),'ADMIN',id);
 return {id,status};
}

export async function manageAnnouncements(req:Request,body:any){
 const actor=await actorForAnnouncements(req);
 if(!body||typeof body!=='object'||Array.isArray(body))throw new HttpError(400,'Invalid announcement request.');
 switch(body.operation){
  case 'create-notice':case 'edit-notice':case 'review-notice':return noticeOperation(req,actor,body);
  case 'generate-newsletter':case 'edit-newsletter':case 'review-newsletter':return newsletterOperation(actor,body);
  case 'preview-newsletter':{
   const db=await database(),row=await db.collection<Newsletter>('hub_newsletters').findOne({id:cleanText(body.id,64),...ownNewsletter(actor)});
   if(!row)throw new HttpError(404,'Newsletter not found.');
   if(!await newsletterSourcesCurrent(db,row.entries))throw new HttpError(409,'A newsletter source is no longer current. Generate a fresh version.');
   const text=newsletterBody(row);return {title:row.title,body:text,html:renderEmailHtml(row.title,text,{site:siteOrigin(),presentation:'newsletter'})};
  }
  case 'preview-audience':return recipientPreview(await database(),requireAudience(body.audience),requireChannels(body.channels,body.sourceType==='newsletter'),'',1,false);
  case 'schedule':return scheduleBroadcast(actor,body);
  case 'send-now':return sendNewsletterNow(actor,body);
  case 'continue-now':return runNewsletterDeliveryNow(actor,body.id,body.expedite===true);
  case 'cancel':return cancelBroadcast(actor,body.id);
  case 'reschedule':return rescheduleBroadcast(actor,body);
  default:throw new HttpError(400,'Invalid announcement operation.');
 }
}
