import {randomBytes,randomUUID} from 'node:crypto';
import mongoose from 'mongoose';
import {database,cleanText,HttpError} from './db';
import {actorFor,rateLimit} from './auth';
import type {HubRecord} from '@/lib/hub/catalog';
import type {Payment} from './payments';
import {attachmentUrl} from '@/lib/hub/media';
import {ticketCategory,ticketStaffRoles,isTicketSaleOpen,type EventTicket,type TicketEventSnapshot} from '@/lib/hub/ticketing';

const isStaff=(role:string)=>ticketStaffRoles.some(r=>r===role);
export async function validateEventTier(fields:HubRecord['fields'],current?:HubRecord){
  const category=ticketCategory(fields.ticketCategory),parentId=cleanText(fields.eventRef,64);
  fields.ticketCategory=category;
  if(category!=='Regular'&&!parentId)throw new HttpError(400,'VIP and VVIP categories must reference a Regular event.');
  if(parentId&&category==='Regular')throw new HttpError(400,'Only VIP and VVIP are additional categories.');
  if(current&&(current.fields.eventRef||'')!==parentId)throw new HttpError(409,'An existing ticket category cannot change its parent event.');
  if(current&&ticketCategory(current.fields.ticketCategory)!==category)throw new HttpError(409,'An existing ticket category cannot change its type.');
  if(!parentId){delete fields.eventRef;return;}
  const db=await database();
  const parent=await db.collection<HubRecord>('hub_records').findOne({id:parentId,kind:'festival-event',status:{$in:['pending','approved','in_progress']},'fields.eventRef':{$exists:false}});
  if(!parent)throw new HttpError(400,'Select an existing Regular event.');
  if(await db.collection('hub_records').findOne({kind:'festival-event','fields.eventRef':parentId,'fields.ticketCategory':category,id:{$ne:current?.id||''}}))throw new HttpError(409,'This event already has that ticket category. Edit its existing record.');
  fields.eventRef=parentId;
  for(const key of ['date','location'] as const){if(parent.fields[key])fields[key]=parent.fields[key];else delete fields[key];}
}

export async function snapshotEvent(record:HubRecord,session:any,requireOpen=true):Promise<TicketEventSnapshot>{
  const db=await database(),parentId=String(record.fields.eventRef||record.id);
  const event=parentId===record.id?record:await db.collection<HubRecord>('hub_records').findOne({id:parentId,kind:'festival-event','fields.eventRef':{$exists:false}},{session});
  if(!event)throw new HttpError(409,'The main event is no longer available.');
  if(requireOpen){
    const {publishedHubRecord}=await import('./hub'),{getKind}=await import('@/lib/hub/catalog');
    if(!publishedHubRecord(event,null,getKind('festival-event')!)||!publishedHubRecord(record,null,getKind('festival-event')!)||!isTicketSaleOpen(event.fields)||!isTicketSaleOpen(record.fields.eventRef?{endDate:record.fields.endDate}:record.fields))throw new HttpError(409,'Ticket sales are closed for this event.');
    // Serialize checkout with event changes and independently reserve the chosen category below.
    if(event.id!==record.id){
      const lock=await db.collection('hub_records').updateOne({id:event.id,status:'approved',updatedAt:event.updatedAt},{$inc:{ticketVersion:1}},{session});
      if(!lock.matchedCount)throw new HttpError(409,'Event changed; please refresh.');
    }
  }
  return {eventId:event.id,title:event.title,category:ticketCategory(record.fields.ticketCategory),date:String(event.fields.date||''),venue:String(event.fields.location||'')};
}

export function eligibleTicketPayment(p:Payment){
  return p.kind==='festival-event'&&p.state==='paid'&&!p.reservationReleased&&!p.refundedMinor&&!p.refundReservedMinor&&!['needs_review','refunded'].includes(p.fulfilment||'')&&Number.isInteger(p.quantity)&&p.quantity>=1&&p.quantity<=10;
}

