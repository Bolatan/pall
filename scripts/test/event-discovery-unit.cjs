const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
function load(file,mocks={}){const mod={exports:{}};new Function('require','module','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}}).outputText)(key=>mocks[key]||require(key),mod,mod.exports);return mod.exports;}
const d=load('lib/event-discovery.ts',{'./event-calendar':load('lib/event-calendar.ts')}),today='2026-12-27';
const event=(description,title='Ile-Ife Science Conference')=>d.discoverEvent({title,description,url:'https://example.org/conference?utm_source=google'},today);
for(const [phrase,start,end] of [['25–26 January 2027','2027-01-25','2027-01-26'],['January 25-26, 2027','2027-01-25','2027-01-26'],['January 30 to February 2, 2027','2027-01-30','2027-02-02'],['January 28, 2027','2027-01-28',''],['2027-05-23','2027-05-23',''],['25/01/2027','2027-01-25',''],['25th of January 2027','2027-01-25',''],['25 January to 2 February 2027','2027-01-25','2027-02-02'],['2027-01-25 to 2027-01-27','2027-01-25','2027-01-27'],['Jan. 28, 2027','2027-01-28','']]){
 const r=event('Ile-Ife: '+phrase);assert(r,phrase);assert.equal(r.date,start);assert.equal(r.endDate,end);assert.equal(r.sourceVerified,false);assert.equal(r.rsvpEnabled,false);assert.equal(r.sourceUrl,'https://example.org/conference');
}
for(const [description,title] of [['Lagos, January 28, 2027','Lagos conference'],['Ile-Ife January 28','Ile-Ife conference'],['Ile-Ife 30 February 2027','Ile-Ife workshop'],['Ile-Ife January 25, 2026','Ile-Ife conference'],['Ile-Ife January 25, 2027','Upcoming events in Ile-Ife'],['Ile-Ife January 25, 2027 online only','Ile-Ife conference'],['Ile-Ife registration closes January 25, 2027','Ile-Ife conference'],['Ile-Ife January 25, 2027 and March 3, 2027','Ile-Ife conference']])assert.equal(event(description,title),null,description);
const source=(description,title='Ile-Ife Science Conference',url='https://example.org/conference')=>({title,description,url});
assert.equal(d.assessEvent(source('Ile-Ife January 28'),today).outcome,'needs_verification');
assert.equal(d.assessEvent(source('Ile-Ife January 28'),today).data.date,'');
assert.equal(d.assessEvent(source('Ile-Ife 02/03/2027'),today).reason,'ambiguous_date');
assert.equal(d.assessEvent(source('Ile-Ife January 25, 2026'),today).reason,'past_date');
assert.equal(d.assessEvent(source('Ile-Ife January 25, 2027 online only'),today).reason,'cancelled_or_online');
assert.equal(d.assessEvent(source('Obafemi Awolowo University workshop January 25, 2027','OAU Workshop','https://science.oauife.edu.ng/workshop'),today).outcome,'needs_verification');
const page=load('lib/server/event-source-page.ts',{'@/lib/event-discovery':d});
for(const ip of ['127.0.0.1','10.1.2.3','169.254.169.254','192.168.0.1','172.16.0.1','100.64.0.1','0.0.0.0','192.0.2.1','198.18.1.1','224.0.0.1','::1','::ffff:127.0.0.1'])assert.equal(page.publicIPv4(ip),false,ip);
assert.equal(page.publicIPv4('8.8.8.8'),true);
for(const u of ['http://example.org','https://127.0.0.1','https://2130706433','https://[::1]','https://pall-rouge.vercel.app/private','https://localhost','https://host.internal','https://example.org:8080','https://name:pass@example.org'])assert.equal(page.safeEventPageUrl(u),null,u);
assert(page.safeEventPageUrl('https://example.org/event'));
const markup='<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':'Event',name:'Ile-Ife Science Conference',startDate:'2027-01-25T09:00:00+01:00',endDate:'2027-01-26',location:{name:'Conference Centre',address:{addressLocality:'Ile-Ife',addressRegion:'Osun'}},organizer:{name:'Conference committee'},description:'Annual science conference'})+'</script>';
const enriched=page.enrichEventSource(source('Ile-Ife event, date to come'),markup),checked=d.assessEvent(enriched,today);
assert.equal(checked.outcome,'eligible');assert.equal(checked.data.date,'2027-01-25');assert.equal(checked.data.endDate,'2027-01-26');assert(checked.data.location.en.includes('Conference Centre'));assert.equal(checked.data.organizer,'Conference committee');assert.equal(checked.data.sourceVerified,false);
assert.equal(d.assessEvent(page.enrichEventSource(source('Ile-Ife January 28, 2027'),markup),today).reason,'conflicting_date');
assert.equal(d.assessEvent(page.enrichEventSource(source('Ile-Ife date to come'),'<h1>Ile-Ife Science Conference</h1><article>Event date: January 25, 2027</article><footer>January 30, 2027</footer>'),today).data.date,'2027-01-25');
assert.equal(d.assessEvent(page.enrichEventSource(source('Ile-Ife date to come'),'<h1>Unrelated webpage</h1><article>January 25, 2027</article>'),today).outcome,'needs_verification');
const r=event('Ile-Ife: 25 January 2027');
assert(d.sameDiscoveredEvent(r,{data:{sourceUrl:'https://example.org/conference?utm_campaign=a'}}));
assert(d.sameDiscoveredEvent(r,{title:'Ilé-Ifẹ̀ Science Conference 2027',fields:{date:'2027-01-25'}}));
assert(!d.sameDiscoveredEvent(r,{title:'Ilé-Ifẹ̀ Science Conference',fields:{date:'2027-05-25'}}));
console.log('PASS: event evidence, explicit future dates, ranges, rejection of ambiguous/non-local results, and duplicate detection.');
(async()=>{
 // Verify the transport uses the checked public IP and never follows unsafe DNS or redirects.
 const {EventEmitter}=require('node:events');let transportCalls=0,redirectTo='',dnsAddress='8.8.8.8';
 const transport=load('lib/server/event-source-page.ts',{'@/lib/event-discovery':d,'node:dns/promises':{lookup:async()=>[{address:dnsAddress,family:4}]},'node:https':{request:(opts,callback)=>{
  transportCalls++;assert.equal(opts.hostname,'8.8.8.8');assert.equal(opts.servername,'example.org');assert.equal(opts.headers.Host,'example.org');assert.equal(opts.agent,false);assert.equal(opts.method,'GET');
  const req=new EventEmitter();req.destroy=()=>{};req.end=()=>queueMicrotask(()=>{const res=new EventEmitter();res.destroy=()=>{};res.statusCode=redirectTo?302:200;res.headers=redirectTo?{location:redirectTo}:{'content-type':'text/html'};callback(res);if(!redirectTo){res.emit('data',Buffer.from(markup));res.emit('end');}});return req;
 }}});
 const pageSource=source('Ile-Ife event, date to come');
 assert.equal((await transport.fetchEventPage(pageSource)).state,'enriched');assert.equal(transportCalls,1);
 dnsAddress='169.254.169.254';assert.equal((await transport.fetchEventPage(pageSource)).state,'blocked');assert.equal(transportCalls,1);
 dnsAddress='8.8.8.8';redirectTo='https://127.0.0.1/private';assert.equal((await transport.fetchEventPage(pageSource)).state,'blocked');assert.equal(transportCalls,2);
 // Exercise the actual manual API: five attempts per administrator per 60-minute bucket.
 const rateCalls=[],scanCalls=[];
 const endpoint=load('app/api/admin/events/discovery/route.ts',{
  'next/server':{NextResponse:{json:(value,opts)=>({value,opts})}},
  '@/lib/server/auth':{adminRoles:['SUPER_ADMIN'],requireRole:async()=>({id:'test-admin'}),rateLimit:async(...args)=>{rateCalls.push(args);if(rateCalls.length>5)throw Object.assign(Error('Too many attempts.'),{status:429});}},
  '@/lib/server/db':{sameOrigin:()=>{},failure:e=>({status:e.status})},
  '@/lib/server/event-discovery':{eventDiscoveryStatus:async()=>({configured:true}),runEventDiscovery:async()=>{scanCalls.push(1);return {state:'completed'};}}
 });
 for(let i=0;i<5;i++)assert.equal((await endpoint.POST({})).value.state,'completed');
 assert.equal((await endpoint.POST({})).status,429);assert.equal(scanCalls.length,5);
 assert(rateCalls.every(args=>JSON.stringify(args)===JSON.stringify(['event-discovery:test-admin',5,60])));
 // Exercise the actual worker with deterministic search responses and mocked MongoDB.
 const upcoming=new Date(Date.now()+90*86400000).toISOString().slice(0,10);
 let enabled=true,lastScan=null,lease=null,queries=0,pageChecks=0;
 const items=[],hub=[];
 const db={collection(name){
  if(name==='site_cms_items'||name==='hub_records')return {find(){return {toArray:async()=>name==='site_cms_items'?items:hub};}};
  if(name==='site_cms_control')return {findOne:async()=>({lastScan}),updateOne:async(q,u)=>{lastScan=u.$set.lastScan;}};
  if(name==='hub_worker_leases')return {findOneAndUpdate:async(q,u)=>{if(!lease||lease.until>=new Date())return null;lease={...lease,...u.$set};return lease;},insertOne:async doc=>{if(lease)throw Object.assign(new Error('duplicate'),{code:11000});lease=doc;},updateOne:async(q,u)=>{if(lease?.token===q.token)lease={...lease,...u.$set};}};
  throw new Error(name);
 }};
 const google=load('lib/server/google-search.ts');
 const worker=load('lib/server/event-discovery.ts',{
  './cms':{cmsDatabase:async()=>db,refreshDiscoveredEventReview:async()=>false,insertDiscoveredEvent:async(db,data)=>{items.push({id:data.id,data,status:'pending_review'});return true;}},
  './google-search':{webSearchConfigured:()=>enabled,webSearchProviders:()=>enabled?['Tavily']:[],searchWeb:async(db,query)=>{assert(google.externalSearchQuery(query),'worker query must be allowed by provider privacy guard');queries++;return {ok:true,sources:[{title:'Ile-Ife Technology Workshop',description:'Ile-Ife event date to confirm',url:'https://example.org/upcoming-workshop'},{title:'Ile-Ife Cultural Symposium',description:'Ile-Ife forthcoming symposium date to be announced',url:'https://example.org/symposium'},{title:'Lagos Concert',description:'Lagos concert '+upcoming,url:'https://example.org/lagos'}]};}},
  './event-source-page':{fetchEventPage:async source=>{pageChecks++;return {source:source.url.endsWith('upcoming-workshop')?{...source,pageEvidence:'Ile-Ife event on '+upcoming}:source,state:'enriched'};}},
  '@/lib/event-discovery':d,'@/lib/event-references':{eventReferences:[],eventReferenceMatches:()=>false}
 });
 const first=await worker.runEventDiscovery();assert.equal(first.added,1);assert.equal(first.needsVerification,1);assert.equal(first.skipped,1);assert.equal(first.sourcesFound,3);assert.equal(items.length,2);assert(items.every(x=>x.status==='pending_review'&&!x.data.sourceVerified));assert.equal(items.find(x=>x.data.discoveryNeedsVerification).data.date,'');assert.equal(queries,6);assert.equal(first.pageChecks,3);assert.equal(first.sources.find(x=>x.outcome==='rejected').reason,'non_local');
 assert.equal((await worker.runEventDiscovery()).duplicates,2);assert.equal(items.length,2);
 enabled=false;assert.equal((await worker.runEventDiscovery()).state,'not_configured');assert.equal(queries,12);assert.equal((await worker.eventDiscoveryStatus()).configured,false);assert.deepEqual((await worker.eventDiscoveryStatus()).providers,[]);
 console.log('PASS: daily worker, fixed privacy-safe search queries, shared lease, duplicate protection, review queue and explicit missing configuration.');
})().catch(e=>{console.error(e);process.exitCode=1;});
