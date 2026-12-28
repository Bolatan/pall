import { connectToDatabase } from '@/lib/db/mongodb';
import { NextResponse } from 'next/server';

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export const unavailable = () => new HttpError(503, 'This service is not configured yet. Please contact the administrator.');
let indexPromise: Promise<unknown> | undefined;
export async function database() {
  if (!process.env.MONGODB_URI) throw unavailable();
  const connection = await connectToDatabase();
  const db = connection.connection.db;
  if (!db) throw unavailable();
  if (!indexPromise) indexPromise = Promise.all([
    db.collection('site_cms_items').createIndexes([{key:{id:1},unique:true},{key:{slug:1},unique:true},{key:{section:1,status:1,updatedAt:-1}},{key:{status:1,scheduledAt:1}},{key:{notifyState:1,status:1}}]),
    db.collection('site_cms_control').createIndex({key:1},{unique:true}),
    db.collection('hub_sessions').createIndexes([{key:{accessHash:1},unique:true},{key:{refreshHash:1},unique:true},{key:{refreshUntil:1},expireAfterSeconds:0}]),
    db.collection('hub_otp').createIndexes([{key:{userId:1},unique:true},{key:{expiresAt:1},expireAfterSeconds:0}]),
    db.collection('hub_resets').createIndexes([{key:{userId:1},unique:true},{key:{digest:1},unique:true},{key:{expiresAt:1},expireAfterSeconds:0}]),
    db.collection('hub_ai_usage').createIndexes([{key:{expiresAt:1},expireAfterSeconds:0},{key:{startedAt:-1}}]),
    db.collection('hub_ai_web_usage').createIndexes([{key:{expiresAt:1},expireAfterSeconds:0},{key:{startedAt:-1}}]),
    db.collection('hub_ai_requests').createIndexes([{key:{expiresAt:1},expireAfterSeconds:0},{key:{startedAt:-1}}]),
    db.collection('hub_rate_limits').createIndex({expiresAt:1},{expireAfterSeconds:0}),
    db.collection('hub_records').createIndexes([{key:{id:1},unique:true},{key:{kind:1,status:1,createdAt:-1}},{key:{ownerId:1}},{key:{migrationKey:1},unique:true,sparse:true}]),
    db.collection('hub_actions').createIndexes([{key:{id:1},unique:true},{key:{dedupeKey:1},unique:true},{key:{recordId:1,status:1}},{key:{actorId:1}}]),
    db.collection('hub_records').createIndex({kind:1,'fields.eventRef':1,'fields.ticketCategory':1},{unique:true,partialFilterExpression:{kind:'festival-event','fields.eventRef':{$exists:true}},name:'unique_event_ticket_category'}),
    db.collection('hub_event_tickets').createIndexes([{key:{id:1},unique:true},{key:{code:1},unique:true},{key:{paymentRef:1,sequence:1},unique:true},{key:{buyerId:1,issuedAt:-1}},{key:{eventId:1,state:1,issuedAt:-1}}]),
    db.collection('hub_payments').createIndexes([{key:{reference:1},unique:true},{key:{actorId:1}},{key:{recordId:1,state:1}},{key:{state:1,nextCheckAt:1}}]),
    db.collection('hub_membership_cards').createIndexes([{key:{userId:1},unique:true},{key:{code:1},unique:true}]),
    db.collection('hub_refunds').createIndexes([{key:{id:1},unique:true},{key:{paymentRef:1,state:1}},{key:{state:1,nextCheckAt:1}}]),
    db.collection('hub_subscriptions').createIndexes([{key:{key:1},unique:true},{key:{activeKey:1},unique:true,sparse:true},{key:{subscriptionCode:1},unique:true,sparse:true},{key:{actorId:1}},{key:{state:1,nextCheckAt:1}}]),
    db.collection('hub_media').createIndexes([{key:{id:1},unique:true},{key:{ownerId:1,createdAt:-1}},{key:{recordId:1}}]),
    db.collection('hub_media_chunks').createIndex({fileId:1,index:1},{unique:true}),
    db.collection('hub_appointments').createIndexes([{key:{recordId:1},unique:true},{key:{slot:1},unique:true}]),
    db.collection('hub_worker_leases').createIndex({name:1},{unique:true}),
    db.collection('hub_newsletters').createIndexes([{key:{id:1},unique:true},{key:{ownerId:1,createdAt:-1}},{key:{status:1,createdAt:-1}}]),
    db.collection('hub_broadcast_jobs').createIndexes([{key:{id:1},unique:true},{key:{noticeRef:1},unique:true},{key:{state:1,scheduledAt:1}}]),
    db.collection('hub_email_tests').createIndexes([{key:{id:1},unique:true},{key:{actorId:1,createdAt:-1}},{key:{expiresAt:1},expireAfterSeconds:0}]),
    db.collection('hub_notifications').createIndexes([{key:{id:1},unique:true},{key:{key:1},unique:true,sparse:true},{key:{state:1,nextAttemptAt:1}},{key:{recipientId:1,createdAt:-1}},{key:{recipientId:1,approvalAlert:1,readAt:1}},{key:{jobId:1,state:1}}]),
    db.collection('hub_preferences').createIndex({userId:1},{unique:true}),
    db.collection('hub_broadcasts').createIndex({key:1},{unique:true}),
  ]).catch(e=>{indexPromise=undefined;throw e;});
  await indexPromise;
  return db;
}
export function failure(error: unknown) {
  if (error instanceof HttpError) return NextResponse.json({ error: error.message }, { status: error.status });
  if (error instanceof SyntaxError) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  console.error('Pall server request failed', error instanceof Error ? error.name : 'Unknown error');
  return NextResponse.json({ error: 'The service could not complete this request. Please try again.' }, { status: 500 });
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) {
    const host = request.headers.get('host');
    let originHost = '';
    try { originHost = new URL(origin).host; } catch {}
    if (!host || originHost !== host) throw new HttpError(403, 'Cross-origin request rejected.');
  }
}
export function cleanText(value: unknown, max = 3000) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}
export function validEmail(value: string) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254; }
export function validPhone(value: string) { return /^\+[1-9]\d{7,14}$/.test(value); }
