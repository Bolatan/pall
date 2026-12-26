import { randomUUID } from 'node:crypto';
import { database,HttpError,cleanText } from './db';
import { actorFor,staffRoles,audit,rateLimit } from './auth';
import { getKind,getModule,kinds,statuses,type Kind,type HubRecord,type HubAction,type ActionType } from '@/lib/hub/catalog';
import type { UserPublic } from '@/lib/auth/types';
import { User } from '@/lib/models';
import { trackedNotification } from './notifications';

export const canModerate=(kind:Kind,a:UserPublic|null)=>!!a&&(a.role==='SUPER_ADMIN'||(kind.moderators?kind.moderators.includes(a.role):['PALACE_ADMIN','UNION_OFFICER','CONTENT_EDITOR'].includes(a.role)));
const safeUrl=(v:string)=>{try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}};
const validNumber=(x:unknown)=>typeof x==='number'||(typeof x==='string'&&x.trim()!==''&&!isNaN(Number(x)));
export function validatedFields(kind:Kind,raw:unknown) {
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
    if(f.type==='select'&&!f.options?.includes(s))throw new HttpError(400,'Invalid '+f.label);
    if(f.type==='url'&&!safeUrl(s))throw new HttpError(400,'Only HTTPS links are allowed.');
    if(f.type==='date'&&(!/^\d{4}-\d{2}-\d{2}$/.test(s)||isNaN(Date.parse(s))))throw new HttpError(400,'Invalid date.');
    if(f.key==='options'){const choices=s.split('\n').map(x=>x.trim()).filter(Boolean);if(choices.length<2||choices.length>8||new Set(choices).size!==choices.length)throw new HttpError(400,'Polls need 2–8 distinct options.');fields[f.key]=choices.join('\n');}
    else fields[f.key]=s;
  }
  if(kind.restricted&&fields.visibility!=='public'&&(fields.image||fields.media))throw new HttpError(400,'Do not submit public media URLs for non-public heritage records.');
  return fields;
}
function visible(r:HubRecord,a:UserPublic|null,kind:Kind){
  if(a&&(r.ownerId===a.id||canModerate(kind,a)))return true;
  if(kind.private||!['approved','in_progress','resolved'].includes(r.status))return false;
  if(kind.restricted&&r.fields.visibility==='restricted')return false;
  if(kind.restricted&&r.fields.visibility==='members')return a?.membershipStatus==='APPROVED';
  return true;
}
export function publicRecord(r:HubRecord,a:UserPublic|null,kind:Kind):HubRecord{
  const privileged=!!a&&(r.ownerId===a.id||canModerate(kind,a));const fields={...r.fields};
  if(!privileged)for(const f of kind.fields)if(f.private)delete fields[f.key];
  const out:HubRecord={id:r.id,kind:r.kind,title:r.title,titleYo:r.titleYo,description:r.description,descriptionYo:r.descriptionYo,fields,status:r.status,createdAt:r.createdAt,updatedAt:r.updatedAt,counts:r.counts,paidTotal:r.paidTotal,available:r.available,comments:r.comments,featuredUntil:r.featuredUntil};
  if(privileged){out.ownerId=r.ownerId;out.assignment=r.assignment;out.reviewNote=r.reviewNote;out.history=r.history;}
  return out;
}
export async function getRecords(request:Request){
  const url=new URL(request.url),module=url.searchParams.get('module')||'',mode=url.searchParams.get('scope')||'public',kindId=url.searchParams.get('kind')||'',q=cleanText(url.searchParams.get('q'),120).toLowerCase();
  const a=await actorFor(request,false);const db=await database();
  let valid=kinds.filter(k=>(!module||k.module===module)&&(!kindId||k.id===kindId));
  if(mode==='mine'&&!a)throw new HttpError(401,'Please sign in.');
  if(mode==='review'){if(!a)throw new HttpError(401,'Please sign in.');valid=valid.filter(k=>canModerate(k,a));}
  const filter:any={kind:{$in:valid.map(k=>k.id)}};
  if(mode==='mine')filter.ownerId=a!.id;
  else if(mode==='public')filter.status={$in:['approved','in_progress','resolved']};
  else if(mode!=='review')throw new HttpError(400,'Invalid scope.');
  if(mode==='public')filter.kind={$in:valid.filter(k=>!k.private).map(k=>k.id)};
  const result=await db.collection<HubRecord>('hub_records').find(filter).sort({createdAt:-1}).limit(300).toArray();
  const list=result.filter(r=>{const k=getKind(r.kind);return k&&visible(r,a,k);}).map(r=>publicRecord(r,a,getKind(r.kind)!)).filter(r=>!q||(r.title+' '+r.description+' '+JSON.stringify(r.fields)).toLowerCase().includes(q));
  // Totals derive from verified settled payments only, not from visitor submitted data.
  const refs=list.map(r=>r.id);
  if(refs.length){
    const sums=await db.collection('hub_payments').aggregate([{$match:{recordId:{$in:refs},state:'paid',currency:'NGN'}},{$group:{_id:'$recordId',total:{$sum:'$amountMinor'},units:{$sum:'$quantity'}}}]).toArray();
    const actions=await db.collection('hub_actions').aggregate([{$match:{recordId:{$in:refs},status:{$ne:'rejected'}}},{$group:{_id:{ref:'$recordId',action:'$action',selection:'$selection'},n:{$sum:1}}}]).toArray();
    for(const r of list){const p=sums.find(s=>s._id===r.id);r.paidTotal=(p?.total||0)/100;
      const cap=Number(r.fields.stock??r.fields.capacity);if(Number.isFinite(cap))r.available=Math.max(0,cap-Number(result.find(x=>x.id===r.id)?.unitsCommitted||0));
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
  if(kind.id==='product'&&a.role!=='VENDOR'&&!canModerate(kind,a))throw new HttpError(403,'Only approved vendors can submit product listings.');
  const title=cleanText(body.title,180),description=cleanText(body.description,6000);
  if(!title||!description)throw new HttpError(400,'Title and description are required.');
  const fields=validatedFields(kind,body.fields||{}),db=await database();
  if(kind.id==='expense'){const project=await db.collection('hub_records').findOne({id:fields.projectRef,kind:'project',status:{$in:['approved','in_progress','resolved']}});if(!project)throw new HttpError(400,'Use a valid project reference.');}
  if(kind.id==='review'){
    const paid=await db.collection('hub_payments').findOne({reference:fields.orderRef,actorId:a.id,state:'paid'});if(!paid)throw new HttpError(403,'A verified purchase is required to submit a review.');
    if(await db.collection('hub_records').findOne({kind:'review',ownerId:a.id,'fields.orderRef':fields.orderRef}))throw new HttpError(409,'You already reviewed this purchase.');
  }
  const now=new Date().toISOString(),record:HubRecord={id:randomUUID(),kind:kind.id,title,titleYo:cleanText(body.titleYo,180),description,descriptionYo:cleanText(body.descriptionYo,6000),fields,status:'pending',ownerId:a.id,createdAt:now,updatedAt:now,history:[{status:'pending',at:now}]};
  await db.collection<HubRecord>('hub_records').insertOne(record);
  await audit(a,'RECORD_SUBMITTED','ADMIN',record.id,{kind:kind.id});
  if(kind.id==='audience'&&process.env.PALACE_REQUEST_EMAIL)await trackedNotification({email:process.env.PALACE_REQUEST_EMAIL},'New independent community audience request','Reference: '+record.id+'\nA request is awaiting review in the hub.',a.id,record.id);
  return publicRecord(record,a,kind);
}
const transitions:Record<string,string[]>={pending:['approved','rejected'],approved:['in_progress','archived','rejected'],in_progress:['resolved','archived','approved'],resolved:['archived'],rejected:['pending'],archived:[]};
export async function updateRecord(request:Request,body:any){
  const a=(await actorFor(request))!,db=await database(),id=cleanText(body.id,64);
  const record=await db.collection<HubRecord>('hub_records').findOne({id});
  if(!record)throw new HttpError(404,'Record not found.');
  const k=getKind(record.kind)!;
  if(body.operation==='edit'){
    if(!canModerate(k,a)&&!(record.ownerId===a.id&&['pending','rejected'].includes(record.status)))throw new HttpError(403,'You cannot edit this record.');
    const title=cleanText(body.title,180),description=cleanText(body.description,6000);
    if(!title||!description)throw new HttpError(400,'Title and description are required.');
    const fields=validatedFields(k,body.fields||{});
    // No changing a price or capacity after a checkout was created.
    if(k.payment&&await db.collection('hub_payments').findOne({recordId:id,state:{$in:['pending','paid']}})&&JSON.stringify(fields)!==JSON.stringify(record.fields))throw new HttpError(409,'A payment exists. Publish a new listing to change financial terms.');
    await db.collection<HubRecord>('hub_records').updateOne({id,status:record.status},{$set:{title,description,titleYo:cleanText(body.titleYo,180),descriptionYo:cleanText(body.descriptionYo,6000),fields,status:'pending',updatedAt:new Date().toISOString()},$push:{history:{status:'pending',at:new Date().toISOString(),note:'Updated for review'}}});
    await audit(a,'RECORD_UPDATED','ADMIN',id);return {id,status:'pending'};
  }
  if(!canModerate(k,a))throw new HttpError(403,'Review requires an authorised moderator.');
  const status=cleanText(body.status,30),note=cleanText(body.note,1000),assignment=cleanText(body.assignment,120);
  if(!transitions[record.status]?.includes(status))throw new HttpError(400,'Invalid status transition.');
  if((status==='rejected'||status==='resolved')&&!note)throw new HttpError(400,'Add a reason or resolution note.');
  if((k.id==='expense'||k.id==='vendor')&&status==='approved'&&record.ownerId===a.id)throw new HttpError(403,'A separate authorised reviewer is required.');
  const now=new Date().toISOString();
  const res=await db.collection<HubRecord>('hub_records').updateOne({id,status:record.status},{$set:{status,reviewNote:note,assignment,updatedAt:now},$push:{history:{status,at:now,note}}});
  if(!res.modifiedCount)throw new HttpError(409,'Record changed. Refresh and try again.');
  if(k.id==='vendor'&&status==='approved')await User.updateOne({_id:record.ownerId,role:{$in:['USER','MEMBER']}},{$set:{role:'VENDOR'}});
  await audit(a,'RECORD_'+status.toUpperCase(),'ADMIN',id,{kind:k.id,assignment});
  const owner=await User.findById(record.ownerId).lean();if(owner&&(owner.email||owner.phone))await trackedNotification({email:owner.email,phone:owner.phone},'Ile-Ife community request update',`Your request ${record.title} is now ${status}. Reference: ${id}. Sign in to view details.`,a.id,id);
  return {id,status};
}
export async function createAction(request:Request,body:any){
  const a=(await actorFor(request))!,db=await database(),id=cleanText(body.recordId,64),action=cleanText(body.action,20) as ActionType;
  const r=await db.collection<HubRecord>('hub_records').findOne({id,status:'approved'});
  if(!r)throw new HttpError(404,'Listing not available.');
  const k=getKind(r.kind)!;if(!visible(r,a,k)||!k.actions?.includes(action))throw new HttpError(403,'Action is not available.');
  if(r.fields.endDate&&Date.parse(String(r.fields.endDate)+'T23:59:59Z')<Date.now())throw new HttpError(400,'The closing date has passed.');
  await rateLimit('action:'+a.id,60,60);
  const message=cleanText(body.message,3000),selection=cleanText(body.selection,500);
  if(action==='vote'&&!String(r.fields.options).split('\n').includes(selection))throw new HttpError(400,'Select a valid poll option.');
  if(['apply','enquire','comment'].includes(action)&&!message)throw new HttpError(400,'Please enter your message.');
  const key=action==='comment'||action==='enquire'?randomUUID():a.id+':'+id+':'+action;
  const entry={id:randomUUID(),dedupeKey:key,recordId:id,recordTitle:r.title,kind:r.kind,actorId:a.id,action,message,selection,status:action==='vote'?'approved':'pending',createdAt:new Date().toISOString()};
  try{await db.collection('hub_actions').insertOne(entry);}catch(e:any){if(e?.code===11000)throw new HttpError(409,'You have already registered this action.');throw e;}
  await audit(a,'ACTION_'+action.toUpperCase(),'ADMIN',id);
  return {id:entry.id,status:entry.status};
}
export async function getActions(request:Request){
  const a=(await actorFor(request))!,db=await database(),scope=new URL(request.url).searchParams.get('scope');
  const query=scope==='review'?{kind:{$in:kinds.filter(k=>canModerate(k,a)).map(k=>k.id)}}:{actorId:a.id};
  return await db.collection<HubAction>('hub_actions').find(query,{projection:{_id:0,dedupeKey:0}}).sort({createdAt:-1}).limit(200).toArray();
}
export async function reviewAction(request:Request,body:any){
  const a=(await actorFor(request))!,db=await database(),id=cleanText(body.id,64),note=cleanText(body.note,1000),status=cleanText(body.status,20);
  if(!['approved','rejected','in_progress','resolved'].includes(status))throw new HttpError(400,'Invalid status.');
  const x=await db.collection<HubAction>('hub_actions').findOne({id});
  if(!x||!canModerate(getKind(x.kind)!,a)||x.action==='vote')throw new HttpError(403,'Action review not permitted.');
  if(x.status===status) return {id,status};
  if(!transitions[x.status]?.includes(status))throw new HttpError(400,'Invalid action transition.');
  const change=await db.collection('hub_actions').updateOne({id,status:x.status},{$set:{status,reviewNote:note}});
  if(!change.modifiedCount)throw new HttpError(409,'Action changed. Refresh and try again.');
  if(x.action==='comment'&&status==='approved'){
    await db.collection<HubRecord>('hub_records').updateOne({id:x.recordId},{$push:{comments:{$each:[{message:x.message,createdAt:x.createdAt}],$slice:-50}} as any});
  }
  await audit(a,'ACTION_REVIEWED','ADMIN',id,{status});return {id,status};
}
