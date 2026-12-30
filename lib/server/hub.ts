import {normaliseListingCategory} from './business-categories';
import {enabledFilter} from '@/lib/auth/account-state';
import mongoose from 'mongoose';
import {prepareAttachments} from './media';
import {createHash, randomUUID } from 'node:crypto';
import { database,HttpError,cleanText } from './db';
import { actorFor,staffRoles,audit,rateLimit } from './auth';
import { getKind,getModule,kinds,statuses,traditionalQuarters,legacyDiscussionTopic,quarterForDiscussionTopic,validStorefrontImage,type Kind,type HubRecord,type HubAction,type ActionType } from '@/lib/hub/catalog';
import type { UserPublic } from '@/lib/auth/types';
import { User } from '@/lib/models';
import { trackedNotification } from './notifications';
import {requestStatusNotification,audienceReceiptNotification,actionStatusNotification} from '@/lib/hub/request-notifications';
import {validateEventTier} from './ticketing';
import {validProductFeaturedMedia} from '@/lib/product-media';
import {approvalRolesForKind} from '@/lib/hub/approval-alerts';
import {queueApprovalAlerts,dispatchApprovalAlerts} from './approval-alerts';

export const canModerate=(kind:Kind,a:UserPublic|null)=>!!a&&[a.role,...(a.roles||[])].some(role=>approvalRolesForKind(kind).includes(role));
const safeUrl=(v:string)=>{try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}};
const validNumber=(x:unknown)=>typeof x==='number'||(typeof x==='string'&&x.trim()!==''&&!isNaN(Number(x)));
export function validatedFields(kind:Kind,raw:unknown,existing?:HubRecord['fields']) {
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new HttpError(400,'Invalid record fields.');
  const fields:Record<string,string|number|boolean>={};
  for(const f of kind.fields){
    const v=(raw as Record<string,unknown>)[f.key];
    if(f.type==='checkbox'){if(f.required&&v!==true)throw new HttpError(400,f.label+' is required.');if(v===true)fields[f.key]=true;continue;}
    if(v===undefined||v===null||v===''){if(f.required)throw new HttpError(400,f.label+' is required.');continue;}
    if(f.type==='number'){
      if(!validNumber(v))throw new HttpError(400,f.label+' must be numeric.');
      const n=Number(v);
      if(!Number.isFinite(n)||Math.abs(n)>1e12)throw new HttpError(400,'Invalid '+f.label);
      if(f.key==='latitude'&&(n< -90||n>90)||f.key==='longitude'&&(n< -180||n>180))throw new HttpError(400,'Invalid coordinates.');
      if(!['latitude','longitude'].includes(f.key)&&n<0)throw new HttpError(400,'Negative values are not allowed.');
      if(['stock','capacity','durationDays','rating','progress'].includes(f.key)&&!Number.isInteger(n))throw new HttpError(400,'Enter a whole number for '+f.label);
      if(f.key==='rating'&&(n<1||n>5)||f.key==='progress'&&n>100||f.key==='durationDays'&&n<1)throw new HttpError(400,'Invalid '+f.label);
      fields[f.key]=n;continue;
    }
    const s=cleanText(v,f.type==='textarea'?4000:500);
    if(f.required&&!s)throw new HttpError(400,f.label+' is required.');
    if(f.type==='select'&&!f.options?.includes(s)&&!(kind.id==='discussion'&&f.key==='category'&&s===legacyDiscussionTopic&&existing?.category===legacyDiscussionTopic))throw new HttpError(400,'Invalid '+f.label);
    if(f.type==='url'&&!safeUrl(s))throw new HttpError(400,'Only HTTPS links are allowed.');
    if(f.type==='date'&&(!/^\d{4}-\d{2}-\d{2}$/.test(s)||isNaN(Date.parse(s))))throw new HttpError(400,'Invalid date.');
    if(f.key==='options'){const choices=s.split('\n').map(x=>x.trim()).filter(Boolean);if(choices.length<2||choices.length>8||new Set(choices).size!==choices.length)throw new HttpError(400,'Polls need 2–8 distinct options.');fields[f.key]=choices.join('\n');}
    else fields[f.key]=s;
  }
  if(['community-event','festival-event','townhall'].includes(kind.id)&&fields.eventEndDate&&(!fields.date||String(fields.eventEndDate)<String(fields.date)))throw new HttpError(400,'Event end date must be on or after the start date.');
  if(kind.id==='discussion'){const quarter=quarterForDiscussionTopic(fields.category);if(quarter)fields.quarter=quarter;}
  if(kind.id==='vendor'&&fields.storefrontPublic===true&&!fields.storefrontName)throw new HttpError(400,'Enter a public storefront name or leave the public profile unchecked.');
  if(kind.payment==='quantity'&&!Number.isInteger(fields.stock??fields.capacity))throw new HttpError(400,'Enter the whole-number stock or ticket capacity.');
  if(kind.payment&&kind.payment!=='donation'&&(!Number.isFinite(fields.price)||Number(fields.price)<1))throw new HttpError(400,'Price must be at least NGN 1.');
  if(fields.paystackPlan&&(!/^PLN_[a-zA-Z0-9]+$/.test(String(fields.paystackPlan))||!fields.billingInterval)||fields.billingInterval&&!fields.paystackPlan)throw new HttpError(400,'Enter a valid Paystack plan code and billing interval together.');
  if(kind.restricted&&fields.visibility!=='public'&&(fields.image||fields.media))throw new HttpError(400,'Do not submit public media URLs for non-public heritage records.');
  return fields;
}
export function recordVisible(r:HubRecord,a:UserPublic|null,kind:Kind){
  if(a&&(r.ownerId===a.id||canModerate(kind,a)))return true;
  if(kind.private||!['approved','in_progress','resolved'].includes(r.status))return false;
  if(kind.restricted&&r.fields.visibility==='restricted')return false;
  if(kind.restricted&&r.fields.visibility==='members')return a?.membershipStatus==='APPROVED';
  return true;
}
// Public browsing is always a publication-only view, even for owners and moderators.
export function publishedHubRecord(r:HubRecord,a:UserPublic|null,kind:Kind){
  const flags=r as HubRecord&{sample?:boolean;deleted?:boolean;internal?:boolean;interview?:boolean};
  if(kind.private||r.status!=='approved'||flags.sample===true||flags.deleted===true||flags.internal===true||flags.interview===true||!r.fields||typeof r.fields!=='object'||Array.isArray(r.fields)||r.fields.internal===true||r.fields.interview===true)return false;
  const visibility=r.fields.visibility;
  if(kind.restricted)return visibility==='public'||visibility==='members'&&a?.membershipStatus==='APPROVED';
  return visibility==null||visibility===''||visibility==='public';
}
export function publicRecord(r:HubRecord,a:UserPublic|null,kind:Kind):HubRecord{
  const privileged=!!a&&(r.ownerId===a.id||canModerate(kind,a));const fields={...r.fields};
  if(!privileged)for(const f of kind.fields)if(f.private)delete fields[f.key];
  if(!privileged&&r.kind==='townhall')delete fields.meeting;
  const out:HubRecord={id:r.id,kind:r.kind,title:r.title,titleYo:r.titleYo,description:r.description,descriptionYo:r.descriptionYo,fields,status:r.status,createdAt:r.createdAt,updatedAt:r.updatedAt,counts:r.counts,paidTotal:r.paidTotal,available:r.available,comments:r.comments,featuredUntil:r.featuredUntil,attachments:r.attachments?.filter(x=>privileged||!x.private)};
  if(r.kind==='product'&&r.status==='approved'&&r.ownerId)out.storefrontId=createHash('sha256').update('ife-storefront:'+r.ownerId).digest('hex').slice(0,24);
  if(privileged){out.ownerId=r.ownerId;out.assignment=r.assignment;out.reviewNote=r.reviewNote;out.history=r.history;out.appointmentAt=r.appointmentAt;}
  return out;
}
export async function getRecords(request:Request){
  const url=new URL(request.url),module=url.searchParams.get('module')||'',mode=url.searchParams.get('scope')||'public',kindId=url.searchParams.get('kind')||'',q=cleanText(url.searchParams.get('q'),120).toLowerCase();
  const a=await actorFor(request,false);const db=await database();
  const requestedKinds=(url.searchParams.get('kinds')||'').split(',').filter(Boolean);
  let valid=kinds.filter(k=>(!module||k.module===module)&&(!kindId||k.id===kindId)&&(!requestedKinds.length||requestedKinds.includes(k.id)));
  if(mode==='mine'&&!a)throw new HttpError(401,'Please sign in.');
  if(mode==='review'){if(!a)throw new HttpError(401,'Please sign in.');valid=valid.filter(k=>canModerate(k,a));}
  const filter:any={kind:{$in:valid.map(k=>k.id)}};const recordId=cleanText(url.searchParams.get('record'),64);if(recordId)filter.id=recordId;const quarter=url.searchParams.get('quarter');if(quarter){if(!(traditionalQuarters as readonly string[]).includes(quarter))throw new HttpError(400,'Invalid Quarter');filter['fields.quarter']=quarter;}
  if(mode==='mine')filter.ownerId=a!.id;
  else if(mode==='public')filter.status='approved';
  else if(mode!=='review')throw new HttpError(400,'Invalid scope.');
  if(mode==='public')filter.kind={$in:valid.filter(k=>!k.private).map(k=>k.id)};
  const result=await db.collection<HubRecord>('hub_records').find(filter).sort({createdAt:-1}).limit(300).toArray();
  const list=result.filter(r=>{const k=getKind(r.kind);return k&&(mode==='public'?publishedHubRecord(r,a,k):recordVisible(r,a,k));}).map(r=>publicRecord(r,a,getKind(r.kind)!)).filter(r=>!q||(r.title+' '+r.description+' '+JSON.stringify(r.fields)).toLowerCase().includes(q));
  if(a){
    const ids=list.filter(r=>r.kind==='townhall').map(r=>r.id);
    const mine=ids.length?await db.collection('hub_actions').find({recordId:{$in:ids},actorId:a.id,action:'rsvp',status:{$in:['approved','in_progress','resolved']}}).toArray():[];
    for(const r of list)if(mine.some(x=>x.recordId===r.id)){const full=result.find(x=>x.id===r.id);if(full?.fields.meeting)r.fields.meeting=full.fields.meeting;}
  }
  if(list.some(r=>['service','vendor'].includes(r.kind)&&r.fields.categoryId||r.kind==='vendor'&&r.fields.businessCategoryId)){
    const {listBusinessCategories}=await import('./business-categories'),categories=await listBusinessCategories();
    for(const r of list){const key=r.kind==='service'?'category':r.kind==='vendor'?'businessCategory':'';if(key){const c=categories.find(c=>c.id===r.fields[key+'Id']);if(c)r.fields[key]=c.name.en;}}
  }
  // Totals derive from verified settled payments only, not from visitor submitted data.
  const refs=list.map(r=>r.id);
  if(refs.length){
    const sums=await db.collection('hub_payments').aggregate([{$match:{recordId:{$in:refs},state:'paid',currency:'NGN'}},{$group:{_id:'$recordId',total:{$sum:{$subtract:['$amountMinor',{$ifNull:['$refundedMinor',0]}]}},units:{$sum:'$quantity'}}}]).toArray();
    const actions=await db.collection('hub_actions').aggregate([{$match:{recordId:{$in:refs},status:{$in:['approved','in_progress','resolved']}}},{$group:{_id:{ref:'$recordId',action:'$action',selection:'$selection'},n:{$sum:1}}}]).toArray();
    for(const r of list){const p=sums.find(s=>s._id===r.id);r.paidTotal=(p?.total||0)/100;
      const cap=Number(r.fields.stock??r.fields.capacity);if(Number.isFinite(cap)){const item=result.find(x=>x.id===r.id);r.available=Math.max(0,cap-Number(item?.unitsCommitted||0)-Number(item?.actionSlots||0));}
      r.counts={};
      for(const s of actions.filter(x=>x._id.ref===r.id)){const key=s._id.action==='vote'?'vote:'+s._id.selection:s._id.action;r.counts[key]=(r.counts[key]||0)+s.n;}
    }
  }
  return list.sort((a,b)=>Number(!!b.featuredUntil&&Date.parse(b.featuredUntil)>Date.now())-Number(!!a.featuredUntil&&Date.parse(a.featuredUntil)>Date.now()));
}
export async function createRecord(request:Request,body:any){
  const a=(await actorFor(request))!,kind=getKind(cleanText(body.kind,80));if(!kind)throw new HttpError(400,'Unknown record type.');
  await rateLimit('record:'+a.id,30,60);
  if(kind.staffOnly&&!canModerate(kind,a))throw new HttpError(403,'This item must be submitted by an authorised officer.');
  if(kind.id==='product'&&a.role!=='VENDOR'&&!a.roles?.includes('VENDOR')&&!canModerate(kind,a))throw new HttpError(403,'Only approved vendors can submit product listings.');
  const title=cleanText(body.title,180),description=cleanText(body.description,6000);
  if(!title||!description)throw new HttpError(400,'Title and description are required.');
  const fields=validatedFields(kind,body.fields||{}),db=await database();
  await normaliseListingCategory(kind.id,fields);
  if(kind.id==='audience'&&fields.date&&String(fields.date)<new Date().toLocaleDateString('sv-SE',{timeZone:'Africa/Lagos'}))throw new HttpError(400,'Choose today or a future preferred date.');
  if(kind.id==='festival-event')await validateEventTier(fields);
  if(kind.id==='expense'){const project=await db.collection('hub_records').findOne({id:fields.projectRef,kind:'project',status:{$in:['approved','in_progress','resolved']}});if(!project)throw new HttpError(400,'Use a valid project reference.');}
  if(kind.id==='review'){
    const paid=await db.collection('hub_payments').findOne({reference:fields.orderRef,actorId:a.id,state:'paid'});if(!paid)throw new HttpError(403,'A verified purchase is required to submit a review.');
    if(await db.collection('hub_records').findOne({kind:'review',ownerId:a.id,'fields.orderRef':fields.orderRef}))throw new HttpError(409,'You already reviewed this purchase.');
  }
  const now=new Date().toISOString(),record:HubRecord={id:randomUUID(),kind:kind.id,title,titleYo:cleanText(body.titleYo,180),description,descriptionYo:cleanText(body.descriptionYo,6000),fields,status:'pending',ownerId:a.id,createdAt:now,updatedAt:now,history:[{status:'pending',at:now}]};
  let alerts:string[]=[];
  const session=await mongoose.startSession();
  try{await session.withTransaction(async()=>{
    if(kind.id==='vendor'){
      await db.collection('hub_vendor_locks').updateOne({_id:a.id as any},{$inc:{version:1}},{upsert:true,session});
      if(await db.collection('hub_records').findOne({kind:'vendor',ownerId:a.id,status:{$in:['pending','approved','in_progress']}},{session}))throw new HttpError(409,'You already have a vendor application or profile. Manage it in the vendor workspace.');
    }
    record.attachments=await prepareAttachments(body.attachments,a,record.id,[],session);if(kind.id==='vendor'&&!validStorefrontImage(record.attachments,fields.storefrontImageId))throw new HttpError(400,'Select an authorised image attached to this store profile.');if(kind.id==='product'&&!validProductFeaturedMedia(record.attachments,fields.featuredMediaId))throw new HttpError(400,'Select a public image or video attached to this product as featured media.');await db.collection<HubRecord>('hub_records').insertOne(record,{session});alerts=await queueApprovalAlerts(db,a,{target:{type:'record',id:record.id},label:kind.label,roles:approvalRolesForKind(kind),revision:now},session);});}catch(e:any){if(e?.code===11000&&kind.id==='vendor')throw new HttpError(409,'Another vendor registration is being processed. Refresh your profile.');if(e?.code===11000&&kind.id==='festival-event')throw new HttpError(409,'This ticket category already exists.');throw e;}finally{await session.endSession();}
  await dispatchApprovalAlerts(alerts);
  await audit(a,'RECORD_SUBMITTED','ADMIN',record.id,{kind:kind.id});
  if(kind.id==='audience'){
    const site=(process.env.APP_BASE_URL||process.env.NEXT_PUBLIC_SITE_URL||'').replace(/\/$/,'');
    const jobs:Promise<unknown>[]=[];
    if(process.env.PALACE_REQUEST_EMAIL)jobs.push(trackedNotification({email:process.env.PALACE_REQUEST_EMAIL},'New royal audience request','A private royal audience / appointment request is awaiting review.\n\nRequest type: Royal audience / appointment request\nStatus: Pending review\nReference: '+record.id+(site?'\n\n'+site+'/admin/operations/review':'\n\nSign in and open the moderation queue.'),a.id,record.id));
    if(a.email){const message=audienceReceiptNotification(record,site);jobs.push(trackedNotification({email:a.email},message.subject,message.body,a.id,record.id));}
    // A notification failure must not turn an already-saved request into a failed submission.
    const outcomes=await Promise.allSettled(jobs);if(outcomes.some(x=>x.status==='rejected'))console.warn('Audience request saved; notification setup needs review.');
  }
  return publicRecord(record,a,kind);
}
const transitions:Record<string,string[]>={pending:['approved','rejected'],approved:['in_progress','archived','rejected'],in_progress:['resolved','archived','approved'],resolved:['archived'],rejected:['pending'],archived:[]};
export async function updateRecord(request:Request,body:any){
  const a=(await actorFor(request))!,db=await database(),id=cleanText(body.id,64);
  const record=await db.collection<HubRecord>('hub_records').findOne({id});
  if(!record)throw new HttpError(404,'Record not found.');
  if(body.expectedUpdatedAt!==undefined&&body.expectedUpdatedAt!==(record.updatedAt||record.createdAt))throw new HttpError(409,'Record changed. Refresh and try again.');
  const k=getKind(record.kind)!;
  if(body.operation==='assign-owner'){
    if(a.role!=='SUPER_ADMIN'||!['pending','rejected'].includes(record.status))throw new HttpError(403,'Only a super administrator can assign a pending record to a verified account.');
    const ownerId=cleanText(body.ownerId,32);if(!mongoose.Types.ObjectId.isValid(ownerId)||!await User.exists({_id:ownerId,isActive:true,...enabledFilter}))throw new HttpError(400,'Select an active verified account ID.');
    if(record.attachments?.length)throw new HttpError(409,'Reassign attachments separately after obtaining consent.');
    const updated=await db.collection('hub_records').updateOne({id,status:record.status,updatedAt:record.updatedAt},{$set:{ownerId,updatedAt:new Date().toISOString()}});
    if(!updated.modifiedCount)throw new HttpError(409,'Record changed.');
    await audit(a,'RECORD_OWNER_ASSIGNED','ADMIN',id,{ownerId});return {id,ownerId};
  }
  if(body.operation==='withdraw'){
    if(record.ownerId!==a.id||!['audience','issue','itinerary','vendor','advertisement'].includes(k.id)||!['pending','approved','in_progress'].includes(record.status))throw new HttpError(403,'Withdrawal is not available for this record.');
    const session=await mongoose.startSession();
    try{await session.withTransaction(async()=>{const result=await db.collection('hub_records').updateOne({id,status:record.status,updatedAt:record.updatedAt},{$set:{status:'archived',updatedAt:new Date().toISOString(),reviewNote:'Withdrawn by submitter'}},{session});if(!result.modifiedCount)throw new HttpError(409,'Record changed.');if(k.id==='audience')await db.collection('hub_appointments').deleteOne({recordId:id},{session});});}finally{await session.endSession();}
    await audit(a,'RECORD_WITHDRAWN','ADMIN',id);return {id,status:'archived'};
  }
  if(body.operation==='edit'){
    if(k.id==='audience'&&record.status==='approved')throw new HttpError(409,'Contact an administrator to reschedule or withdraw this confirmed appointment.');
    if(!canModerate(k,a)&&!(record.ownerId===a.id&&['pending','rejected','approved'].includes(record.status)))throw new HttpError(403,'You cannot edit this record.');
    const title=cleanText(body.title,180),description=cleanText(body.description,6000);
    if(!title||!description)throw new HttpError(400,'Title and description are required.');
    const fields=validatedFields(k,body.fields||{},record.fields);
    await normaliseListingCategory(k.id,fields,record.fields);
    if(k.id==='festival-event'){
      await validateEventTier(fields,record);
      if(!record.fields.eventRef&&(fields.date!==record.fields.date||fields.location!==record.fields.location)){
        const children=await db.collection('hub_records').find({kind:'festival-event','fields.eventRef':id},{projection:{id:1}}).toArray();
        if(await db.collection('hub_payments').findOne({recordId:{$in:[id,...children.map(x=>x.id)]},state:{$in:['pending','paid']}}))throw new HttpError(409,'Resolve existing ticket orders before changing the event date or venue.');
      }
    }
    // No changing a price or capacity after a checkout was created.
    if(k.payment&&await db.collection('hub_subscriptions').findOne({recordId:id,activeKey:{$exists:true}})&&(fields.price!==record.fields.price||fields.paystackPlan!==record.fields.paystackPlan||fields.billingInterval!==record.fields.billingInterval))throw new HttpError(409,'Active recurring plans cannot be repriced.');
    if(k.payment&&await db.collection('hub_payments').findOne({recordId:id,state:'pending'})&&(fields.price!==record.fields.price||fields.paystackPlan!==record.fields.paystackPlan))throw new HttpError(409,'A checkout is pending. Reconcile it before repricing.');
    if(k.payment==='quantity'&&Number(fields.stock??fields.capacity)<Number(record.unitsCommitted||0))throw new HttpError(409,'Stock or ticket capacity cannot be lower than committed units.');
    const now=new Date().toISOString(),session=await mongoose.startSession();let alerts:string[]=[];
    try{await session.withTransaction(async()=>{const attachments=await prepareAttachments(body.attachments,a,id,record.attachments||[],session);if(k.id==='vendor'){if((body.fields||{}).storefrontImageId===undefined&&record.fields.storefrontImageId&&validStorefrontImage(attachments,record.fields.storefrontImageId))fields.storefrontImageId=record.fields.storefrontImageId;if(!validStorefrontImage(attachments,fields.storefrontImageId))throw new HttpError(400,'Select an authorised image attached to this store profile.');}if(k.id==='product'){if((body.fields||{}).featuredMediaId===undefined&&record.fields.featuredMediaId&&validProductFeaturedMedia(attachments,record.fields.featuredMediaId))fields.featuredMediaId=record.fields.featuredMediaId;if(!validProductFeaturedMedia(attachments,fields.featuredMediaId))throw new HttpError(400,'Select a public image or video attached to this product as featured media.');}const changed=await db.collection<HubRecord>('hub_records').updateOne({id,status:record.status,updatedAt:record.updatedAt,unitsCommitted:record.unitsCommitted??{$exists:false},...(k.id==='festival-event'?{ticketVersion:record.ticketVersion??{$exists:false}}:{})},{$set:{title,description,titleYo:cleanText(body.titleYo,180),descriptionYo:cleanText(body.descriptionYo,6000),fields,attachments,status:'pending',updatedAt:now},$push:{history:{status:'pending',at:now,note:'Updated for review'}}},{session});if(!changed.modifiedCount)throw new HttpError(409,'Record changed; refresh and try again.');alerts=await queueApprovalAlerts(db,a,{target:{type:'record',id},label:k.label,roles:approvalRolesForKind(k),revision:now,excludeIds:k.id==='expense'&&record.ownerId?[record.ownerId]:[]},session);});}finally{await session.endSession();}
    await dispatchApprovalAlerts(alerts);
    await audit(a,'RECORD_UPDATED','ADMIN',id);return {id,status:'pending'};
  }
  if(!canModerate(k,a))throw new HttpError(403,'Review requires an authorised moderator.');
  const status=cleanText(body.status,30),note=cleanText(body.note,1000),assignment=cleanText(body.assignment,120);
  const closeEvent=body.operation==='close-event';
  if(closeEvent&&(!['festival-event','community-event','townhall'].includes(k.id)||record.fields.eventRef||status!=='archived'))throw new HttpError(400,'Select a main event to close.');
  const reschedule=k.id==='audience'&&body.operation==='reschedule'&&record.status==='approved';
  if(!reschedule&&!transitions[record.status]?.includes(status))throw new HttpError(400,'Invalid status transition.');
  if(reschedule&&status!=='approved')throw new HttpError(400,'Invalid reschedule status.');
  if((status==='rejected'||status==='resolved')&&!note)throw new HttpError(400,'Add a reason or resolution note.');
  // Store owners who already have vendor-review permissions may approve their own store.
  // Expense approvals still require an independent authorised reviewer.
  if(k.id==='expense'&&status==='approved'&&record.ownerId===a.id)throw new HttpError(403,'A separate authorised reviewer is required.');
  let appointmentAt:string|undefined;
  if(k.id==='audience'&&status==='approved'){
   const time=new Date(body.appointmentAt);
   if(!Number.isFinite(+time)||+time<Date.now()||time.getUTCMinutes()%30!==0||time.getUTCSeconds()!==0)throw new HttpError(400,'Choose a future appointment at a 30-minute interval.');
   appointmentAt=time.toISOString();
  }
  const now=new Date().toISOString(),session=await mongoose.startSession();let alerts:string[]=[];
  try{await session.withTransaction(async()=>{
   if(k.id==='expense'&&status==='approved'){
    const project=await db.collection('hub_records').findOne({id:record.fields.projectRef,kind:'project',status:{$in:['approved','in_progress','resolved']}},{session});if(!project)throw new HttpError(409,'Project is no longer available.');
    // Serialize expense checks using the associated project document.
    await db.collection('hub_records').updateOne({id:project.id},{$inc:{financeVersion:1}},{session});
    const sums=await db.collection('hub_records').aggregate([{$match:{kind:'expense',status:'approved','fields.projectRef':project.id,id:{$ne:id}}},{$group:{_id:null,total:{$sum:'$fields.amount'}}}],{session}).next();
    if(Number(sums?.total||0)+Number(record.fields.amount)>Number(project.fields.budget))throw new HttpError(409,'Approved expenses would exceed the project budget.');
   }
   if(k.id==='audience'){
    if(appointmentAt){try{await db.collection('hub_appointments').updateOne({recordId:id},{$set:{slot:appointmentAt,recordId:id,state:'scheduled'}},{upsert:true,session});}catch(e:any){if(e.code===11000)throw new HttpError(409,'That appointment slot is already reserved.');throw e;}}
    else if(['rejected','archived','resolved'].includes(status))await db.collection('hub_appointments').deleteOne({recordId:id},{session});
   }
   const updated=await db.collection<HubRecord>('hub_records').updateOne({id,status:record.status,updatedAt:record.updatedAt},{$set:{status,reviewNote:note,assignment,updatedAt:now,...(appointmentAt?{appointmentAt}:{})},$push:{history:{status,at:now,note}}},{session});
   if(!updated.modifiedCount)throw new HttpError(409,'Record changed. Refresh and try again.');
   if(closeEvent){const {queueEventClosure}=await import('./event-closure');await queueEventClosure(db,record,a.id,session);}
   if(status==='pending')alerts=await queueApprovalAlerts(db,a,{target:{type:'record',id},label:k.label,roles:approvalRolesForKind(k),revision:now,excludeIds:k.id==='expense'&&record.ownerId?[record.ownerId]:[]},session);
  });}finally{await session.endSession();}
  await dispatchApprovalAlerts(alerts);
  if(k.id==='vendor'&&status==='approved')await User.updateOne({_id:record.ownerId,role:{$in:['USER','MEMBER']}},{$set:{role:'VENDOR'}});
  await audit(a,'RECORD_'+status.toUpperCase(),'ADMIN',id,{kind:k.id,assignment,...(k.id==='vendor'&&status==='approved'&&record.ownerId===a.id?{selfApproved:true}:{})});
  const owner=await User.findById(record.ownerId).lean();
  if(owner&&(owner.email||owner.phone)){
   const message=requestStatusNotification(record,status,{site:process.env.APP_BASE_URL||process.env.NEXT_PUBLIC_SITE_URL,appointmentAt,rescheduled:reschedule});
   await trackedNotification({email:owner.email,phone:owner.phone},message.subject,owner.email?message.body:`Your request ${record.title} is now ${status}.${appointmentAt?' Appointment: '+appointmentAt+'.':''} Reference: ${id}. Sign in to view details.`,a.id,id);
  }
  return {id,status};
}
export async function createAction(request:Request,body:any){
  const a=(await actorFor(request))!,db=await database(),id=cleanText(body.recordId,64),action=cleanText(body.action,20) as ActionType;
  const r=await db.collection<HubRecord>('hub_records').findOne({id,status:'approved'});
  if(!r)throw new HttpError(404,'Listing not available.');
  const k=getKind(r.kind)!;if(!k||!recordVisible(r,a,k)||!k.actions?.includes(action))throw new HttpError(403,'Action is not available.');
  if(action==='rsvp'&&['community-event','townhall'].includes(r.kind)){
   const today=new Date(Date.now()+3600000).toISOString().slice(0,10);
   const end=String(r.fields.eventEndDate||r.fields.date||'');
   if(!publishedHubRecord(r,a,k)||end&&end<today||r.fields.endDate&&String(r.fields.endDate)<today)throw new HttpError(400,'Registration is closed or the event is not published.');
   if(typeof r.fields.capacity==='number'&&Number(r.actionSlots||0)>=r.fields.capacity)throw new HttpError(409,'No event places remaining.');
  }
  if(r.fields.endDate&&Date.parse(String(r.fields.endDate)+'T23:59:59Z')<Date.now())throw new HttpError(400,'The closing date has passed.');
  await rateLimit('action:'+a.id,60,60);
  const message=cleanText(body.message,3000),selection=cleanText(body.selection,500);
  if(action==='vote'&&!String(r.fields.options).split('\n').includes(selection))throw new HttpError(400,'Select a valid poll option.');
  if(['apply','enquire','comment'].includes(action)&&!message)throw new HttpError(400,'Please enter your message.');
  const key=action==='comment'||action==='enquire'?randomUUID():a.id+':'+id+':'+action;
  const entry={id:randomUUID(),dedupeKey:key,recordId:id,recordTitle:r.title,kind:r.kind,actorId:a.id,action,message,selection,status:action==='vote'?'approved':'pending',createdAt:new Date().toISOString()};
  let alerts:string[]=[];const session=await mongoose.startSession();
  try{await session.withTransaction(async()=>{await db.collection('hub_actions').insertOne(entry,{session});
    if(entry.status==='pending')alerts=await queueApprovalAlerts(db,a,{target:{type:'action',id:entry.id,recordId:id},label:k.label+' — '+action,roles:approvalRolesForKind(k),revision:entry.createdAt},session);
  });}catch(e:any){if(e?.code===11000)throw new HttpError(409,'You have already registered this action.');throw e;}finally{await session.endSession();}
  await dispatchApprovalAlerts(alerts);
  await audit(a,'ACTION_'+action.toUpperCase(),'ADMIN',id);
  return {id:entry.id,status:entry.status};
}
export async function getActions(request:Request){
  const a=(await actorFor(request))!,db=await database(),params=new URL(request.url).searchParams,scope=params.get('scope');
  const ids=scope==='review'?(await db.collection<HubRecord>('hub_records').find({ownerId:a.id},{projection:{id:1}}).toArray()).map(r=>r.id):[];
  const query=scope==='review'?{$or:[{kind:{$in:kinds.filter(k=>canModerate(k,a)).map(k=>k.id)}},{recordId:{$in:ids},action:{$nin:['vote','comment'] as ActionType[]}}]}:{actorId:a.id};
  return await db.collection<HubAction>('hub_actions').find({...query,...(params.get('action')?{id:cleanText(params.get('action'),64)}:{}),...(params.get('record')?{recordId:cleanText(params.get('record'),64)}:{}),...(params.get('kinds')?{kind:{$in:params.get('kinds')!.split(',').filter(id=>!!getKind(id))}}:{})},{projection:{_id:0,dedupeKey:0}}).sort({createdAt:-1}).limit(200).toArray();
}
export async function reviewAction(request:Request,body:any){
 const a=(await actorFor(request))!,db=await database(),id=cleanText(body.id,64),note=cleanText(body.note,1000),status=cleanText(body.status,20);
 const x=await db.collection<HubAction>('hub_actions').findOne({id});
 if(!x||x.action==='vote')throw new HttpError(403,'Action review not permitted.');
 const record=await db.collection<HubRecord>('hub_records').findOne({id:x.recordId});if(!record)throw new HttpError(404,'Record not found.');
 const withdraw=body.operation==='withdraw'&&x.actorId===a.id;
 if(!withdraw&&!canModerate(getKind(x.kind)!,a)&&!(record.ownerId===a.id&&x.action!=='comment'))throw new HttpError(403,'Action review not permitted.');
 const newStatus=withdraw?'withdrawn':status;
 if(x.status===newStatus)return {id,status:newStatus};
 if(withdraw&&!['pending','approved','in_progress'].includes(x.status)||!withdraw&&!transitions[x.status]?.includes(status))throw new HttpError(400,'Invalid action transition.');
 const session=await mongoose.startSession(),revision=new Date().toISOString();let alerts:string[]=[];
 try{await session.withTransaction(async()=>{
  const changed=await db.collection<HubAction>('hub_actions').updateOne({id,status:x.status},{$set:{status:newStatus,reviewNote:note}},{session});if(!changed.modifiedCount)throw new HttpError(409,'Action changed. Refresh.');
  if(x.action==='rsvp'&&newStatus==='approved'&&['community-event','townhall'].includes(record.kind)&&record.status!=='approved')throw new HttpError(409,'This event is no longer open for registration.');
  const cap=Number(record.fields.capacity),active=['approved','in_progress','resolved'];
  if(['rsvp','volunteer'].includes(x.action)&&Number.isInteger(cap)){
   if(!active.includes(x.status)&&active.includes(newStatus)){
    const reserved=await db.collection<HubRecord>('hub_records').updateOne({id:record.id,$expr:{$lt:[{$ifNull:['$actionSlots',0]},cap]}},{$inc:{actionSlots:1}},{session});if(!reserved.matchedCount)throw new HttpError(409,'No event places remaining.');
   }else if(active.includes(x.status)&&!active.includes(newStatus))await db.collection('hub_records').updateOne({id:record.id},[{$set:{actionSlots:{$max:[0,{$subtract:[{$ifNull:['$actionSlots',0]},1]}]}}}],{session});
  }
  if(x.action==='comment'){if(newStatus==='approved')await db.collection<HubRecord>('hub_records').updateOne({id:record.id},{$push:{comments:{$each:[{id:x.id,message:x.message,createdAt:x.createdAt}],$slice:-50}}},{session});
    else if(['rejected','withdrawn','archived'].includes(newStatus))await db.collection<HubRecord>('hub_records').updateOne({id:record.id},{$pull:{comments:{id:x.id}}},{session});
  }
  if(newStatus==='pending')alerts=await queueApprovalAlerts(db,a,{target:{type:'action',id,recordId:record.id},label:getKind(x.kind)!.label+' — '+x.action,roles:approvalRolesForKind(getKind(x.kind)!),revision},session);
 });}finally{await session.endSession();}
 await dispatchApprovalAlerts(alerts);
 await audit(a,withdraw?'ACTION_WITHDRAWN':'ACTION_REVIEWED','ADMIN',id,{status:newStatus});
 if(!withdraw&&x.actorId){
  const owner=await User.findById(x.actorId).lean();
  if(owner&&(owner.email||owner.phone)){
   const message=actionStatusNotification(record,x,newStatus,process.env.APP_BASE_URL||process.env.NEXT_PUBLIC_SITE_URL);
   await trackedNotification({email:owner.email,phone:owner.phone},message.subject,owner.email?message.body:`Your ${x.action} for ${record.title} is now ${newStatus}. Sign in to view details.`,a.id,id);
  }
 }
 return {id,status:newStatus};
}
