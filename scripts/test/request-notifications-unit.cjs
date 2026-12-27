const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
function load(file,mocks={}){
 const mod={exports:{}};
 const out=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,esModuleInterop:true}});
 new Function('require','module','exports',out.outputText)(key=>key in mocks?mocks[key]:require(key),mod,mod.exports);
 return mod.exports;
}
const catalog=load('lib/hub/catalog.ts',{'./countries':load('lib/hub/countries.ts')});
const templates=load('lib/hub/request-notifications.ts',{'./catalog':catalog});
const email=load('lib/hub/email-template.ts');
const site='https://pall.test',id='00000000-0000-4000-8000-000000000001';
const record={id,kind:'audience',title:'new',fields:{category:'Cultural Courtesy Call',purpose:'private details',contact:'private@example.test'}};
const opts={site,appointmentAt:'2027-01-06T14:00:00.000Z'};
const message=templates.requestStatusNotification(record,'approved',opts);
assert.match(message.subject,/Royal audience \/ appointment request — Approved/);
assert.match(message.body,/Your royal audience \/ appointment request has been approved/);
assert.match(message.body,/Request title: new/);
assert.match(message.body,/Purpose category: Cultural Courtesy Call/);
assert.match(message.body,/Confirmed appointment: .*3:00\s*pm.*WAT/i);
assert(message.body.includes(site+'/hub/my?record='+id));
assert(!message.body.includes('private details')&&!message.body.includes('private@example.test'));
assert.match(templates.requestStatusNotification(record,'approved',{...opts,rescheduled:true}).body,/Appointment rescheduled/);
assert(!templates.requestStatusNotification(record,'rejected',opts).body.includes('Confirmed appointment'));
assert(!templates.requestStatusNotification(record,'approved',{site:'http://evil.test'}).body.includes('http://'));
assert(!templates.audienceReceiptNotification(record,site).body.includes('Confirmed appointment'));
assert.match(templates.audienceReceiptNotification(record,site).body,/Pending review/);
for(const kind of catalog.kinds){
 const m=templates.requestStatusNotification({...record,kind:kind.id},'approved',{site});
 assert(m.body.includes('Request type: '+(kind.id==='audience'?'Royal audience / appointment request':kind.label)),kind.id);
 assert(!m.body.includes('Your request new'));
}
const action=templates.actionStatusNotification({...record,kind:'vacancy',title:'Graduate engineer'},{id:'application-ref',action:'apply'},'in_progress',site);
assert.match(action.body,/Request type: Application/);
assert.match(action.body,/Related listing: Graduate engineer/);
assert.match(action.body,/Status: In progress/);
assert.match(action.body,/Reference: application-ref/);
assert.match(action.body,/Listing reference: /);
const html=email.renderEmailHtml(message.subject,message.body,{site});
assert.match(html,/<html lang="en">/);
assert.match(html,/View my submissions/);
assert.match(html,/Royal audience \/ appointment request/);
assert.match(html,/Confirmed appointment/);
assert.match(html,/href="https:\/\/pall.test\/hub\/my\?record=/);
assert.match(html,/role="presentation"/);
const hostile=email.renderEmailHtml('<img src=x onerror=alert(1)>','<script>alert(1)</script>\nRequest title: <img src=x>\nhttps://evil.test/login\nhttps://pall.test.evil.test/hub/my\nhttps://evil.test@pall.test/hub/my\nhttps://pall.test/other\nhttps://pall.test/reset-password?token='+ 'a'.repeat(64),{site});
assert(!hostile.includes('<script>')&&!hostile.includes('<img '));
assert.match(hostile,/&lt;img/);
assert(!hostile.includes('href="https://evil.test')&&!hostile.includes('href="https://pall.test.evil.test')&&!hostile.includes('href="https://pall.test/other')&&!hostile.includes('href="https://pall.test/reset-password'));
const verification=email.renderEmailHtml('Activate your account','Your verification code is 123456. It expires in 10 minutes. Do not share this code.',{site,presentation:'verification'});
assert.match(verification,/letter-spacing:6px;[^>]*>123456</);
assert.match(verification,/expires in 10 minutes/);
assert(!email.renderEmailHtml('News','Your verification code is 123456. It expires in 10 minutes.',{site}).includes('letter-spacing:6px'));
const link=site+'/reset-password?token='+'a'.repeat(64);
const reset=email.renderEmailHtml('Reset your password',link+'\nLink expires in 30 minutes.',{site,presentation:'password-reset'});
assert(reset.includes('href="'+link+'"')&&reset.includes('Reset your password</a>'));
const payment=email.renderEmailHtml('Payment receipt','Status: Paid\nAmount paid: NGN 1500.00\nReceipt: '+site+'/revenue/invoice?ref=a&b=x\nTickets: '+site+'/hub/ticketing?tab=my&reference=a',{site});
assert.match(payment,/View payment receipt/);assert.match(payment,/View my tickets/);assert.match(payment,/ref=a&amp;b=x/);
assert.match(email.renderEmailHtml('Announcement','Our news\n'+site+'/content/some-news',{site}),/Read the full announcement/);
assert.match(email.renderEmailHtml('Broadcast','Community update',{site}),/Community update/);
// Test the real notification boundary, including multipart generation (without network).
const nodemailer=require('nodemailer');
const mockTransport=nodemailer.createTransport({streamTransport:true,buffer:true,newline:'unix'});
let messages=[],outcomes=[];
const queued={id:'queued-email',channel:'email',to:'test@pall.test',subject:'Community announcement',body:'A new article is available.\n'+site+'/content/community-update'};
const db={collection(name){assert.equal(name,'hub_notifications');return {findOneAndUpdate:async(q)=>q.id===queued.id?queued:null,updateOne:async(q,change)=>outcomes.push(change)};}};
const notifications=load('lib/server/notifications.ts',{
 'nodemailer':{createTransport:()=>({sendMail:async mail=>{
  messages.push(mail);
  const mime=await mockTransport.sendMail(mail);
  assert.match(mime.message.toString(),/Content-Type: multipart\/alternative/);
  assert.match(mime.message.toString(),/Content-Type: text\/plain/);
  assert.match(mime.message.toString(),/Content-Type: text\/html/);
  return {accepted:[mail.to],messageId:'test-message'};
 }})},
 '@/lib/hub/email-template':email,
 '@/lib/auth/account-state':{accountEnabled:()=>true},
 './db':{validEmail:()=>true,HttpError:Error,database:async()=>db}
});
(async()=>{
 Object.assign(process.env,{SMTP_HOST:'test',SMTP_USER:'test',SMTP_PASSWORD:'test',SMTP_FROM:'community@pall.test',APP_BASE_URL:site});
 await notifications.sendEmail('test@pall.test',message.subject,message.body);
 assert.equal(messages[0].text,message.body);
 assert.equal(messages[0].html,html);
 await notifications.notifyContact({email:'test@pall.test'},'Activate your account','Your verification code is 123456. It expires in 10 minutes.','verification');
 assert.match(messages[1].html,/letter-spacing:6px;[^>]*>123456</);
 await notifications.notifyContact({email:'test@pall.test'},'Reset your password',link,'password-reset');
 assert(messages[2].html.includes('href="'+link+'"'));
 assert.equal(await notifications.deliverNotification(queued.id),'accepted');
 assert.equal(messages[3].text,queued.body);
 assert.match(messages[3].html,/Read the full announcement/);
 assert.equal(outcomes[0].$set.state,'accepted');
 console.log('PASS request types, status, references, privacy, appointment time, HTML escaping, trusted links, verification, password reset, receipt, ticketing, CMS and MIME alternatives');
})().catch(e=>{console.error(e);process.exitCode=1;});
