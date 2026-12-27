import {randomUUID} from 'node:crypto';
import {database,HttpError} from './db';
import {requireRole,rateLimit,audit} from './auth';
import {emailConfigured,sendEmail} from './notifications';

type TestState='sending'|'accepted'|'failed'|'needs_review'|'not_configured';
type TestResult={id:string;recipient:string;state:TestState;message:string;createdAt:Date;updatedAt:Date};
type StoredTest=TestResult&{actorId:string;expiresAt:Date};
export const testEmailSubject='Ilé-Ifẹ̀ Community Platform — Test email';

// A single conventional mailbox, never an address list, display name, or injected header.
export function testRecipient(input:unknown){
 if(typeof input!=='string'||/[\r\n\x00-\x1f\x7f]/.test(input))throw new HttpError(400,'Enter one valid recipient email address.');
 const address=input.trim();
 if(address.length>254||!/^([A-Za-z0-9!#$%&'*+\-/=?^_`{|}~]+(?:\.[A-Za-z0-9!#$%&'*+\-/=?^_`{|}~]+)*)@([A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(address)||address.split('@')[0].length>64)throw new HttpError(400,'Enter one valid recipient email address.');
 return address;
}
function publicTest(row:TestResult):TestResult{
 const {id,recipient,state,message,createdAt,updatedAt}=row;
 const safe={id,recipient,state,message,createdAt,updatedAt};
 // A terminated server invocation is ambiguous; never report it as failed or automatically resend.
 if(state==='sending'&&Date.now()-new Date(createdAt).getTime()>120000)return {...safe,state:'needs_review',message:'The send was interrupted. Check your inbox and SMTP provider before retrying.'};
 return safe;
}
function safeFailure(error:unknown):{state:TestState;message:string}{
 if(error instanceof HttpError&&error.status===503)return {state:'not_configured',message:'SMTP is not configured. Check SMTP_HOST, SMTP_USER, SMTP_PASSWORD and SMTP_FROM.'};
 const info=error&&typeof error==='object'?error as {code?:string;responseCode?:number}:{};
 if(info.code==='EAUTH')return {state:'failed',message:'SMTP authentication was rejected. Check the sending account, app password and provider settings.'};
 if(info.code==='EENVELOPE'||info.code==='EMESSAGE'||(typeof info.responseCode==='number'&&info.responseCode>=400&&info.responseCode<600)||(error instanceof HttpError&&error.status===502))return {state:'failed',message:'The SMTP provider did not accept the email. Check the recipient, sender and provider logs.'};
 // Do not persist or expose exception messages: providers may include credentials or addresses.
 return {state:'needs_review',message:'SMTP acceptance could not be confirmed. Check the SMTP host, port, TLS settings, provider logs and recipient inbox before retrying.'};
}

export async function testEmailSettings(request:Request){
 const actor=await requireRole(request,['SUPER_ADMIN']);
 const db=await database();
 const history=await db.collection<StoredTest>('hub_email_tests').find({actorId:actor.id},{projection:{_id:0,actorId:0,expiresAt:0}}).sort({createdAt:-1}).limit(20).toArray();
 return {configured:emailConfigured(),history:history.map(publicTest)};
}

export async function sendTestEmail(request:Request,body:unknown){
 const actor=await requireRole(request,['SUPER_ADMIN']);
 const recipient=testRecipient((body as {recipient?:unknown}|null)?.recipient);
 // Bound this fixed-template operation independently of user broadcasts.
 await rateLimit('smtp-test:admin:'+actor.id,5,60);
 await rateLimit('smtp-test:global',20,60);
 const db=await database(),tests=db.collection<StoredTest>('hub_email_tests');
 const id=randomUUID(),createdAt=new Date(),configured=emailConfigured();
 const initial:StoredTest={id,actorId:actor.id,recipient,state:configured?'sending':'not_configured',message:configured?'Sending test email…':'SMTP is not configured. Check SMTP_HOST, SMTP_USER, SMTP_PASSWORD and SMTP_FROM.',createdAt,updatedAt:createdAt,expiresAt:new Date(+createdAt+90*86400000)};
 // Record the bounded, audited intent before any SMTP side effect.
 await audit(actor,'SMTP_TEST_REQUESTED','ADMIN',id);
 await tests.insertOne(initial);
 let result:TestResult={id,recipient,createdAt,updatedAt:createdAt,state:initial.state,message:initial.message};
 if(configured){
  let outcome:{state:TestState;message:string};
  try{
   const time=new Intl.DateTimeFormat('en-NG',{timeZone:'Africa/Lagos',dateStyle:'long',timeStyle:'short'}).format(createdAt);
   await sendEmail(recipient,testEmailSubject,'This is a test email from the Ilé-Ifẹ̀ Community Platform administration screen.\n\nIf you received this message, the application can send email to your mailbox. No action is required.\n\nReference: '+id+'\nSent: '+time+' (WAT)\n\nKind regards,\nIlé-Ifẹ̀ Community Platform');
   outcome={state:'accepted',message:'Accepted by the SMTP provider. Check the recipient inbox and spam folder to confirm delivery.'};
  }catch(error){outcome=safeFailure(error);}
  result={...result,...outcome,updatedAt:new Date()};
  try{const changed=await tests.updateOne({id,state:'sending'},{$set:{state:result.state,message:result.message,updatedAt:result.updatedAt}});if(!changed.matchedCount)throw new Error('Test log missing');}
  catch{console.error('SMTP test outcome could not be recorded');return {...result,historySaved:false,message:result.message+' History could not be updated; do not retry without checking the inbox and provider.'};}
 }
 // The durable history is authoritative, even if the secondary audit write is unavailable.
 try{await audit(actor,'SMTP_TEST_COMPLETED','ADMIN',id,{state:result.state});}catch{console.error('SMTP test completion audit could not be recorded');}
 return {...result,historySaved:true};
}
