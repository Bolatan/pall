import {createHash} from 'node:crypto';
import type {ClientSession} from 'mongoose';
import {User} from '@/lib/models';
import {enabledFilter} from '@/lib/auth/account-state';
import type {UserPublic,UserRole} from '@/lib/auth/types';
import {approvalMessage,approvalReviewHref,approvalReviewerRoles,type ApprovalTarget} from '@/lib/hub/approval-alerts';
import {database,HttpError} from './db';
import {deliverNotification} from './notifications';

type DB=Awaited<ReturnType<typeof database>>;
type ApprovalSpec={target:ApprovalTarget;label:string;roles:readonly string[];revision:string;excludeIds?:string[]};
// The submission and its reviewer outbox entries are saved in the same transaction
// wherever the source workflow is transactional. Every revision is deduplicated per recipient.
export async function queueApprovalAlerts(db:DB,actor:UserPublic,spec:ApprovalSpec,session?:ClientSession){
 const query=User.find({isActive:true,...enabledFilter,role:{$in:approvalReviewerRoles.filter(role=>spec.roles.includes(role))},_id:{$nin:[actor.id,...(spec.excludeIds||[])]}}).select('_id role email');
 if(session)query.session(session);
 const recipients=await query.lean();
 const now=new Date(),ids:string[]=[];
 const operations=recipients.map(user=>{
  const recipientId=String(user._id),key='approval:'+spec.target.type+':'+spec.target.id+':'+spec.revision+':'+recipientId;
  const id=createHash('sha256').update(key).digest('hex');
  const href=approvalReviewHref(spec.target,user.role as UserRole),message=approvalMessage(spec.label,spec.target.id,href,process.env.APP_BASE_URL||process.env.NEXT_PUBLIC_SITE_URL);
  ids.push(id);
  return {updateOne:{filter:{key},update:{$setOnInsert:{id,key,actorId:actor.id,recipientId,ref:spec.target.id,approvalAlert:true,approvalTarget:spec.target,approvalRoles:[...spec.roles],approvalLabel:spec.label,channel:user.email?'email':'in_app',state:user.email?'queued':'in_app',...message,createdAt:now,nextAttemptAt:now,readAt:null}},upsert:true}};
 });
 if(operations.length)await db.collection('hub_notifications').bulkWrite(operations,{...(session?{session}:{})});
 return ids;
}
export async function dispatchApprovalAlerts(ids:string[]){
 // Bound SMTP concurrency; any interrupted delivery remains in the existing durable queue.
 for(let i=0;i<ids.length;i+=8){
  const outcomes=await Promise.allSettled(ids.slice(i,i+8).map(id=>deliverNotification(id)));
  if(outcomes.some(x=>x.status==='rejected'))console.warn('Approval alerts saved; email delivery requires review.');
 }
}
export async function notifyApproval(db:DB,actor:UserPublic,spec:ApprovalSpec){
 try{await dispatchApprovalAlerts(await queueApprovalAlerts(db,actor,spec));}
 catch{console.warn('Unable to enqueue approval alert; inspect notification service.');}
}
const filterFor=(actor:UserPublic)=>({recipientId:actor.id,approvalAlert:true,approvalRoles:actor.role});
export async function approvalInbox(actor:UserPublic){
 const db=await database(),col=db.collection('hub_notifications'),filter=filterFor(actor);
 const [rows,unread]=await Promise.all([col.find(filter,{projection:{id:1,subject:1,approvalTarget:1,createdAt:1,readAt:1,state:1,channel:1}}).sort({createdAt:-1}).limit(60).toArray(),col.countDocuments({...filter,readAt:null})]);
 return {unread,items:rows.map(x=>({id:x.id,subject:x.subject,createdAt:x.createdAt,readAt:x.readAt||null,state:x.state,channel:x.channel,href:approvalReviewHref(x.approvalTarget,actor.role)}))};
}
export async function readApprovalAlerts(actor:UserPublic,body:any){
 const filter=filterFor(actor);
 if(body?.all!==true&&(typeof body?.id!=='string'||!/^[a-f0-9]{64}$/.test(body.id)))throw new HttpError(400,'Select a notification.');
 const db=await database();await db.collection('hub_notifications').updateMany({...filter,readAt:null,...(body.all===true?{}:{id:body.id})},{$set:{readAt:new Date()}});
 return approvalInbox(actor);
}
