const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
function load(file,mocks={}){
 const mod={exports:{}};
 const out=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,esModuleInterop:true}});
 new Function('require','module','exports',out.outputText)(key=>key in mocks?mocks[key]:require(key),mod,mod.exports);return mod.exports;
}
class HttpError extends Error{constructor(status,message){super(message);this.status=status;}}
let role='SUPER_ADMIN',actorId='admin-1',configured=true,sendError=null,failHistory=false,forceLimit=false;
const history=[],audits=[],limits=[],sends=[];
const clone=x=>structuredClone(x);
const db={collection(name){
 assert.equal(name,'hub_email_tests','Test sends must not touch member or broadcast collections');
 return {
  async insertOne(row){history.push(clone(row));},
  async updateOne(q,u){
   if(failHistory)throw Error('db exception');
   const row=history.find(r=>r.id===q.id&&r.state===q.state);if(!row)return {matchedCount:0};
   Object.assign(row,clone(u.$set));return {matchedCount:1};
  },
  find(q){let list=history.filter(r=>r.actorId===q.actorId);return {sort(){list=list.slice().reverse();return this;},limit(n){list=list.slice(0,n);return this;},async toArray(){return clone(list);}};}
 };
}};
const dbMock={database:async()=>db,HttpError,validEmail:()=>true,
 sameOrigin(req){const origin=req.headers.get('origin');if(origin&&origin!==new URL(req.url).origin)throw new HttpError(403,'Cross-origin request rejected.');},
 failure(e){return Response.json({error:e instanceof HttpError?e.message:'Server error'},{status:e instanceof HttpError?e.status:500});}
};
const auth={async requireRole(_req,allowed){if(!role)throw new HttpError(401,'Please sign in.');if(!allowed.includes(role))throw new HttpError(403,'You do not have permission.');return {id:actorId,role};},async rateLimit(...args){limits.push(args);if(forceLimit)throw new HttpError(429,'Too many attempts.');},async audit(...args){audits.push(args);}};
const email=load('lib/hub/email-template.ts');
const nodemailer=require('nodemailer');
const stream=nodemailer.createTransport({streamTransport:true,buffer:true,newline:'unix'});
const notifications=load('lib/server/notifications.ts',{
 'nodemailer':{createTransport:()=>({async sendMail(mail){
  sends.push(mail);if(sendError)throw sendError;
  const mime=await stream.sendMail(mail);
  assert.match(mime.message.toString(),/Content-Type: multipart\/alternative/);
  assert.match(mime.message.toString(),/Content-Type: text\/html/);
  return {accepted:[mail.to],messageId:'simulated-id'};
 }})},'@/lib/hub/email-template':email,'@/lib/auth/account-state':{},'./db':dbMock
});
Object.assign(process.env,{SMTP_HOST:'smtp.test',SMTP_USER:'test',SMTP_PASSWORD:'NOT_A_REAL_SECRET',SMTP_FROM:'community@pall.test',APP_BASE_URL:'https://pall.test'});
const svc=load('lib/server/test-email.ts',{'./db':dbMock,'./auth':auth,'./notifications':{...notifications,emailConfigured:()=>configured}});
const route=load('app/api/admin/notifications/test-email/route.ts',{'next/server':{NextResponse:{json:Response.json}},'@/lib/server/db':dbMock,'@/lib/server/test-email':svc});
const request=(method='POST',body={recipient:'test@example.test'},headers={})=>new Request('https://pall.test/api/admin/notifications/test-email',{method,headers:{'Content-Type':'application/json',Origin:'https://pall.test',...headers},...(method==='POST'?{body:JSON.stringify(body)}:{})});
(async()=>{
 for(const bad of [null,42,'x','a@example.test,b@example.test','a@example.test; b@example.test','Person <a@example.test>','a@example.test\r\nBcc: attacker@example.test','a..b@example.test','a@-example.test','a@localhost','a@domain..test','x'.repeat(65)+'@example.test','x@domain.test.']){
  assert.throws(()=>svc.testRecipient(bad),e=>e.status===400,String(bad));
 }
 assert.equal(svc.testRecipient('  contact+test@example.test  '),'contact+test@example.test');
 for(const unauthorized of [null,'USER','MEMBER','CONTENT_EDITOR','PALACE_ADMIN','UNION_OFFICER']){
  role=unauthorized;
  const get=await route.GET(request('GET')),post=await route.POST(request());
  assert.equal(get.status,role?403:401);assert.equal(post.status,role?403:401);
 }
 role='SUPER_ADMIN';
 assert.equal((await route.POST(request('POST',{recipient:'test@example.test'},{Origin:'https://evil.test'}))).status,403);
 assert.equal((await route.POST(request('POST',{recipient:'test@example.test'},{'Content-Type':'text/plain'}))).status,415);
 assert.equal((await route.POST(request('POST',{recipient:'one@example.test,two@example.test'}))).status,400);
 assert.equal(history.length,0);assert.equal(sends.length,0);
 // Both persisted rate limits are enforced before any SMTP call.
 forceLimit=true;assert.equal((await route.POST(request())).status,429);forceLimit=false;
 assert.equal(sends.length,0);
 configured=false;let r=await (await route.GET(request('GET'))).json();assert.equal(r.configured,false);
 let result=await (await route.POST(request())).json();assert.equal(result.state,'not_configured');assert.equal(sends.length,0);
 configured=true;
 const response=await route.POST(request('POST',{recipient:'contact+test@example.test',subject:'Injected subject',body:'Injected body'}));
 assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
 result=await response.json();assert.equal(result.state,'accepted');assert.equal(result.historySaved,true);
 assert.match(result.message,/Accepted by the SMTP provider/);assert.equal(sends.length,1);
 assert.equal(sends[0].to,'contact+test@example.test');assert.equal(sends[0].subject,svc.testEmailSubject);
 assert(sends[0].text.includes(result.id));assert.match(sends[0].html,/Ilé-Ifẹ̀ Community Platform/);
 assert(!sends[0].text.includes('Injected body')&&!sends[0].subject.includes('Injected'));
 assert.deepEqual(limits.slice(-2),[['smtp-test:admin:admin-1',5,60],['smtp-test:global',20,60]]);
 assert.equal(history.at(-1).state,'accepted');assert.equal(audits.at(-1)[1],'SMTP_TEST_COMPLETED');
 for(const [code,state] of [['EAUTH','failed'],['EENVELOPE','failed'],['ETIMEDOUT','needs_review'],['ESOCKET','needs_review']]){
  sendError=Object.assign(new Error('smtp details NOT_A_REAL_SECRET'),{code});
  result=await (await route.POST(request())).json();assert.equal(result.state,state);
  assert(!JSON.stringify(result).includes('NOT_A_REAL_SECRET'));assert(!JSON.stringify(history).includes('NOT_A_REAL_SECRET'));
 }
 sendError=null;
 // An SMTP acceptance followed by a DB error cannot be reported as failed or retried automatically.
 failHistory=true;result=await (await route.POST(request())).json();failHistory=false;
 assert.equal(result.state,'accepted');assert.equal(result.historySaved,false);
 history.at(-1).createdAt=new Date(Date.now()-180000);
 r=await (await route.GET(request('GET'))).json();
 assert.equal(r.history[0].state,'needs_review');
 assert(!r.history.some(x=>'actorId'in x||'expiresAt'in x));assert.equal(r.configured,true);
 actorId='admin-2';r=await (await route.GET(request('GET'))).json();assert.equal(r.history.length,0);
 assert.equal(sends.length,6);
 console.log('PASS: Super Admin authorization, CSRF, recipient validation, rate limits, fixed HTML and text mail, SMTP acceptance/errors, no retries, audit and private history.');
})().catch(e=>{console.error(e);process.exitCode=1;});
