const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
function load(file,mocks={}){const mod={exports:{}};new Function('require','module','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}}).outputText)(key=>mocks[key]||require(key),mod,mod.exports);return mod.exports;}
const d=load('lib/event-discovery.ts',{'./event-calendar':load('lib/event-calendar.ts')}),today='2026-12-27';
const event=(description,title='Ile-Ife Science Conference')=>d.discoverEvent({title,description,url:'https://example.org/conference?utm_source=google'},today);
for(const [phrase,start,end] of [['25–26 January 2027','2027-01-25','2027-01-26'],['January 25-26, 2027','2027-01-25','2027-01-26'],['January 30 to February 2, 2027','2027-01-30','2027-02-02'],['January 28, 2027','2027-01-28',''],['2027-05-23','2027-05-23','']]){
 const r=event('Ile-Ife: '+phrase);assert(r,phrase);assert.equal(r.date,start);assert.equal(r.endDate,end);assert.equal(r.sourceVerified,false);assert.equal(r.rsvpEnabled,false);assert.equal(r.sourceUrl,'https://example.org/conference');
}
for(const [description,title] of [['Lagos, January 28, 2027','Lagos conference'],['Ile-Ife January 28','Ile-Ife conference'],['Ile-Ife 30 February 2027','Ile-Ife workshop'],['Ile-Ife January 25, 2026','Ile-Ife conference'],['Ile-Ife January 25, 2027','Upcoming events in Ile-Ife'],['Ile-Ife January 25, 2027 online only','Ile-Ife conference'],['Ile-Ife registration closes January 25, 2027','Ile-Ife conference'],['Ile-Ife January 25, 2027 and March 3, 2027','Ile-Ife conference']])assert.equal(event(description,title),null,description);
const r=event('Ile-Ife: 25 January 2027');
assert(d.sameDiscoveredEvent(r,{data:{sourceUrl:'https://example.org/conference?utm_campaign=a'}}));
assert(d.sameDiscoveredEvent(r,{title:'Ilé-Ifẹ̀ Science Conference 2027',fields:{date:'2027-01-25'}}));
assert(!d.sameDiscoveredEvent(r,{title:'Ilé-Ifẹ̀ Science Conference',fields:{date:'2027-05-25'}}));
console.log('PASS: event evidence, explicit future dates, ranges, rejection of ambiguous/non-local results, and duplicate detection.');
(async()=>{
 // Exercise the actual worker with deterministic search responses and mocked MongoDB.
 const upcoming=new Date(Date.now()+90*86400000).toISOString().slice(0,10);
 let enabled=true,lastScan=null,lease=null,queries=0;
 const items=[],hub=[];
 const db={collection(name){
  if(name==='site_cms_items'||name==='hub_records')return {find(){return {toArray:async()=>name==='site_cms_items'?items:hub};}};
  if(name==='site_cms_control')return {findOne:async()=>({lastScan}),updateOne:async(q,u)=>{lastScan=u.$set.lastScan;}};
  if(name==='hub_worker_leases')return {findOneAndUpdate:async(q,u)=>{if(!lease||lease.until>=new Date())return null;lease={...lease,...u.$set};return lease;},insertOne:async doc=>{if(lease)throw Object.assign(new Error('duplicate'),{code:11000});lease=doc;},updateOne:async(q,u)=>{if(lease?.token===q.token)lease={...lease,...u.$set};}};
  throw new Error(name);
 }};
 const google=load('lib/server/google-search.ts');
 const worker=load('lib/server/event-discovery.ts',{
  './cms':{cmsDatabase:async()=>db,insertDiscoveredEvent:async(db,data)=>{items.push({id:data.id,data,status:'pending_review'});return true;}},
  './google-search':{webSearchConfigured:()=>enabled,webSearchProviders:()=>enabled?['Tavily']:[],searchWeb:async(db,query)=>{assert(google.externalSearchQuery(query),'worker query must be allowed by provider privacy guard');queries++;return {ok:true,sources:[{title:'Ile-Ife Technology Workshop',description:'Ile-Ife event on '+upcoming,url:'https://example.org/upcoming-workshop'}]};}},
  '@/lib/event-discovery':d,'@/lib/event-references':{eventReferences:[],eventReferenceMatches:()=>false}
 });
 assert.equal((await worker.runEventDiscovery()).added,1);assert.equal(items.length,1);assert.equal(items[0].status,'pending_review');assert.equal(queries,3);
 assert.equal((await worker.runEventDiscovery()).duplicates,1);assert.equal(items.length,1);
 enabled=false;assert.equal((await worker.runEventDiscovery()).state,'not_configured');assert.equal(queries,6);assert.equal((await worker.eventDiscoveryStatus()).configured,false);assert.deepEqual((await worker.eventDiscoveryStatus()).providers,[]);
 console.log('PASS: daily worker, fixed privacy-safe search queries, shared lease, duplicate protection, review queue and explicit missing configuration.');
})().catch(e=>{console.error(e);process.exitCode=1;});