// Called inside the payment's MongoDB transaction; the unique order+sequence
// index and marker make retries and concurrent issuance idempotent.
export async function issueEventTickets(p:Payment,session:any){
  if(!eligibleTicketPayment(p)||p.ticketIssued)return;
  const db=await database(),payments=db.collection<Payment>('hub_payments');
  let event=p.ticketEvent;
  if(!event){
    const listing=await db.collection<HubRecord>('hub_records').findOne({id:p.recordId,kind:'festival-event'},{session});
    if(!listing)return;
    event=await snapshotEvent(listing,session,false);
  }
  const mark=await payments.updateOne({reference:p.reference,state:'paid',ticketIssued:{$ne:true}},{$set:{ticketIssued:true,ticketEvent:event}},{session});
  if(!mark.modifiedCount)return;
  const issuedAt=new Date().toISOString(),buyerName=p.ticketBuyerName||'Ticket purchaser';
  const tickets:EventTicket[]=Array.from({length:p.quantity},(_,i)=>({...event!,id:randomUUID(),code:'IFE-TK-'+randomBytes(12).toString('hex'),paymentRef:p.reference,listingId:p.recordId,buyerId:p.actorId,buyerName,sequence:i+1,issuedAt,state:'valid'}));
  await db.collection<EventTicket>('hub_event_tickets').insertMany(tickets,{session});
  // Durable notification in the same transaction; existing maintenance processes the queue.
  const url=(process.env.APP_BASE_URL||process.env.NEXT_PUBLIC_SITE_URL||'').replace(/\/$/,'')+'/hub/ticketing?tab=my&reference='+encodeURIComponent(p.reference);
  const id=randomUUID(),key='tickets:'+p.reference;
  await db.collection('hub_notifications').updateOne({key},{$setOnInsert:{id,key,actorId:p.actorId,recipientId:p.actorId,ref:p.reference,channel:'email',to:p.email,subject:'Your Ile-Ife event tickets',body:`Your event tickets are ready. Sign in to view or download individual PDF tickets.\n\nEvent: ${event.title.replace(/[\r\n]+/g,' ')}\nTicket category: ${event.category}\nQuantity: ${p.quantity}\nReference: ${p.reference}\n\n${url}\n\nKeep ticket QR codes private. Each is valid for one admission.`,state:'queued',createdAt:new Date(),nextAttemptAt:new Date()}},{upsert:true,session});
}

export async function ensureLegacyTickets(p:Payment){
  if(!eligibleTicketPayment(p)||p.ticketIssued||p.fulfilment==='fulfilled')return;
  const session=await mongoose.startSession();
  try{await session.withTransaction(async()=>{
    const db=await database(),current=await db.collection<Payment>('hub_payments').findOne({reference:p.reference},{session});
    if(current&&current.fulfilment!=='fulfilled'&&eligibleTicketPayment(current)){
      const record=await db.collection<HubRecord>('hub_records').findOne({id:current.recordId,kind:'festival-event',status:{$in:['approved','in_progress']}},{session});
      if(record){const event=await snapshotEvent(record,session,false);const root=await db.collection('hub_records').findOne({id:event.eventId,status:{$in:['approved','in_progress']}},{session});if(root&&(!event.date||event.date>=new Date(Date.now()+3600000).toISOString().slice(0,10)))await issueEventTickets(current,session);}
    }
  });}finally{await session.endSession();}
}

