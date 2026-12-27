import nodemailer from 'nodemailer';
import { database, HttpError, validEmail, validPhone } from './db';
import { randomUUID } from 'node:crypto';

export function emailConfigured() {
  return !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD && process.env.SMTP_FROM);
}
export function smsConfigured() {
  return !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM);
}
export async function sendEmail(to: string, subject: string, text: string) {
  if (!emailConfigured()) throw new HttpError(503, 'Email delivery is not configured.');
  if (!validEmail(to)) throw new HttpError(400, 'Valid email address required.');
  const port = Number(process.env.SMTP_PORT || 587);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port, secure: port === 465, requireTLS: port !== 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 15000,
  });
  const result = await transport.sendMail({ from: process.env.SMTP_FROM, to, subject, text });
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
export async function notifyContact(contact: {email?: string; phone?: string}, subject: string, body: string) {
  if (contact.email) return sendEmail(contact.email, subject, body);
  if (contact.phone) return sendSms(contact.phone, body);
  throw new HttpError(400, 'A verified contact is required.');
}
// Persist outcome, not secrets, and never label provider acceptance as final delivery.
export async function trackedNotification(to: {email?:string; phone?:string}, subject:string, body:string, actorId:string, ref:string) {
  const db = await database(); const id = randomUUID();
  await db.collection('hub_notifications').insertOne({ id, actorId, ref, channel:to.email?'email':'sms', state:'pending', createdAt:new Date() });
  try {
    const providerId = await notifyContact(to,subject,body);
    await db.collection('hub_notifications').updateOne({id},{$set:{state:'accepted',providerId,updatedAt:new Date()}});
    return {id,state:'accepted'};
  } catch {
    await db.collection('hub_notifications').updateOne({id},{$set:{state:'failed',updatedAt:new Date()}});
    return {id,state:'failed'};
  }
}
