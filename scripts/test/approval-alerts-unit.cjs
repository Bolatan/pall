const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
function load(file,mocks={}){
 const mod={exports:{}},out=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,esModuleInterop:true}});
 new Function('require','module','exports',out.outputText)(key=>key in mocks?mocks[key]:require(key),mod,mod.exports);
 return mod.exports;
}
const policy=load('lib/hub/approval-alerts.ts'),account=load('lib/auth/account-state.ts'),catalog=load('lib/hub/catalog.ts',{'./countries':load('lib/hub/countries.ts')});
const roles=policy.approvalRolesForKind(catalog.getKind('audience'));assert.deepEqual(roles,['SUPER_ADMIN','PALACE_ADMIN']);
assert(policy.approvalRolesForKind(catalog.getKind('classified')).includes('CONTENT_EDITOR'));
const users=[{_id:'submitter',role:'USER',isActive:true},{_id:'palace',role:'PALACE_ADMIN',isActive:true,email:'palace@test.example'},{_id:'super',role:'SUPER_ADMIN',isActive:true},{_id:'union',role:'UNION_OFFICER',isActive:true,email:'union@test.example'},{_id:'disabled',role:'PALACE_ADMIN',isActive:true,accountStatus:'disabled'},{_id:'inactive',role:'PALACE_ADMIN',isActive:false}];
const docs=[],sent=[];
function matches(doc,filter){
 return Object.entries(filter).every(([key,value])=>{
  const field=doc[key];
  if(value&&typeof value==='object'){if('$in'in value)return value.$in.includes(field??null);if('$nin'in value)return !value.$nin.includes(field);throw Error('Unexpected filter');}
  return Array.isArray(field)?field.includes(value):(field??null)===value;
 });
}
const db={collection(name){assert.equal(name,'hub_notifications');return {
 async bulkWrite(operations,options){assert.equal(options.session,'tx');for(const {updateOne:op} of operations)if(!docs.some(x=>matches(x,op.filter)))docs.push(structuredClone(op.update.$setOnInsert));},
 find(filter){return{sort(){return this},limit(){return this},async toArray(){return docs.filter(d=>matches(d,filter));}}},
 async countDocuments(filter){return docs.filter(d=>matches(d,filter)).length;},
 async updateMany(filter,change){for(const d of docs.filter(d=>matches(d,filter)))Object.assign(d,change.$set);}
};}};
const User={find(filter){return {select(){return this},session(s){assert.equal(s,'tx');return this},async lean(){return users.filter(u=>matches(u,filter))}}}};
class HttpError extends Error{constructor(status,message){super(message);this.status=status;}}
const alerts=load('lib/server/approval-alerts.ts',{'@/lib/models':{User},'@/lib/auth/account-state':account,'@/lib/hub/approval-alerts':policy,'./db':{database:async()=>db,HttpError},'./notifications':{deliverNotification:async id=>{sent.push(id);throw Error('SMTP unavailable');}}});
(async()=>{
 const actor={id:'submitter',role:'USER'},target={type:'record',id:'private-ref'},spec={target,label:'Audience / appointment request',roles,revision:'v1'};
 const ids=await alerts.queueApprovalAlerts(db,actor,spec,'tx');assert.equal(ids.length,2);assert.equal(docs.length,2);
 assert(docs.every(d=>['palace','super'].includes(d.recipientId)));
 assert.equal(docs.find(d=>d.recipientId==='super').state,'in_app');assert.equal(docs.find(d=>d.recipientId==='palace').state,'queued');
 assert.deepEqual(await alerts.queueApprovalAlerts(db,actor,spec,'tx'),ids);assert.equal(docs.length,2);
 await alerts.dispatchApprovalAlerts(ids);assert.equal(sent.length,2);assert.equal(docs.length,2);
 const palace={id:'palace',role:'PALACE_ADMIN'},superAdmin={id:'super',role:'SUPER_ADMIN'};
 let inbox=await alerts.approvalInbox(palace);assert.equal(inbox.unread,1);assert.equal(inbox.items[0].href,'/admin/operations/review?record=private-ref');
 assert(!Object.hasOwn(inbox.items[0],'recipientId'));assert(!Object.hasOwn(inbox.items[0],'body'));
 assert.equal((await alerts.approvalInbox({id:'palace',role:'USER'})).unread,0);
 assert.equal((await alerts.approvalInbox({id:'union',role:'UNION_OFFICER'})).unread,0);
 await alerts.readApprovalAlerts(palace,{id:docs.find(d=>d.recipientId==='super').id});assert.equal((await alerts.approvalInbox(palace)).unread,1);
 await alerts.readApprovalAlerts(palace,{all:true});assert.equal((await alerts.approvalInbox(palace)).unread,0);assert.equal((await alerts.approvalInbox(superAdmin)).unread,1);
 await alerts.queueApprovalAlerts(db,actor,{...spec,revision:'v2'},'tx');assert.equal((await alerts.approvalInbox(palace)).unread,1);assert.equal(docs.length,4);
 await assert.rejects(alerts.readApprovalAlerts(palace,{id:'bad'}),e=>e.status===400);
 const message=policy.approvalMessage(spec.label,target.id,'/admin/operations/review?record=private-ref','https://pall.test');
 const html=load('lib/hub/email-template.ts').renderEmailHtml(message.subject,message.body,{site:'https://pall.test'});
 assert(html.includes('Open moderation queue'));assert(html.includes('Pending approval'));assert(!policy.approvalMessage(spec.label,target.id,'/admin','http://evil.test').body.includes('http://'));
 for(const target of [{type:'cms',id:'id',section:'newsItems'},{type:'refund',id:'REF-1'},{type:'membership',id:'id'},{type:'newsletter',id:'id'}]){
  const href=policy.approvalReviewHref(target,'SUPER_ADMIN'),m=policy.approvalMessage('Test',target.id,href,'https://pall.test');
  assert(load('lib/hub/email-template.ts').renderEmailHtml(m.subject,m.body,{site:'https://pall.test'}).includes('href="https://pall.test'+href.replaceAll('&','&amp;')+'"'));
 }
 assert.equal(policy.approvalReviewHref({type:'action',id:'application',recordId:'listing'},'CONTENT_EDITOR'),'/hub/review?record=listing&action=application');
 console.log('PASS: permission-scoped active reviewers, disabled-account exclusion, transactional outbox, deduplication, in-app-only accounts, SMTP failure isolation, recipient-scoped unread updates, revision alerts, safe email links.');
})().catch(e=>{console.error(e);process.exitCode=1});