export async function ticketingView(req:Request){
  const q=new URL(req.url).searchParams, view=q.get('view')||'events',db=await database();
  const records=db.collection<HubRecord>('hub_records'),tickets=db.collection<EventTicket>('hub_event_tickets'),payments=db.collection<Payment>('hub_payments');
  if(view==='events'){
    const {publishedHubRecord}=await import('./hub'),{getKind}=await import('@/lib/hub/catalog');
    const rows=(await records.find({kind:'festival-event',status:'approved'}).sort({'fields.date':1,createdAt:-1}).limit(1000).toArray()).filter(r=>publishedHubRecord(r,null,getKind('festival-event')!));
    const groups=rows.filter(r=>!r.fields.eventRef&&isTicketSaleOpen(r.fields)).map(event=>({
      id:event.id,title:event.title,titleYo:event.titleYo,description:event.description,descriptionYo:event.descriptionYo,
      date:event.fields.date,venue:event.fields.location,programme:event.fields.programme,image:event.attachments?.find(a=>!a.private&&a.mime.startsWith('image/'))?attachmentUrl(event.attachments.find(a=>!a.private&&a.mime.startsWith('image/'))!.id):event.fields.image,
      categories:rows.filter(r=>(r.id===event.id||r.fields.eventRef===event.id)&&isTicketSaleOpen(r.fields.eventRef?{endDate:r.fields.endDate}:r.fields)).map(r=>({id:r.id,category:ticketCategory(r.fields.ticketCategory),priceMinor:Math.round(Number(r.fields.price)*100),available:Math.max(0,Number(r.fields.capacity||0)-Number(r.unitsCommitted||0)-Number(r.actionSlots||0))})),
    }));
    return {events:groups};
  }
  const a=(await actorFor(req))!;
  if(view==='my'){
    const requested=cleanText(q.get('reference'),70);
    const rows=await payments.find({actorId:a.id,kind:'festival-event',...(requested?{reference:requested}:{})}).sort({createdAt:-1}).limit(100).toArray();
    for(const p of rows.filter(eligibleTicketPayment))await ensureLegacyTickets(p);
    const refs=rows.map(p=>p.reference);
    const issued=await tickets.find({buyerId:a.id,paymentRef:{$in:refs}},{projection:{_id:0,buyerId:0,checkedInBy:0}}).sort({issuedAt:-1,sequence:1}).toArray();
    const current=await payments.find({reference:{$in:refs},actorId:a.id},{projection:{_id:0,reference:1,recordTitle:1,quantity:1,amountMinor:1,state:1,fulfilment:1,refundedMinor:1,refundReservedMinor:1,checkoutUrl:1,ticketEvent:1}}).sort({createdAt:-1}).toArray();
    return {orders:current,tickets:issued};
  }
  if(view==='registrations'){
    if(!isStaff(a.role))throw new HttpError(403,'Event registration administration requires an authorised officer.');
    const {canModerate}=await import('./hub'),{getKind}=await import('@/lib/hub/catalog');
    const kinds=['community-event','townhall'].filter(id=>canModerate(getKind(id)!,a));
    const events=await records.find({kind:{$in:kinds}},{projection:{_id:0,id:1,title:1,status:1,'fields.date':1,'fields.capacity':1,actionSlots:1}}).sort({'fields.date':-1}).limit(1000).toArray();
    const id=cleanText(q.get('event'),64);if(!id)return {events};
    const event=events.find(e=>e.id===id);if(!event)throw new HttpError(404,'Event not found.');
    const actions=db.collection('hub_actions'),filter={recordId:id,action:'rsvp'},page=Math.max(1,Math.min(100000,Math.floor(Number(q.get('page'))||1))),pageSize=50;
    const [rows,total,counts]=await Promise.all([actions.find(filter,{projection:{_id:0,id:1,actorId:1,status:1,createdAt:1,reviewNote:1}}).sort({createdAt:-1,id:1}).skip((page-1)*pageSize).limit(pageSize).toArray(),actions.countDocuments(filter),actions.aggregate([{$match:filter},{$group:{_id:'$status',n:{$sum:1}}}]).toArray()]);
    const ids=Array.from(new Set(rows.map(r=>String(r.actorId)))).filter(id=>mongoose.Types.ObjectId.isValid(id)).map(id=>new mongoose.Types.ObjectId(id));
    const people=ids.length?await db.collection('users').find({_id:{$in:ids}},{projection:{name:1}}).toArray():[];
    const names=new Map(people.map(p=>[String(p._id),String(p.name||'Registered member')]));
    return {events,event,page,pageSize,total,counts:Object.fromEntries(counts.map(c=>[c._id,c.n])),attendees:rows.map(r=>({id:r.id,name:names.get(String(r.actorId))||'Registered member',status:r.status,createdAt:r.createdAt,reviewNote:r.reviewNote}))};
  }
  if(view!=='admin'||!isStaff(a.role))throw new HttpError(403,'Ticket administration requires an authorised officer.');
  const roots=await records.find({kind:'festival-event','fields.eventRef':{$exists:false}},{projection:{_id:0,id:1,title:1,status:1,'fields.date':1,'fields.location':1}}).sort({createdAt:-1}).limit(1000).toArray();
  const eventId=cleanText(q.get('event'),64);
  if(!eventId)return {events:roots};
  const event=roots.find(r=>r.id===eventId);
  if(!event)throw new HttpError(404,'Event not found.');
  const listings=await records.find({kind:'festival-event',$or:[{id:eventId},{'fields.eventRef':eventId}]}).toArray(),ids=listings.map(r=>r.id);
  const totals=await payments.aggregate([{$match:{recordId:{$in:ids},kind:'festival-event'}},{$group:{_id:{recordId:'$recordId',state:'$state'},orders:{$sum:1},quantity:{$sum:'$quantity'},refunded:{$sum:{$ifNull:['$refundedMinor',0]}},gross:{$sum:'$amountMinor'},commission:{$sum:{$round:[{$divide:[{$multiply:[{$subtract:['$amountMinor',{$ifNull:['$refundedMinor',0]}]},{$ifNull:['$commissionBps',0]}]},10000]},0]}}}}]).toArray();
  const counts=await tickets.aggregate([{$match:{eventId}},{$group:{_id:'$state',n:{$sum:1}}}]).toArray();
  const page=Math.max(1,Math.min(100000,Math.floor(Number(q.get('page'))||1))),pageSize=50;
  const attendees=await tickets.find({eventId},{projection:{_id:0,code:0,buyerId:0,checkedInBy:0}}).sort({issuedAt:-1,id:1}).skip((page-1)*pageSize).limit(pageSize).toArray();
  return {events:roots,event,page,pageSize,totalAttendees:await tickets.countDocuments({eventId}),attendees,counts:Object.fromEntries(counts.map(c=>[c._id,c.n])),categories:listings.map(r=>({id:r.id,category:ticketCategory(r.fields.ticketCategory),status:r.status,capacity:Number(r.fields.capacity||0),available:Math.max(0,Number(r.fields.capacity||0)-Number(r.unitsCommitted||0)),priceMinor:Math.round(Number(r.fields.price)*100),sales:totals.filter(t=>t._id.recordId===r.id).map(t=>({state:t._id.state,orders:t.orders,quantity:t.quantity,gross:t.gross,refunded:t.refunded,commission:t.commission}))}))};
}

