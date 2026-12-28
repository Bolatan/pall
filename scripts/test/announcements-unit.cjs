const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
function load(file,mocks={}){const mod={exports:{}};const out=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,esModuleInterop:true}});new Function('require','module','exports',out.outputText)(key=>key in mocks?mocks[key]:require(key),mod,mod.exports);return mod.exports;}
const catalog=load('lib/hub/catalog.ts',{'./countries':load('lib/hub/countries.ts')});
const a=load('lib/announcements.ts',{'./hub/catalog':catalog});
const cms=load('lib/cms.ts');
class HttpError extends Error{constructor(status,message){super(message);this.status=status;}}
const b=load('lib/server/broadcast-content.ts',{'@/lib/cms':cms,'@/lib/hub/catalog':catalog,'@/lib/announcements':a,'./db':{HttpError}});
const id='1234567890abcdefabcdef12',user={_id:id,isActive:true,accountStatus:'enabled',membershipStatus:'APPROVED',quarter:catalog.traditionalQuarters[0],email:'member@example.test',phone:'+2348031234567'};
assert.equal(a.parseAudience({mode:'selected',userIds:[]}),null);
assert.equal(a.parseAudience({mode:'quarters',quarters:['not a quarter']}),null);
assert.deepEqual(a.parseAudience({mode:'selected',userIds:[id,id]}),{mode:'selected',userIds:[id]});
assert.equal(a.parseChannels({email:true,sms:true},true),null);
assert(a.canReceive(user,{email:true},{mode:'members'},'email'));
assert(!a.canReceive(user,{email:false},{mode:'all'},'email'));
assert(!a.canReceive({...user,isActive:false},{email:true},{mode:'all'},'email'));
assert(!a.canReceive(user,{email:true},{mode:'selected',userIds:['other']},'email'));
const row={id:'news:1',slug:'news-1',section:'newsItems',status:'published',sample:false,data:{title:{en:'Community story'},body:{en:'Published body'}},revision:1,updatedAt:'2026-12-28'};
for(const change of [{status:'draft'},{sample:true},{deleted:true},{data:{...row.data,access:'internal'}},{data:{...row.data,access:'members'}},{data:{...row.data,interview:true}}])assert.equal(b.cmsNewsletterEntry({...row,...change}),null);
const entry=b.cmsNewsletterEntry(row);assert(entry);assert.equal(entry.path,'/content/news-1');
const hub={id:'hub:1',kind:'notice',status:'approved',title:'Community notice',description:'Public update',fields:{},updatedAt:'2026-12-28'};
assert(b.hubNewsletterEntry(hub));assert.equal(b.hubNewsletterEntry({...hub,kind:'audience'}),null);assert.equal(b.hubNewsletterEntry({...hub,status:'pending'}),null);
let rows=[row];const db={collection:name=>({aggregate:()=>({toArray:async()=>name==='site_cms_items'?rows:[hub]}),find:()=>({toArray:async()=>name==='site_cms_items'?rows:[hub]})})};
(async()=>{const entries=await b.generateNewsletterEntries(db,5);assert.equal(entries.length,2);assert(await b.newsletterSourcesCurrent(db,entries));rows=[{...row,revision:2}];assert(!await b.newsletterSourcesCurrent(db,entries));rows=[{...row,status:'archived'}];assert(!await b.newsletterSourcesCurrent(db,entries));process.env.APP_BASE_URL='https://pall.test';const body=b.newsletterBody({intro:'Welcome',entries});assert.match(body,/## Community story/);assert.match(body,/https:\/\/pall.test\/hub\/notifications/);console.log('Announcement audience and newsletter safety tests passed.');})().catch(e=>{console.error(e);process.exitCode=1});

// Execute the real scoped dispatch and notification workers against an in-memory
// MongoDB/SMTP double. No real recipients or provider credentials are used.
(async()=>{
 const stores=new Map(),rows=name=>{if(!stores.has(name))stores.set(name,[]);return stores.get(name);};
 const match=(doc,filter={})=>Object.entries(filter).every(([k,v])=>{
  if(k==='$or')return v.some(x=>match(doc,x));
  const a=doc[k];
  if(v instanceof Date)return +a===+v;
  if(v&&typeof v==='object'){
   return Object.entries(v).every(([op,b])=>op==='$in'?b.includes(a):op==='$gt'?a>b:op==='$lt'?a<b:op==='$lte'?a<=b:op==='$exists'?(a!==undefined)===b:op==='$ne'?a!==b:false);
  }
  return a===v;
 });
 const apply=(doc,patch)=>{Object.assign(doc,patch.$set||{});for(const k of Object.keys(patch.$unset||{}))delete doc[k];return doc;};
 const query=input=>{let values=input;const q={sort(keys){const k=Object.keys(keys)[0];values=[...values].sort((a,b)=>a[k]>b[k]?keys[k]:a[k]<b[k]?-keys[k]:0);return q;},limit(n){values=values.slice(0,n);return q;},select(){return q;},async toArray(){return values.map(x=>({...x}));},async lean(){return values.map(x=>({...x}));}};return q;};
 const User={
  find:q=>query(rows('users').filter(x=>match(x,q))),
  findById:id=>({lean:async()=>rows('users').find(x=>x._id===id)||null})
 };
 const db={collection(name){const r=rows(name);return {
  insertOne:async doc=>{if(name==='hub_broadcast_jobs'&&r.some(x=>x.noticeRef===doc.noticeRef))throw Object.assign(new Error('duplicate'),{code:11000});r.push({...doc});return {insertedId:doc.id};},
  findOne:async q=>{const found=r.find(x=>match(x,q));return found?{...found}:null;},
  findOneAndUpdate:async(q,p)=>{const found=r.find(x=>match(x,q));return found?{...apply(found,p)}:null;},
  find:q=>query(r.filter(x=>match(x,q))),
  updateOne:async(q,p,o)=>{const found=r.find(x=>match(x,q));if(found){apply(found,p);return {modifiedCount:1,upsertedCount:0};}if(o?.upsert){r.push({...q,...p.$setOnInsert});return {modifiedCount:0,upsertedCount:1};}return {modifiedCount:0,upsertedCount:0};},
  updateMany:async(q,p)=>{for(const v of r.filter(x=>match(x,q)))apply(v,p);},
  countDocuments:async q=>r.filter(x=>match(x,q)).length,
  aggregate:pipeline=>({toArray:async()=>{
   const selected=r.filter(x=>match(x,pipeline[0].$match));
   if(name==='hub_preferences'){
    const eligible=selected.filter(pref=>a.canReceive(rows('users').find(u=>u._id===pref.userId),pref,{mode:'all'},'email'));
    return [{totals:[{people:eligible.length,email:eligible.length,sms:0}],rows:[]}];
   }
   const counts=new Map();for(const item of selected)counts.set(item.state,(counts.get(item.state)||0)+1);
   return [...counts].map(([_id,count])=>({_id,count}));
  }})
 };}};
 const testDb={database:async()=>db,HttpError,cleanText:(v,n)=>typeof v==='string'?v.trim().slice(0,n):'',validEmail:v=>typeof v==='string'&&v.includes('@'),validPhone:()=>false};
 const actors={admin:{id:'admin',role:'PALACE_ADMIN'},other:{id:'other',role:'PALACE_ADMIN'},member:{id:'member',role:'MEMBER'}};
 const auth={actorFor:async()=>actors.admin,rateLimit:async()=>{},audit:async()=>{}};
 const content=load('lib/server/broadcast-content.ts',{'@/lib/cms':cms,'@/lib/hub/catalog':catalog,'@/lib/announcements':a,'./db':testDb});
 const audience=load('lib/server/broadcast-audience.ts',{'@/lib/announcements':a,'./db':testDb});
 const sent=[],emailTemplate=load('lib/hub/email-template.ts');
 const oldEnv={};for(const key of ['SMTP_HOST','SMTP_USER','SMTP_PASSWORD','SMTP_FROM','APP_BASE_URL']){oldEnv[key]=process.env[key];process.env[key]=key==='APP_BASE_URL'?'https://pall.test':'test';}
 try{
  const notifications=load('lib/server/notifications.ts',{'@/lib/auth/account-state':load('lib/auth/account-state.ts'),'nodemailer':{createTransport:()=>({sendMail:async mail=>{sent.push(mail);return {accepted:[mail.to],messageId:'provider-'+sent.length};}})},'@/lib/hub/email-template':emailTemplate,'./db':testDb,'@/lib/models':{User},'@/lib/cms':cms,'./broadcast-content':content,'@/lib/announcements':a});
  const broadcasts=load('lib/server/broadcasts.ts',{'./db':testDb,'./auth':auth,'./notifications':notifications,'@/lib/announcements':a,'./broadcast-audience':audience,'./broadcast-content':content,'@/lib/models':{User}});
  const cmsRow={id:'news:send',slug:'send',section:'newsItems',status:'published',sample:false,data:{title:{en:'Community dispatch'},body:{en:'Published update'}},revision:1,updatedAt:'2026-12-28'};
  rows('site_cms_items').push(cmsRow);
  const entry=content.cmsNewsletterEntry(cmsRow);
  const newsletter=(id,status='approved',ownerId='admin')=>({id,ownerId,title:'Newsletter '+id,intro:'Community news',entries:[entry],status,revision:1});
  rows('hub_newsletters').push(newsletter('issue1'),newsletter('issue2'),newsletter('draft','draft'),newsletter('other-issue','approved','other'));
  for(let i=1;i<=11;i++){
   const id=i.toString(16).padStart(24,'0');
   rows('users').push({_id:id,isActive:i!==9,accountStatus:i===10?'disabled':'enabled',email:'recipient'+i+'@example.test',membershipStatus:'APPROVED'});
   rows('hub_preferences').push({userId:id,email:i!==11,sms:false});
  }
  // A separate due job/notification must never be delivered by Send now.
  rows('hub_notifications').push({id:'unrelated',jobId:'unrelated',state:'queued',nextAttemptAt:new Date(0),createdAt:new Date(0)});
  const payload={reference:'issue1',sourceType:'newsletter',expectedVersion:1,audience:{mode:'all'},channels:{email:true,sms:false},scheduledAt:'2099-01-01'};
  const expect=(f,status)=>assert.rejects(f,e=>e.status===status);
  await expect(()=>broadcasts.sendNewsletterNow(actors.member,payload),403);
  await expect(()=>broadcasts.sendNewsletterNow(actors.admin,{...payload,reference:'draft'}),404);
  await expect(()=>broadcasts.sendNewsletterNow(actors.admin,{...payload,reference:'other-issue'}),404);
  await expect(()=>broadcasts.sendNewsletterNow(actors.admin,{...payload,expectedVersion:0}),409);
  await expect(()=>broadcasts.sendNewsletterNow(actors.admin,{...payload,channels:{email:true,sms:true}}),400);
  const smtp=process.env.SMTP_HOST;delete process.env.SMTP_HOST;
  await expect(()=>broadcasts.sendNewsletterNow(actors.admin,payload),503);process.env.SMTP_HOST=smtp;
  assert.equal(rows('hub_broadcast_jobs').length,0);
  const first=await broadcasts.sendNewsletterNow(actors.admin,payload);
  assert.equal(first.estimatedRecipients,8);assert.equal(first.counts.accepted,6);assert.equal(first.counts.queued,2);assert(first.more);
  assert(new Date(first.scheduledAt)<=new Date());assert.equal(sent.length,6);assert.match(sent[0].html,/Community dispatch/);
  assert.equal(rows('hub_notifications').find(x=>x.id==='unrelated').state,'queued');
  await expect(()=>broadcasts.runNewsletterDeliveryNow(actors.other,first.id),404);
  await expect(()=>broadcasts.sendNewsletterNow(actors.admin,payload),409);
  // Opt out one of the previously queued recipients; the actual send rechecks consent.
  const queued=rows('hub_notifications').find(x=>x.jobId===first.id&&x.state==='queued');
  rows('hub_preferences').find(x=>x.userId===queued.recipientId).email=false;
  const rest=await broadcasts.runNewsletterDeliveryNow(actors.admin,first.id);
  assert.equal(rest.counts.accepted,7);assert.equal(rest.counts.skipped,1);assert(!rest.more);assert.equal(new Set(sent.map(m=>m.to)).size,7);
  await broadcasts.runNewsletterDeliveryNow(actors.admin,first.id);assert.equal(sent.length,7);
  const future=await broadcasts.scheduleBroadcast(actors.admin,{...payload,reference:'issue2',scheduledAt:new Date(Date.now()+3600000).toISOString()});
  assert.equal(sent.length,7);await expect(()=>broadcasts.runNewsletterDeliveryNow(actors.admin,future.id),409);
  const advanced=await broadcasts.runNewsletterDeliveryNow(actors.admin,future.id,true);
  assert.equal(advanced.counts.accepted,6);assert(advanced.more);
  // A story becoming private or archived prevents any further immediate sends.
  cmsRow.status='archived';
  await expect(()=>broadcasts.runNewsletterDeliveryNow(actors.admin,future.id),409);
  assert.equal(sent.length,13);
  assert.equal(rows('hub_notifications').find(x=>x.id==='unrelated').state,'queued');
  console.log('PASS: immediate approved newsletter delivery, scoped SMTP batches, audience/consent rechecks, ownership, provider configuration, duplicate prevention, scheduled-job acceleration and source withdrawal.');
 }finally{for(const [k,v] of Object.entries(oldEnv)){if(v===undefined)delete process.env[k];else process.env[k]=v;}}
})().catch(e=>{console.error(e);process.exitCode=1;});
