// Runs only against an isolated local MongoDB replica set and mock payment and Groq endpoints.
const assert=require('node:assert/strict');
const {spawn,execFileSync}=require('node:child_process');
const {mkdtempSync,readFileSync,rmSync}=require('node:fs');
const {tmpdir}=require('node:os');
const path=require('node:path');
const {randomBytes,createHmac,scryptSync}=require('node:crypto');
const {MongoClient,ObjectId}=require('mongoose').mongo;
const {SMTPServer}=require('smtp-server');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const uri=process.env.PALL_TEST_MONGODB_URI;
if(!uri||!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\//.test(uri))throw new Error('Set PALL_TEST_MONGODB_URI to a local disposable replica-set MongoDB URI. Production and remote databases are intentionally rejected.');
const name='pall_test_'+randomBytes(6).toString('hex'),url=new URL(uri);url.pathname='/'+name;
const base='http://127.0.0.1:3188',secret='test-payment-gateway-secret',cron='test-cron-secret-123456789012345678901234567890',allMail=[];
let client,server,smtp,dir;
const password='strong-test-password-123!';
async function request(route,method='GET',body,cookie='',expected=200,headers={}){
 const res=await fetch(base+route,{method,headers:{...(body!==undefined&&!Buffer.isBuffer(body)?{'Content-Type':'application/json'}:Buffer.isBuffer(body)?{'Content-Type':'application/octet-stream'}:{}),...(cookie?{Cookie:cookie}:{}),...headers},body:body===undefined?undefined:Buffer.isBuffer(body)?body:JSON.stringify(body)});
 const out=route.startsWith('/api/hub/media/')&&res.ok?Buffer.from(await res.arrayBuffer()):await res.text();
 assert.equal(res.status,expected,method+' '+route+' expected '+expected+' got '+res.status+' '+String(out).slice(0,400));let data=out;try{data=JSON.parse(out)}catch{}
 return {data,cookie:res.headers.getSetCookie().map(c=>c.split(';')[0]).join('; '),status:res.status};
}
function check(label){console.log('PASS',label)}
async function run(){
 dir=mkdtempSync(path.join(tmpdir(),'pall-tests-'));
 execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',path.join(dir,'key.pem'),'-out',path.join(dir,'cert.pem'),'-days','1','-subj','/CN=127.0.0.1','-addext','subjectAltName=IP:127.0.0.1'],{stdio:'ignore'});
 smtp=new SMTPServer({key:readFileSync(path.join(dir,'key.pem')),cert:readFileSync(path.join(dir,'cert.pem')),onAuth:(_auth,_session,cb)=>cb(null,{user:'test'}),onData:(stream,session,cb)=>{let text='';stream.on('data',c=>text+=c.toString());stream.on('end',()=>{allMail.push({to:session.envelope.rcptTo.map(t=>t.address),text});cb();});}});
 await new Promise((resolve,reject)=>{smtp.on('error',reject);smtp.listen(2526,'127.0.0.1',resolve);});
 client=await MongoClient.connect(url.href,{serverSelectionTimeoutMS:15000});const db=client.db(name);await db.command({ping:1});
 server=spawn(process.execPath,['--require',path.resolve('scripts/test/mock-providers.cjs'),'node_modules/next/dist/bin/next','start','-p','3188','-H','127.0.0.1'],{env:{...process.env,ENABLE_SUBSCRIPTIONS:'true',MONGODB_URI:url.href,AUTH_CODE_SECRET:'test-code-secret-123456789012345678901234567890',APP_BASE_URL:'https://pall.test',NEXT_PUBLIC_SITE_URL:'https://pall.test',CRON_SECRET:cron,SMTP_HOST:'127.0.0.1',SMTP_PORT:'2526',SMTP_USER:'test',SMTP_PASSWORD:'test',SMTP_FROM:'community@pall.test',NODE_EXTRA_CA_CERTS:path.join(dir,'cert.pem'),PAYSTACK_SECRET_KEY:secret,FLUTTERWAVE_SECRET_KEY:secret,FLUTTERWAVE_WEBHOOK_SECRET:'test-flw-secret',GROQ_API_KEY:'test-groq-secret',GROQ_MODEL:'openai/gpt-oss-20b',TAVILY_API_KEY:'',BRAVE_SEARCH_API_KEY:'',SERPER_API_KEY:'test-serper-secret',WEB_SEARCH_DAILY_LIMIT:'100',GOOGLE_SEARCH_DAILY_LIMIT:'100',PALACE_REQUEST_EMAIL:'palace@pall.test',TWILIO_ACCOUNT_SID:'',TWILIO_AUTH_TOKEN:'',TWILIO_FROM:''},stdio:['ignore','pipe','pipe']});
 server.stdout.on('data',b=>process.stdout.write(b));server.stderr.on('data',b=>process.stderr.write(b));
 for(let i=0;i<60;i++){try{if((await fetch(base+'/hub')).ok)break;}catch{}await sleep(500);}
 await request('/api/hub/records');await request('/api/hub/payments','GET',undefined,'',401);
 await request('/api/hub/maintenance','GET',undefined,'',401);
 check('public browse and unauthorized API denial');
 async function otp(email){for(let i=0;i<20;i++){const m=allMail.filter(m=>m.to.includes(email)).at(-1),c=m?.text.match(/verification code is (\d{6})/i);if(c)return c[1];await sleep(250);}throw new Error('No OTP delivered to '+email);}
 async function register(email){await request('/api/auth/register','POST',{email,name:email.split('@')[0],password,quarter:'Iremo'},'',201);const code=await otp(email);const v=await request('/api/auth/verify-otp','POST',{identifier:email,code});return {cookie:v.cookie,user:v.data.user};}
 const buyer=await register('buyer@pall.test'),other=await register('other@pall.test');
 check('SMTP OTP registration and persistent sessions');
 async function officer(email,role){const salt=randomBytes(24).toString('hex'),id=new ObjectId();await db.collection('users').insertOne({_id:id,email,name:email,role,isActive:true,membershipStatus:'APPROVED',passwordSalt:salt,passwordHash:scryptSync(password,salt,64).toString('hex'),createdAt:new Date(),updatedAt:new Date()});const l=await request('/api/auth/login','POST',{identifier:email,password});assert.equal(l.data.requiresVerification,true);const v=await request('/api/auth/verify-otp','POST',{identifier:email,code:await otp(email)});return {cookie:v.cookie,user:v.data.user};}
 const admin=await officer('admin@pall.test','SUPER_ADMIN'),staff=await officer('officer@pall.test','PALACE_ADMIN');
 check('staff password + MFA');
 const editor=await officer('editor@pall.test','CONTENT_EDITOR');
 const adminLogin=await fetch(base+'/admin/content?section=quarters',{redirect:'manual'});
 assert([307,308].includes(adminLogin.status));assert(new URL(adminLogin.headers.get('location'),base).searchParams.get('from')==='/admin/content?section=quarters');
 const refreshCookie=admin.cookie.split('; ').find(c=>c.startsWith('pall_refresh='));
 const refreshed=await request('/api/auth/refresh','POST',{},refreshCookie);
 assert.equal(refreshed.data.user.role,'SUPER_ADMIN');admin.cookie=refreshed.cookie;
 await request('/api/admin/content?section=quarters','GET',undefined,admin.cookie);
 check('expired access recovery retains administrator identity and original return page');

 const testEmailPath='/api/admin/notifications/test-email';
 await request(testEmailPath,'GET',undefined,'',401);
 await request(testEmailPath,'POST',{recipient:'smtp-recipient@pall.test'},staff.cookie,403);
 await request(testEmailPath,'POST',{recipient:'smtp-recipient@pall.test,another@pall.test'},admin.cookie,400);
 const testEmail=(await request(testEmailPath,'POST',{recipient:'smtp-recipient@pall.test'},admin.cookie)).data;
 assert.equal(testEmail.state,'accepted');
 assert.equal(testEmail.historySaved,true);
 const smtpTest=allMail.find(m=>m.to.includes('smtp-recipient@pall.test'));
 assert(smtpTest&&/Content-Type: text\/html/.test(smtpTest.text)&&/Content-Type: text\/plain/.test(smtpTest.text));
 const testHistory=(await request(testEmailPath,'GET',undefined,admin.cookie)).data;
 assert(testHistory.configured&&testHistory.history.some(r=>r.id===testEmail.id&&r.state==='accepted'));
 assert(await db.collection('hub_email_tests').findOne({id:testEmail.id,actorId:admin.user.id,state:'accepted'}));
 check('Super Admin branded test email, local TLS SMTP and MongoDB history');

 await request('/api/admin/content','GET',undefined,'',401);
 await request('/api/admin/content','GET',undefined,buyer.cookie,403);
 await request('/api/admin/content','GET',undefined,editor.cookie,403);
 const deniedPage=await fetch(base+'/admin/content',{headers:{Cookie:buyer.cookie},redirect:'manual'});assert([307,308].includes(deniedPage.status));
 const imported=await request('/api/admin/content?section=royalLineage','GET',undefined,admin.cookie);assert(imported.data.total>0);
 assert(await db.collection('site_cms_items').countDocuments({sample:true})>0);
 assert.equal(await db.collection('site_cms_items').countDocuments({sample:true,status:'published'}),0);
 const flagged=await db.collection('site_cms_items').findOne({sample:true,status:'pending_review'});
 assert(flagged);await request('/content/'+flagged.slug,'GET',undefined,'',404);

 const cmsData={operation:'create',section:'newsItems',status:'draft',slug:'integration-cms-article',data:{title:{en:'Integration CMS article',yo:'Àpilẹ̀kọ'},body:{en:'Draft text',yo:''},category:'community'},richText:{'body.en':'<b>Article body</b><script>bad()</script>'},mediaIds:[]};
 const draft=(await request('/api/admin/content','POST',cmsData,admin.cookie)).data.item;assert.equal(draft.status,'draft');
 assert(!(await request('/api/content')).data.content.newsItems.some(r=>r.id===draft.data.id));
 const pub=(await request('/api/admin/content','POST',{...cmsData,operation:'update',id:draft.id,revision:draft.revision,status:'published',featured:true},admin.cookie)).data.item;
 assert((await request('/api/content')).data.content.newsItems.some(r=>r.id===draft.data.id&&r.cmsFeatured));
 await request('/content/'+pub.slug);
 await request('/api/admin/content','POST',{operation:'delete',section:'newsItems',id:pub.id,revision:pub.revision},admin.cookie);
 assert(!(await request('/api/content')).data.content.newsItems.some(r=>r.id===draft.data.id));
 check('CMS sample sync, admin-only access, publication and deletion');

 await request('/api/admin/memberships','POST',{targetUserId:buyer.user.id,action:'APPROVED'},admin.cookie);
 await request('/api/hub/membership','POST',{consent:true},buyer.cookie).then(async r=>{assert(r.data.card.qr.startsWith('data:image/png'));await request('/api/hub/membership?code='+r.data.card.code).then(x=>assert.equal(x.data.valid,true));await request('/api/hub/membership','POST',{revoke:true},buyer.cookie);await request('/api/hub/membership?code='+r.data.card.code).then(x=>assert.equal(x.data.valid,false));});
 check('approved QR membership and revocation');
 async function record(kind,fields={},actor=buyer,title=kind,more={}){return (await request('/api/hub/records','POST',{kind,title,description:'Verified integration test '+kind,fields,...more},actor.cookie,201)).data.record;}
 async function approve(r,actor=admin,extra={}){await request('/api/hub/records','PATCH',{id:r.id,status:'approved',note:'Reviewed integration test',...extra},actor.cookie);}
 const file=Buffer.from([137,80,78,71,13,10,26,10,0,0,0,0,4,5,6,7]);let u=(await request('/api/hub/upload','POST',{name:'test.png',mime:'image/png',size:file.length,private:false,consent:true},buyer.cookie)).data;await request('/api/hub/upload?id='+u.id+'&index=0','PUT',file,buyer.cookie);let att=(await request('/api/hub/upload','POST',{operation:'finish',id:u.id},buyer.cookie)).data.attachment;
 await request('/api/hub/media/'+att.id,'GET',undefined,other.cookie,404);
 const art=await record('artefact',{provenance:'Authorised test',consentEvidence:'Test reference',visibility:'members',consent:true},buyer,'Test artefact',{attachments:[att]});await approve(art);
 await request('/api/hub/media/'+att.id,'GET',undefined,'',404);
 const read=await request('/api/hub/media/'+att.id,'GET',undefined,buyer.cookie,200);assert(read.data.equals(file));await request('/api/hub/media/'+att.id,'GET',undefined,buyer.cookie,206,{Range:'bytes=0-7'});
 await request('/api/hub/records?module=museum','GET',undefined,other.cookie).then(r=>assert(!r.data.records.some(x=>x.id===art.id)));
 check('MongoDB file storage, range reads, member access and private-field filtering');
 const poll=await record('poll',{options:'Yes\nNo'});await approve(poll);await request('/api/hub/actions','POST',{recordId:poll.id,action:'vote',selection:'Yes'},buyer.cookie,201);await request('/api/hub/actions','POST',{recordId:poll.id,action:'vote',selection:'No'},buyer.cookie,409);
 const discussion=await record('discussion',{category:'General'});
 for(const cookie of ['',buyer.cookie,admin.cookie])await request('/api/hub/records?record='+discussion.id,'GET',undefined,cookie).then(r=>assert.equal(r.data.records.length,0));
 await request('/api/hub/records?scope=mine&record='+discussion.id,'GET',undefined,buyer.cookie).then(r=>assert.equal(r.data.records[0].status,'pending'));
 await approve(discussion);const comment=await request('/api/hub/actions','POST',{recordId:discussion.id,action:'comment',message:'Test comment'},other.cookie,201);await request('/api/hub/actions','PATCH',{id:comment.data.id,status:'approved'},admin.cookie);await request('/api/hub/actions','PATCH',{id:comment.data.id,status:'approved'},admin.cookie);await request('/api/hub/records?record='+discussion.id).then(r=>assert.equal(r.data.records[0].comments.length,1));
 check('poll uniqueness and comment approval idempotency');
 const slot=new Date(Date.now()+86400000);slot.setUTCMinutes(0,0,0);
 const aud=await record('audience',{contact:'buyer@pall.test',purpose:'Test appointment',category:'Cultural Courtesy Call',titleRole:'Dr.',delegation:'Test delegation'});
 assert.equal(aud.status,'pending');assert.equal(aud.fields.category,'Cultural Courtesy Call');
 assert((await request('/api/hub/records?scope=mine&kind=audience','GET',undefined,buyer.cookie)).data.records.some(x=>x.id===aud.id));
 assert(!(await request('/api/hub/records?kind=audience')).data.records.some(x=>x.id===aud.id));
 assert(!(await request('/api/hub/records?scope=mine&kind=audience','GET',undefined,other.cookie)).data.records.some(x=>x.id===aud.id));
 assert((await request('/api/hub/records?scope=review&kind=audience','GET',undefined,staff.cookie)).data.records.some(x=>x.id===aud.id));
 assert(allMail.some(m=>m.to.includes('palace@pall.test')&&m.text.includes(aud.id)));
 // Approval notifications are independent of marketing preferences and visible only
 // to the individually authorised reviewer accounts.
 const adminAlerts=(await request('/api/hub/approval-alerts','GET',undefined,admin.cookie)).data;
 const staffAlerts=(await request('/api/hub/approval-alerts','GET',undefined,staff.cookie)).data;
 const approvalHref='/admin/operations/review?record='+aud.id;
 const adminAlert=adminAlerts.items.find(x=>x.href===approvalHref);
 const staffAlert=staffAlerts.items.find(x=>x.href===approvalHref);
 assert(adminAlert&&!adminAlert.readAt&&staffAlert&&!staffAlert.readAt);
 assert(allMail.some(m=>m.to.includes('admin@pall.test')&&m.text.includes(aud.id)));
 assert(allMail.some(m=>m.to.includes('officer@pall.test')&&m.text.includes(aud.id)));
 assert.equal((await request('/api/hub/approval-alerts','GET',undefined,buyer.cookie)).data.unread,0);
 await request('/api/hub/approval-alerts','PATCH',{id:staffAlert.id},admin.cookie);
 assert(!(await request('/api/hub/approval-alerts','GET',undefined,staff.cookie)).data.items.find(x=>x.id===staffAlert.id).readAt);
 await request('/api/hub/approval-alerts','PATCH',{id:adminAlert.id},admin.cookie);
 assert((await request('/api/hub/approval-alerts','GET',undefined,admin.cookie)).data.items.find(x=>x.id===adminAlert.id).readAt);
 await request('/api/hub/approval-alerts','GET',undefined,'',401);
 check('approval email and inbox, private recipient scope, unread updates and authentication');

 assert(allMail.some(m=>m.to.includes('buyer@pall.test')&&m.text.includes(aud.id)));
 await approve(aud,admin,{appointmentAt:slot.toISOString()});
 const aud2=await record('audience',{contact:'other@pall.test',purpose:'Second appointment'},other);await request('/api/hub/records','PATCH',{id:aud2.id,status:'approved',appointmentAt:slot.toISOString()},admin.cookie,409);
 await request('/api/hub/records','PATCH',{id:aud.id,operation:'withdraw'},buyer.cookie);await approve(aud2,admin,{appointmentAt:slot.toISOString()});
 check('appointment slot exclusivity and withdrawal');
 const fixtures=[
 ['chief-profile',{traditionalTitle:'Test title',consent:true},staff],['project',{budget:10000,progress:25},staff],['landmark',{consent:true,latitude:7.5,longitude:4.5},staff],['chapter',{country:'Nigeria'},buyer],['issue',{category:'Roads',contact:'buyer@pall.test'},buyer],['vacancy',{category:'Job',employer:'Test employer'},buyer],['festival-event',{capacity:5,price:1000,programme:'Test programme'},staff],['service',{category:'School',consent:true},buyer],['classified',{category:'Goods',consent:true},buyer],['award',{nominee:'Test volunteer',contribution:'Service',consent:true},buyer],['promotion',{price:1000,durationDays:30,benefits:'Test plan',paystackPlan:'PLN_testmonthly',billingInterval:'monthly'},staff]
 ];
 const records={};for(const [kind,fields,a] of fixtures){const r=await record(kind,fields,a);await approve(r);records[kind]=r;}
 const job=await request('/api/hub/actions','POST',{recordId:records.vacancy.id,action:'apply',message:'Application'},other.cookie,201);await request('/api/hub/actions','PATCH',{id:job.data.id,status:'approved'},buyer.cookie);check('all 15 module categories and listing-owner application review');
 const vendor=await record('vendor',{businessCategory:'Crafts',contact:'buyer@pall.test',verification:'Test registration'});await approve(vendor);const product=await record('product',{price:1000,stock:1,consent:true},buyer);await approve(product);
 // The consolidated screens keep the same live records and preserve old URLs.
 for(const [from,to] of [['/hub/marketplace','/marketplace'],['/hub/tourism','/tourism'],['/hub/directories','/directory']]){
  const redirected=await fetch(base+from,{redirect:'manual'});assert([307,308].includes(redirected.status));assert.equal(new URL(redirected.headers.get('location'),base).pathname,to);assert((await fetch(base+to)).ok);
 }
 const sharedCats=(await request('/api/hub/business-categories')).data.categories;assert(sharedCats.some(c=>c.id==='education'));
 assert.equal((await db.collection('hub_records').findOne({id:records.service.id})).fields.categoryId,'education');
 const overview=(await request('/api/hub/vendor-workspace?view=overview','GET',undefined,buyer.cookie)).data;assert(overview.listings.some(r=>r._id.kind==='product'&&r.count===1));
 const outsider=(await request('/api/hub/vendor-workspace?view=overview','GET',undefined,other.cookie)).data;assert(!outsider.listings.some(r=>r._id.kind==='product'));
 await request('/api/hub/vendor-workspace?view=overview','GET',undefined,'',401);
 const enquiry=await request('/api/hub/actions','POST',{recordId:product.id,action:'enquire',message:'Consolidated enquiry test'},other.cookie,201);
 assert((await request('/api/hub/vendor-workspace?view=enquiries','GET',undefined,buyer.cookie)).data.actions.some(x=>x.id===enquiry.data.id));
 assert(!(await request('/api/hub/vendor-workspace?view=enquiries','GET',undefined,other.cookie)).data.actions.some(x=>x.id===enquiry.data.id));
 check('canonical commerce routes, shared category identity, owner dashboard and enquiry isolation');
 const purchase=async (provider,rec,qty=1,more={})=>(await request('/api/hub/payments','POST',{provider,recordId:rec.id,quantity:qty,...more},other.cookie)).data;
 const p=await purchase('paystack',product);await request('/api/hub/payments','POST',{provider:'paystack',recordId:product.id,quantity:1},buyer.cookie,409);
 await request('/api/hub/payments','POST',{operation:'verify',reference:p.reference},other.cookie).then(r=>assert.equal(r.data.state,'paid'));await request('/api/hub/payments','POST',{operation:'verify',reference:p.reference},other.cookie);
 assert((await request('/api/hub/payments?scope=owned','GET',undefined,buyer.cookie)).data.payments.some(x=>x.reference===p.reference));
 assert(!(await request('/api/hub/payments?scope=owned','GET',undefined,other.cookie)).data.payments.some(x=>x.reference===p.reference));
 const refund=(await request('/api/hub/refunds','POST',{reference:p.reference,amount:1000,reason:'Test refund'},other.cookie)).data;
 await request('/api/hub/refunds','PATCH',{id:refund.id,operation:'approve',note:'Test approval'},admin.cookie);
 await request('/api/hub/refunds','PATCH',{id:refund.id,operation:'verify'},other.cookie).then(r=>assert.equal(r.data.state,'processed'));
 const paid=await db.collection('hub_payments').findOne({reference:p.reference});assert.equal(paid.refundedMinor,100000);assert.equal((await db.collection('hub_records').findOne({id:product.id})).unitsCommitted,0);
 check('Paystack mock checkout, concurrent stock guard, idempotency and refund restock');
 const flw=await purchase('flutterwave',records['festival-event']);await request('/api/hub/payments','POST',{operation:'verify',reference:flw.reference},other.cookie);
 const fr=(await request('/api/hub/refunds','POST',{reference:flw.reference,amount:1000,reason:'Flutterwave test'},other.cookie)).data;await request('/api/hub/refunds','PATCH',{id:fr.id,operation:'approve',note:'Test approval'},admin.cookie);await request('/api/hub/refunds','PATCH',{id:fr.id,operation:'verify'},other.cookie).then(r=>assert.equal(r.data.state,'processed'));check('Flutterwave mock checkout and verified refund');
 const paidTicketEvent=await record('festival-event',{capacity:3,price:2500,programme:'Ticket test',date:new Date(Date.now()+86400000).toISOString().slice(0,10),location:'Ile-Ife'},staff,'Ticketing integration event');
 await approve(paidTicketEvent);
 const vip=await record('festival-event',{capacity:2,price:5000,programme:'VIP entrance',eventRef:paidTicketEvent.id,ticketCategory:'VIP'},staff,'Ticketing integration event — VIP');await approve(vip);
 const eventList=await request('/api/hub/ticketing?view=events');assert.equal(eventList.data.events.find(e=>e.id===paidTicketEvent.id).categories.length,2);
 await request('/api/hub/ticketing?view=admin','GET',undefined,other.cookie,403);
 const ticketOrder=await purchase('paystack',vip,2);await request('/api/hub/payments','POST',{operation:'verify',reference:ticketOrder.reference},other.cookie);await request('/api/hub/payments','POST',{operation:'verify',reference:ticketOrder.reference},other.cookie);
 const myTickets=(await request('/api/hub/ticketing?view=my&reference='+ticketOrder.reference,'GET',undefined,other.cookie)).data.tickets;assert.equal(myTickets.length,2);assert.equal(new Set(myTickets.map(t=>t.code)).size,2);
 assert.equal((await request('/api/hub/ticketing?view=my&reference='+ticketOrder.reference,'GET',undefined,buyer.cookie)).data.tickets.length,0);
 const pdf=await fetch(base+'/api/hub/ticketing?format=pdf&ticket='+myTickets[0].id,{headers:{Cookie:other.cookie}});assert.equal(pdf.status,200);assert.equal(pdf.headers.get('content-type'),'application/pdf');assert(Buffer.from(await pdf.arrayBuffer()).subarray(0,5).equals(Buffer.from('%PDF-')));
 await request('/api/hub/ticketing?format=pdf&ticket='+myTickets[0].id,'GET',undefined,buyer.cookie,404);
 await request('/api/hub/ticketing','POST',{eventId:paidTicketEvent.id,code:myTickets[0].code},buyer.cookie,403);
 await request('/api/hub/ticketing','POST',{eventId:records['festival-event'].id,code:myTickets[0].code},admin.cookie,404);
 await request('/api/hub/ticketing','POST',{eventId:paidTicketEvent.id,code:myTickets[0].code},admin.cookie);
 await request('/api/hub/ticketing','POST',{eventId:paidTicketEvent.id,code:myTickets[0].code},admin.cookie,409);
 await request('/api/hub/refunds','POST',{reference:ticketOrder.reference,amount:10000,reason:'Refund after entry'},other.cookie,409);
 await request('/api/hub/ticketing','POST',{eventId:paidTicketEvent.id,code:myTickets[1].code},staff.cookie);
 const paidTicketOrder=await db.collection('hub_payments').findOne({reference:ticketOrder.reference});assert.equal(paidTicketOrder.fulfilment,'fulfilled');
 const ticketReport=(await request('/api/hub/ticketing?view=admin&event='+paidTicketEvent.id,'GET',undefined,admin.cookie)).data;assert.equal(ticketReport.counts.checked_in,2);
 const voidTickets=await db.collection('hub_event_tickets').find({paymentRef:flw.reference}).toArray();assert.equal(voidTickets.length,1);assert.equal(voidTickets[0].state,'void');
 check('Event category grouping, ticket issuance, PDF ownership, QR check-in, duplicate rejection, refund voiding and reports');
 const expiry=await record('product',{price:1200,stock:1,consent:true},buyer);await approve(expiry);const e=await purchase('paystack',expiry);
 await db.collection('hub_payments').updateOne({reference:e.reference},{$set:{reservationExpiresAt:new Date(0),nextCheckAt:new Date(0)}});
 await request('/api/hub/payments','POST',{operation:'reconcile',reference:e.reference},other.cookie).then(r=>assert.equal(r.data.state,'cancelled'));assert.equal((await db.collection('hub_records').findOne({id:expiry.id})).unitsCommitted,0);check('expired unpaid reservation release');
 const sub=await request('/api/hub/payments','POST',{provider:'paystack',recordId:records.promotion.id,targetRecordId:records.classified.id,recurring:true,recurringConsent:true},buyer.cookie);
 await request('/api/hub/payments','POST',{operation:'verify',reference:sub.data.reference},buyer.cookie);
 async function hook(event,data){const body={event,data};const sig=createHmac('sha512',secret).update(JSON.stringify(body)).digest('hex');return request('/api/hub/webhooks/paystack','POST',body,'',200,{'x-paystack-signature':sig});}
 await hook('subscription.create',{subscription_code:'SUB_test123'});await hook('invoice.update',{subscription:{subscription_code:'SUB_test123'},invoice_code:'INV_test',paid:true,status:'success',transaction:{reference:'renewal-test-01',status:'success'}});
 assert(await db.collection('hub_payments').findOne({reference:'renewal-test-01',state:'paid'}));
 const subs=(await request('/api/hub/subscriptions','GET',undefined,buyer.cookie)).data.subscriptions;await request('/api/hub/subscriptions','POST',{key:subs[0].key,operation:'cancel'},buyer.cookie).then(r=>assert.equal(r.data.state,'non-renewing'));check('Paystack recurring consent, verified renewal webhook and cancel');
 const notice=await record('notice',{severity:'Community'},staff,'Test community bulletin');await approve(notice);await request('/api/hub/notifications','POST',{email:true},buyer.cookie);
 await request('/api/hub/notifications','POST',{operation:'schedule',reference:notice.id},admin.cookie);await request('/api/hub/maintenance','GET',undefined,'',200,{Authorization:'Bearer '+cron});
 const queued=await db.collection('hub_notifications').findOne({ref:notice.id,recipientId:buyer.user.id,state:'accepted'});assert(queued);
 await request('/api/hub/maintenance','GET',undefined,'',200,{Authorization:'Bearer '+cron});assert.equal(await db.collection('hub_notifications').countDocuments({ref:notice.id,recipientId:buyer.user.id}),1);check('scheduled opt-in notification delivery and deduplication');
 const legacy={newsItems:[{id:'legacy-x',title:{en:'Actual historic notice'},body:{en:'Review me'},date:'2026-01-01'},{id:'demo-x',title:{en:'Demo: fake'}}],payments:[{id:'old-money',paymentRef:'legacy-payment',amount:5000,status:'SUCCESSFUL'}]};
 const preview=(await request('/api/hub/migration','POST',{source:'browser',operation:'preview',records:legacy},admin.cookie)).data;assert.equal(preview.candidates.length,2);await request('/api/hub/migration','POST',{source:'browser',operation:'import',records:legacy,keys:preview.candidates.map(c=>c.key),confirm:true},admin.cookie).then(r=>assert.equal(r.data.imported,2));assert.equal((await db.collection('hub_payments').countDocuments({reference:'legacy-payment'})),0);check('legacy migration excludes sample and historical unverifiable payment balances');
 await request('/api/hub/summary');
 const historyRecord=await record('quarter-history',{consent:true},staff,'Test heritage traditions');await approve(historyRecord);
 const ai=await request('/api/hub/assistant','POST',{question:'Test heritage traditions',language:'yo'});assert.equal(ai.data.mode,'ai');assert.equal(ai.data.answer,'Mock Groq grounded answer');assert(ai.data.sources.some(s=>s.title===historyRecord.title));
 const followup=await request('/api/hub/assistant','POST',{question:'Tell me more about it',history:[{question:'Test heritage traditions',answer:ai.data.answer}]});assert.equal(followup.data.mode,'ai');assert(followup.data.sources.some(s=>s.id===historyRecord.id));
 for(const question of ['Test heritage traditions provider-error','Test heritage traditions provider-network','Test heritage traditions provider-empty']){
   const fallback=await request('/api/hub/assistant','POST',{question});assert.equal(fallback.data.mode,'search');assert(fallback.data.sources.some(s=>s.title===historyRecord.title));
 }
 const absent=await request('/api/hub/assistant','POST',{question:'zzqnotfoundabcxyz'});assert.equal(absent.data.mode,'general');assert.deepEqual(absent.data.sources,[]);
 const official=await request('/api/hub/assistant','POST',{question:'Test community bulletin'});assert.equal(official.data.mode,'ai');assert(official.data.sources.some(s=>s.id===notice.id));
 const unverified=await request('/api/hub/assistant','POST',{question:'What is the current ticket price for zzqnotfoundabcxyz?'});assert.equal(unverified.data.mode,'web');assert(unverified.data.sources.some(s=>s.url==='https://example.org/ife-report'));
 const cmsAi=(await request('/api/admin/content','POST',{...cmsData,slug:'iyanma-integration-archive',status:'published',data:{...cmsData.data,title:{en:'Iyanma unique archive',yo:'Iyanma'}}},admin.cookie)).data.item;
 const appAi=await request('/api/hub/assistant','POST',{question:'Iyanma unique archive'});assert.equal(appAi.data.mode,'application');assert(appAi.data.sources.some(s=>s.url==='/content/'+cmsAi.slug));
 const restricted=await request('/api/hub/assistant','POST',{question:'artefact'});assert(!restricted.data.sources.some(s=>s.title===art.title));
 await request('/api/admin/ai','GET',undefined,'',401);await request('/api/admin/ai','GET',undefined,buyer.cookie,403);
 await request('/api/admin/ai','POST',undefined,buyer.cookie,403);
 const test=await request('/api/admin/ai','POST',undefined,admin.cookie);assert.equal(test.data.connected,true);
 const diagnostics=await request('/api/admin/ai','GET',undefined,admin.cookie);assert.equal(diagnostics.data.configured,true);assert(diagnostics.data.metrics.calls>0);assert(diagnostics.data.metrics.failures>0);assert(!JSON.stringify(diagnostics.data).includes('test-groq-secret'));
 assert.equal(await db.collection('hub_ai_usage').countDocuments({question:{$exists:true}}),0);
 check('Groq hybrid assistant, follow-ups, public-record grounding, official safeguards, errors and authorised diagnostics');

 await request('/hub/payments');await request('/marketplace');await request('/admin');check('public reports and page routes');
 console.log('ALL INTEGRATION TESTS PASSED');
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{if(server)server.kill();if(smtp)await new Promise(r=>smtp.close(r));if(client){await client.db(name).dropDatabase();await client.close();}if(dir)rmSync(dir,{recursive:true,force:true});});