export async function getOwnTicket(req:Request,id:string){
  const a=(await actorFor(req))!,db=await database(),ticket=await db.collection<EventTicket>('hub_event_tickets').findOne({id,buyerId:a.id});
  if(!ticket)throw new HttpError(404,'Ticket not found.');
  const payment=await db.collection<Payment>('hub_payments').findOne({reference:ticket.paymentRef});
  if(!payment||!eligibleTicketPayment(payment)||ticket.state==='void')throw new HttpError(409,'This ticket is not available for admission.');
  return ticket;
}

export async function checkIn(req:Request,body:any){
  const a=(await actorFor(req))!;if(!isStaff(a.role))throw new HttpError(403,'Only authorised event officers can check in attendees.');
  await rateLimit('ticket-checkin:'+a.id,180,1);
  const eventId=cleanText(body.eventId,64),code=cleanText(body.code,80);
  if(!eventId||!/^IFE-TK-[a-f0-9]{24}$/.test(code))throw new HttpError(400,'Select the event and enter or scan a valid ticket code.');
  const db=await database(),session=await mongoose.startSession();let response:any;
  try{await session.withTransaction(async()=>{
    const tickets=db.collection<EventTicket>('hub_event_tickets'),ticket=await tickets.findOne({code,eventId},{session});
    if(!ticket)throw new HttpError(404,'Ticket does not match the selected event.');
    if(ticket.state!=='valid')throw new HttpError(409,ticket.state==='checked_in'?'Ticket has already been checked in.':'Ticket has been voided.');
    const event=await db.collection('hub_records').findOne({id:eventId,kind:'festival-event',status:{$in:['approved','in_progress']}},{session});
    if(!event)throw new HttpError(409,'Event admission is closed.');
    const payment=await db.collection<Payment>('hub_payments').findOne({reference:ticket.paymentRef},{session});
    if(!payment||!eligibleTicketPayment(payment))throw new HttpError(409,'Ticket payment is not eligible for admission.');
    // Both check-in and refund write the payment document, so a race cannot admit a refunded ticket.
    const locked=await db.collection<Payment>('hub_payments').updateOne({reference:payment.reference,state:'paid',$and:[{$or:[{refundReservedMinor:0},{refundReservedMinor:{$exists:false}}]},{$or:[{refundedMinor:0},{refundedMinor:{$exists:false}}]}],reservationReleased:{$ne:true}},{$inc:{ticketCheckinCount:1}},{session});
    if(!locked.modifiedCount)throw new HttpError(409,'Payment changed; try again.');
    const checkedInAt=new Date().toISOString(),changed=await tickets.updateOne({id:ticket.id,state:'valid'},{$set:{state:'checked_in',checkedInAt,checkedInBy:a.id}},{session});
    if(!changed.modifiedCount)throw new HttpError(409,'Ticket has already been checked in.');
    if((payment.ticketCheckinCount||0)+1===payment.quantity)await db.collection('hub_payments').updateOne({reference:payment.reference},{$set:{fulfilment:'fulfilled'}},{session});
    await db.collection('hub_audit_logs').insertOne({id:randomUUID(),timestamp:checkedInAt,actorId:a.id,actorName:a.name,actorRole:a.role,action:'TICKET_CHECKED_IN',category:'ADMIN',targetId:ticket.id,details:{eventId,reference:ticket.paymentRef}},{session});
    response={id:ticket.id,buyerName:ticket.buyerName,category:ticket.category,sequence:ticket.sequence,checkedInAt,state:'checked_in'};
  });}finally{await session.endSession();}
  return response;
}
