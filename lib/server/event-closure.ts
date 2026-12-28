import {randomUUID} from 'node:crypto';
import mongoose from 'mongoose';
import {validEmail} from './db';
import type {HubRecord} from '@/lib/hub/catalog';

// Queue only transactional notices to members affected by an explicit event closure.
// No tickets, payments, RSVP records or refund balances are changed here.
export async function queueEventClosure(db:Awaited<ReturnType<typeof import('./db').database>>,event:HubRecord,officerId:string,session:any){
 const recipients=new Map<string,string>();
 if(event.kind==='festival-event'){
  const tiers=await db.collection('hub_records').find({kind:event.kind,'fields.eventRef':event.id},{session,projection:{id:1}}).toArray();
  const purchases=await db.collection('hub_payments').find({kind:event.kind,recordId:{$in:[event.id,...tiers.map(t=>t.id)]},state:{$in:['pending','paid']}},{session,projection:{actorId:1,email:1}}).toArray();
  for(const p of purchases)if(p.actorId&&validEmail(p.email))recipients.set(String(p.actorId),p.email);
 }else{
  const actions=await db.collection('hub_actions').find({recordId:event.id,action:'rsvp',status:{$in:['pending','approved','in_progress','resolved']}},{session,projection:{actorId:1}}).toArray();
  const ids=Array.from(new Set(actions.map(a=>String(a.actorId)))).filter(id=>mongoose.Types.ObjectId.isValid(id)).map(id=>new mongoose.Types.ObjectId(id));
  if(ids.length){
   const accounts=await db.collection('users').find({_id:{$in:ids}},{session,projection:{email:1}}).toArray();
   for(const u of accounts)if(validEmail(u.email))recipients.set(String(u._id),u.email);
  }
 }
 const title=event.title.replace(/[\r\n]+/g,' '),site=(process.env.APP_BASE_URL||process.env.NEXT_PUBLIC_SITE_URL||'').replace(/\/$/,'');
 const body='The organiser has closed this event to new bookings and admission.\n\nEvent: '+title+'\nReference: '+event.id+'\n\n'+(event.kind==='festival-event'?'Keep your payment reference. Any eligible refund will be handled by an authorised officer; this notice does not confirm a refund.\n\n'+site+'/hub/ticketing?tab=my': 'Sign in to review your registration.\n\n'+site+'/hub/my');
 const jobs=Array.from(recipients).map(([recipientId,to])=>{const key='event-closed:'+event.id+':'+recipientId;return {updateOne:{filter:{key},update:{$setOnInsert:{id:randomUUID(),key,actorId:officerId,recipientId,ref:event.id,channel:'email',to,subject:'Event closed: '+title,body,state:'queued',createdAt:new Date(),nextAttemptAt:new Date()}},upsert:true}};});
 for(let i=0;i<jobs.length;i+=500)await db.collection('hub_notifications').bulkWrite(jobs.slice(i,i+500),{session});
}
