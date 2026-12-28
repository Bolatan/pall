const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'../..');
function load(relative,mocks={}){
 const filename=path.join(root,relative),mod={exports:{}};
 const out=ts.transpileModule(fs.readFileSync(filename,'utf8'),{fileName:filename,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}});
 assert(!out.diagnostics.some(d=>d.category===ts.DiagnosticCategory.Error),relative);
 new Function('require','module','exports',out.outputText)(key=>key in mocks?mocks[key]:require(key),mod,mod.exports);return mod.exports;
}
const search=load('lib/site-search.ts');
const items=[{id:'1',title:'Ilé-Ifẹ̀ Òríkì',category:'Heritage',description:'Poetry',href:'/content/one'},{id:'2',title:'History',category:'Heritage',description:'Ile Ife oriki',href:'/content/two'}];
assert.equal(search.rankSearch(items,'ile ife oriki')[0].id,'1');
assert.equal(search.rankSearch(items,'no match').length,0);
assert.equal(search.rankSearch(items,'poetry history').length,0);
assert.equal(search.rankSearch(items,'history',1).length,1);
const calendar=load('lib/event-calendar.ts');
assert(calendar.isCalendarDate('2028-02-29'));assert(!calendar.isCalendarDate('2027-02-29'));assert(!calendar.isCalendarDate('2027-02-30'));assert(!calendar.isCalendarDate('2027-1-01'));
const cells=calendar.monthCells(2027,0,[{date:'2027-01-01',id:'1',title:'Festival'}]);assert.equal(cells.length,42);assert.equal(cells[0].date,'2026-12-27');assert.equal(cells.find(c=>c.date==='2027-01-01').events.length,1);
const quarters=load('lib/quarter-locations.ts');
const map=load('lib/explore-map.ts',{'./quarter-locations':quarters});
assert.equal(map.validCoordinates('',''),null);assert.equal(map.validCoordinates(0,0),null);assert.equal(map.validCoordinates(200,4),null);assert.equal(map.validCoordinates(undefined,4),null);
const fit=map.fitMapPoints([{latitude:7.49,longitude:4.55},{latitude:7.5,longitude:4.56}],720,430);assert(fit&&fit.zoom>=9&&fit.zoom<=16);assert(Math.abs(fit.center.longitude-4.555)<0.00001);
const point=map.validCoordinates(7.49,4.55);assert(point);for(const zoom of [9,13,18]){const projected=map.project(point.latitude,point.longitude,zoom),roundtrip=map.unproject(projected.x,projected.y,zoom);assert(Math.abs(roundtrip.latitude-point.latitude)<1e-9);assert(Math.abs(roundtrip.longitude-point.longitude)<1e-9);}
const media=load('lib/cms-media-editor.ts');const m=[{id:'1',mime:'image/jpeg'},{id:'2',mime:'video/mp4'},{id:'3',mime:'image/png'}];assert.deepEqual(media.mediaReorder(m,'1','3').map(x=>x.id),['2','3','1']);assert.deepEqual(media.mediaReorder(m,'unknown','1'),m);assert.equal(media.validateMediaBatch([{name:'ok.mp4',type:'video/mp4',size:20}],11),'');assert(media.validateMediaBatch([{name:'bad.svg',type:'image/svg+xml',size:10}],0));assert(media.validateMediaBatch([{name:'ok.jpg',type:'image/jpeg',size:4*1024*1024}],0));assert(media.validateMediaBatch([{name:'ok.jpg',type:'image/jpeg',size:10}],12));
const cms=load('lib/cms.ts'),mediaLib=load('lib/hub/media.ts');
const catalog=load('lib/hub/catalog.ts',{'./countries':load('lib/hub/countries.ts')});
const storefront=load('lib/server/storefronts.ts',{'@/lib/hub/catalog':catalog,'@/lib/product-media':load('lib/product-media.ts'),'./db':{},'@/lib/cms':cms,'@/lib/hub/media':mediaLib});
const record=(id,ownerId,status='approved')=>({id,ownerId,kind:'product',title:'Craft '+id,description:'description',status,fields:{price:5000,stock:5},unitsCommitted:2,attachments:[{id:'private-photo',private:true,mime:'image/jpeg'},{id:'public-photo',private:false,mime:'image/png'}]});
const products=[record('p1','private-owner-1'),record('p2','private-owner-1'),record('p3','private-owner-2'),record('p4','private-owner-2','pending')];
const profiles=[{kind:'vendor',status:'approved',ownerId:'private-owner-1',title:'Secret legal name',description:'Secret application',fields:{contact:'PRIVATE CONTACT',verification:'PRIVATE EVIDENCE',storefrontPublic:true,storefrontName:'Ifẹ̀ Crafts',storefrontCategory:'Crafts'}},{kind:'vendor',status:'approved',ownerId:'private-owner-2',fields:{storefrontPublic:false,storefrontName:'PRIVATE STORE NAME'}}];
const stores=storefront.buildStorefronts(products,profiles),json=JSON.stringify(stores);assert.equal(stores.length,2);assert.equal(stores.find(s=>s.name==='Ifẹ̀ Crafts').products.length,2);assert(!json.includes('private-owner'));assert(!json.includes('PRIVATE'));assert(!json.includes('Secret'));assert(!json.includes('private-photo'));assert(!json.includes('p4'));assert(json.includes('public-photo'));assert.equal(stores.find(s=>s.name==='Ifẹ̀ Crafts').products[0].available,3);
const featuredVideo={id:'video-cover',mime:'video/mp4',name:'Product demonstration',size:22,private:false};
const sampleProduct={...products[0],fields:{...products[0].fields,featuredMediaId:featuredVideo.id,quarter:'Iremo'},attachments:[...products[0].attachments,featuredVideo]};
const storeVideo=storefront.buildStorefronts([sampleProduct],profiles)[0].products[0];
assert.equal(storeVideo.featuredMediaId,'video-cover');assert.equal(storeVideo.media[0].id,'video-cover');assert.equal(storeVideo.quarter,'Iremo');assert(!storeVideo.media.some(m=>m.private));
const published=(r,a,k)=>!k.private&&r.status==='approved'&&(!k.restricted||r.fields.visibility==='public');
let queried=false;
const hubRows=[{id:'public',kind:'notice',title:'Ife festival',description:'Community update',status:'approved',fields:{}},{id:'private',kind:'audience',title:'Ife private',description:'secret',status:'approved',fields:{}},{id:'restricted',kind:'artefact',title:'Ife restricted',description:'secret',status:'approved',fields:{visibility:'restricted'}},{id:'pending',kind:'notice',title:'Ife pending',description:'secret',status:'pending',fields:{}}];
const site=load('lib/server/site-search.ts',{'@/lib/commerce-routes':load('lib/commerce-routes.ts'),'./db':{database:async()=>({collection:()=>({find:q=>{queried=q.status==='approved';return {sort(){return this},limit(){return this},async toArray(){return hubRows}}}})})},'./cms':{publicCmsContent:async(actor)=>{assert.equal(actor,undefined);return {newsItems:[{id:'news',cmsSlug:'news',title:{en:'Ife news'}}]}}},'@/lib/hub/catalog':catalog,'./hub':{publishedHubRecord:published},'@/lib/cms':cms,'@/lib/site-search':search,'@/lib/hub/ticketing':load('lib/hub/ticketing.ts'),'./storefronts':{storefronts:async()=>stores}});
(async()=>{const results=await site.publicSiteSearch('ife',40);assert(queried);assert(results.some(r=>r.id==='hub:public'));assert(results.some(r=>r.id==='cms:news'));assert(!results.some(r=>['hub:private','hub:restricted','hub:pending'].includes(r.id)));console.log('PASS: bilingual search ranking, public-only search, calendar leap dates and month cells, coordinate bounds and map projection, drag-and-drop ordering and size validation, storefront grouping and private-profile redaction.');})().catch(e=>{console.error(e);process.exit(1)});
const culture=load('lib/culture.ts',{'./cms':cms});
const family=[{id:'1',name:'A'},{id:'2',name:'B',parentName:'A'},{id:'3',name:'C'},{id:'4',name:'D',parentName:'unknown'}];
const tree=culture.lineageForest(family);assert(tree.hasRelationships);assert.deepEqual(tree.children('1').map(r=>r.id),['2']);assert.deepEqual(tree.roots.map(r=>r.id),['1','3','4']);
const cycle=culture.lineageForest([{id:'a',name:'A',parentName:'B'},{id:'b',name:'B',parentName:'A'}]);assert(!cycle.hasRelationships);assert.equal(cycle.roots.length,2);
const ambiguous=culture.lineageForest([{id:'a',name:'A'},{id:'b',name:'A'},{id:'c',name:'C',parentName:'A'}]);assert.equal(ambiguous.roots.length,3);
assert.deepEqual(culture.countdownParts('2027-01-01',Date.parse('2026-12-30T23:00:00Z')),{days:1,hours:0,minutes:0});assert.equal(culture.countdownParts('invalid',0),null);assert.equal(culture.countdownParts('2027-01-01',Date.parse('2027-01-01T00:00:00Z')),null);
const culturalAssets=culture.culturalMedia({audioUrl:'/api/hub/media/a',panoramaUrl:'javascript:alert(1)',virtualTourUrl:'https://example.test/tour',beforeImage:'/ife/palace.webp'});assert.equal(culturalAssets.audio,'/api/hub/media/a');assert.equal(culturalAssets.panorama,'');assert.equal(culturalAssets.tour,'https://example.test/tour');
assert.equal(cms.featuredNewsMedia({featuredMediaId:'audio'},[{id:'audio',mime:'audio/mpeg'},{id:'image',mime:'image/jpeg'}]).id,'image');
const culturalUploads=load('lib/cms-media-editor.ts');assert.equal(culturalUploads.validateMediaBatch([{name:'pronunciation.mp3',type:'audio/mpeg',size:50000}],0),'');assert(culturalUploads.validateMediaBatch([{name:'pronunciation.mp3',type:'audio/mpeg',size:31*1024*1024}],0));assert(cms.contentTemplates.landmarks.panoramaIs360===false);
console.log('PASS: explicit genealogy (including ambiguous names and cycles), Lagos event countdowns, approved media URL policy, optional 360° fields, audio upload validation and news featured-media protection.');

// A previously published Ilare profile without coordinates gets a sourced, labelled reference only.
const ilare=map.cmsMapLocation('quarters',{id:'ilare',name:{en:'Ilare Quarter'},coordinates:{lat:0,lng:0}});
assert.equal(ilare.latitude,7.48805);assert.equal(ilare.longitude,4.55887);assert(ilare.address.includes('Ilare Street'));assert(ilare.referenceNote.includes('not a surveyed quarter centre'));assert(ilare.referenceSource.startsWith('https://'));
const adminLocation=map.cmsMapLocation('quarters',{id:'ilare',coordinates:{lat:7.49,lng:4.55},mapQuery:'Admin specified location'});
assert.equal(adminLocation.latitude,7.49);assert.equal(adminLocation.address,'Admin specified location');assert.equal(adminLocation.referenceNote,undefined);
assert.equal(map.cmsMapLocation('quarters',{name:{en:'Ilare Quarter'},coordinates:{lat:0,lng:0}}).latitude,7.48805);
assert.equal(map.cmsMapLocation('quarters',{name:{yo:'Àdúgbò Ilare'}}).latitude,7.48805);
assert.equal(map.cmsMapLocation('landmarks',{name:{en:'Ilare Quarter'}}).latitude,null);
assert.equal(map.cmsMapLocation('quarters',{name:{en:'Moore Quarter'},mapQuery:'Moore, Ilé-Ifẹ̀'}).address,'Moore, Ilé-Ifẹ̀');
assert.equal(map.cmsMapLocation('quarters',{name:{en:'Unknown Quarter'}}).latitude,null);
assert.equal(quarters.quarterReferences.length,6);
for(const r of quarters.quarterReferences){
 const p=map.cmsMapLocation('quarters',{name:r.name,coordinates:{lat:0,lng:0}});
 assert.equal(p.latitude,r.coordinates.lat);assert.equal(p.longitude,r.coordinates.lng);assert(p.address);assert(p.referenceNote);assert(p.referenceSource.startsWith('https://'));
 const saved=map.cmsMapLocation('quarters',{id:r.id,coordinates:r.coordinates});
 assert.equal(saved.referenceNote,p.referenceNote);
 assert(r.description.en.length>90);assert(r.description.yo.length>90);
}
assert.equal(map.cmsMapLocation('quarters',{name:{en:'Iraye Quarter'}}).latitude,7.46249);
assert.equal(map.cmsMapLocation('quarters',{name:{en:'More Quarter'}}).latitude,7.49404);
console.log('PASS: six sourced quarter reference locations, CMS coordinate precedence, map query fallbacks, no guessed pins for other records.');

// Motion is an enhancement only: no pre-observer hidden state, capped stagger,
// private admin routes quiet, dynamic CMS content observed and removed nodes released.
const motion=load('lib/site-motion.ts');
for(const route of ['/','/palace','/community','/marketplace/vendors/abc','/hub/ticketing','/discover','/content/story'])assert(motion.publicMotionPath(route),route);
for(const route of ['/admin','/admin/content','/dashboard','/revenue/invoice','/login','/register','/forgot-password','/reset-password','/verify-otp'])assert(!motion.publicMotionPath(route),route);
assert.equal(motion.motionDelay(0),0);assert.equal(motion.motionDelay(99),180);assert.equal(motion.motionDelay(-1),0);
assert.equal(motion.preferredScrollBehavior(),'auto');assert.doesNotThrow(()=>motion.observeEditorialMotion({})());
let io,mo;
const oldIO=global.IntersectionObserver,oldMO=global.MutationObserver,oldWindow=global.window;
class Target{
 constructor(match=true){this.nodeType=1;this.match=match;this.children=[];this.classes=new Set();this.classList={contains:c=>this.classes.has(c),add:c=>this.classes.add(c)};this.style={setProperty:(k,v)=>{this[k]=v;}};}
 matches(){return this.match;}
 closest(){return this.off?this:null;}
 querySelectorAll(){return this.children.flatMap(n=>[...(n.match?[n]:[]),...n.querySelectorAll()]);}
 contains(el){return this===el||this.children.some(n=>n.contains(el));}
}
global.IntersectionObserver=class{constructor(cb){this.cb=cb;this.watched=new Set();io=this;}observe(el){this.watched.add(el);}unobserve(el){this.watched.delete(el);}disconnect(){this.closed=true;this.watched.clear();}};
global.MutationObserver=class{constructor(cb){this.cb=cb;mo=this;}observe(){}disconnect(){this.closed=true;}};
try{
 const container=new Target(false),a=new Target(),b=new Target(),off=new Target();off.off=true;b.previousElementSibling=a;container.children=[a,b,off];
 const stop=motion.observeEditorialMotion(container);
 assert(io.watched.has(a)&&io.watched.has(b)&&!io.watched.has(off));assert(!a.classes.size&&!b.classes.size);
 io.cb([{target:a,isIntersecting:false}]);assert(!a.classes.size);
 io.cb([{target:a,isIntersecting:true},{target:b,isIntersecting:true}]);assert(a.classes.has('ife-in-view')&&b.classes.has('ife-in-view'));assert.equal(b['--ife-motion-delay'],'45ms');assert.equal(io.watched.size,0);
 const c=new Target();container.children.push(c);mo.cb([{addedNodes:[c],removedNodes:[]}]);assert(io.watched.has(c));
 container.children=container.children.filter(el=>el!==c);mo.cb([{addedNodes:[],removedNodes:[c]}]);assert(!io.watched.has(c));
 container.children.push(c);mo.cb([{addedNodes:[c],removedNodes:[]}]);assert(io.watched.has(c));stop();assert(io.closed&&mo.closed);
 global.window={matchMedia:()=>({matches:true})};assert.equal(motion.preferredScrollBehavior(),'smooth');global.window={matchMedia:()=>({matches:false})};assert.equal(motion.preferredScrollBehavior(),'auto');
}finally{if(oldIO===undefined)delete global.IntersectionObserver;else global.IntersectionObserver=oldIO;if(oldMO===undefined)delete global.MutationObserver;else global.MutationObserver=oldMO;if(oldWindow===undefined)delete global.window;else global.window=oldWindow;}
const motionCss=fs.readFileSync(path.join(root,'app/motion.css'),'utf8');
assert(motionCss.includes('prefers-reduced-motion:reduce'));assert(motionCss.includes('prefers-reduced-motion:no-preference'));assert(!/\binfinite\b/.test(motionCss.replace(/\/\*[\s\S]*?\*\//g,'')));
assert(!/opacity:\s*0[;}]/.test(motionCss.match(/@keyframes ife-arrive\s*\{[\s\S]*?\n\}/)[0]));
console.log('PASS: progressive one-shot motion, bounded stagger, live CMS mutations, observer cleanup, private-route restraint and reduced-motion scroll behavior.');
const sharing=load('lib/event-sharing.ts',{'./event-calendar':calendar});
const event={title:'Ọlọ́jọ́ Festival, Ilé-Ifẹ̀',date:'2028-02-29',venue:'Palace; courtyard',time:'10 am',href:'/hub/ticketing?event=abc'};
const origin='https://ife.example',links=sharing.buildEventShare(event,origin);
const multi={...event,id:'multi',date:'2027-01-25',endDate:'2027-01-26',kind:'community'};
assert(calendar.eventOnDate(multi,'2027-01-26'));assert(!calendar.eventOnDate(multi,'2027-01-27'));
assert(calendar.monthCells(2027,0,[multi]).find(c=>c.date==='2027-01-26').events.length===1);
assert.equal(calendar.upcomingCalendarEvents([multi],'2027-01-26').length,1);
assert.equal(calendar.upcomingCalendarEvents([multi],'2027-01-27').length,0);
assert.equal(new URL(sharing.buildEventShare(multi,origin).calendar.google).searchParams.get('dates'),'20270125/20270127');
assert(sharing.eventCalendarFile(multi,origin).includes('DTEND;VALUE=DATE:20270127'));
assert.equal(links.link,origin+event.href);
assert.equal(new URL(links.calendar.google).searchParams.get('dates'),'20280229/20280301');
assert.equal(new URL(links.calendar.microsoft).searchParams.get('allday'),'true');
assert.equal(new URL(links.calendar.microsoft).searchParams.get('enddt'),'2028-03-01T00:00:00');
assert(new URL(links.whatsapp).searchParams.get('text').includes(links.link));
assert.equal(new URL(links.calendar.outlook).hostname,'outlook.live.com');
assert.equal(sharing.buildEventShare({...event,href:'//evil.test'},origin),null);
assert.equal(sharing.buildEventShare({...event,date:'2027-02-29'},origin).calendar,null);
assert.equal(sharing.eventCalendarFile({...event,date:''},origin),null);
const ics=sharing.eventCalendarFile(event,origin,new Date('2026-12-27T00:00:00Z'));
assert(ics.includes('DTSTART;VALUE=DATE:20280229\r\n'));assert(ics.includes('DTEND;VALUE=DATE:20280301\r\n'));assert(ics.includes('LOCATION:Palace\\; courtyard'));
assert(ics.includes('SUMMARY:Ọlọ́jọ́ Festival\\, Ilé-Ifẹ̀'));
assert(ics.split('\r\n').every(x=>Buffer.byteLength(x)<=75));
assert.deepEqual(catalog.traditionalQuarters,['Iremo','Okerewe','Moore','Ilode','Ilare','Iraye']);
for(const id of ['vacancy','scholarship','grant','classified','lost-found','product']){
 const fields=catalog.getKind(id).fields;assert.deepEqual(fields.find(f=>f.key==='quarter').options,catalog.traditionalQuarters);assert.equal(fields.find(f=>f.key==='quarter').type,'select');assert.equal(fields.find(f=>f.key==='location').label,'Location');assert.equal(fields.find(f=>f.key==='location').type,'text');
}
console.log('PASS: event calendar and WhatsApp links, public link safety, iCalendar export, six-quarter dropdowns and separate locations.');


// Run the actual tour component with deterministic hooks and a browser fullscreen
// stub; verify native entry, exit, viewport fallback and retained navigation.
{
 const cells=[],refs=[],effects=[],listeners=new Map();let si=0,ri=0,ei=0,requests=0,exits=0;
 const react={useState(initial){const n=si++;if(!(n in cells))cells[n]=initial;return [cells[n],v=>{cells[n]=typeof v==='function'?v(cells[n]):v;}];},useRef(initial){const n=ri++;return refs[n]||(refs[n]={current:initial});},useEffect(fn,deps){const n=ei++;if(!effects[n]||deps.some((d,i)=>d!==effects[n].deps[i])){effects[n]?.cleanup?.();effects[n]={deps,cleanup:fn()};}}};
 const node=(type,props)=>({type,props:props||{}}),jsx={jsx:node,jsxs:node,Fragment:'fragment'};
 const stubs=new Proxy({}, {get:(_,k)=>String(k)});
 const guide=load('components/landmark-guide.tsx',{'react':react,'react/jsx-runtime':jsx,'next/link':{default:'Link'},'@/components/icons':stubs,'@/components/ui/button':stubs,'@/components/ui/dialog':stubs,'@/components/cultural-media':stubs,'@/components/royal-portrait':stubs,'@/components/royal-experience':stubs,'@/lib/cms':cms,'@/lib/explore-map':map});
 const oldDocument=global.document;
 const doc={fullscreenEnabled:true,fullscreenElement:null,addEventListener:(k,fn)=>listeners.set(k,fn),removeEventListener:k=>listeners.delete(k),exitFullscreen(){exits++;this.fullscreenElement=null;listeners.get('fullscreenchange')?.();return Promise.resolve();}};
 const el={requestFullscreen(){requests++;doc.fullscreenElement=this;listeners.get('fullscreenchange')?.();return Promise.resolve();}};
 const render=()=>{si=ri=ei=0;return guide.LandmarkGuide({rows:[{id:'a',name:'Palace'},{id:'b',name:'Shrine'}]});};
 const walk=(n)=>!n||typeof n!=='object'?[]:Array.isArray(n)?n.flatMap(walk):[n,...walk(n.props?.children)];
 const find=(tree,type,match=()=>true)=>walk(tree).find(n=>n.type===type&&match(n.props));
 try{
  global.document=doc;let tree=render();refs[0].current=el;
  find(tree,'select').props.onChange({target:{value:'1'}});tree=render();
  find(tree,'Button',p=>p['aria-pressed']===false).props.onClick();tree=render();
  assert.equal(requests,1);assert(find(tree,'DialogContent').props.className.includes('!h-[100dvh]'));assert.equal(find(tree,'select').props.value,1);
  find(tree,'Button',p=>p['aria-pressed']===true).props.onClick();tree=render();
  assert.equal(exits,1);assert.equal(find(tree,'select').props.value,1);assert(!find(tree,'DialogContent').props.className.includes('!h-[100dvh]'));
  doc.fullscreenEnabled=false;find(tree,'Button',p=>p['aria-pressed']===false).props.onClick();tree=render();
  assert.equal(requests,1);assert(find(tree,'Button',p=>p['aria-pressed']===true));let prevented=false;
  find(tree,'DialogContent').props.onEscapeKeyDown({preventDefault(){prevented=true;}});tree=render();assert(prevented);assert(find(tree,'Button',p=>p['aria-pressed']===false));assert.equal(find(tree,'select').props.value,1);
  doc.fullscreenEnabled=true;find(tree,'Button',p=>p['aria-pressed']===false).props.onClick();doc.fullscreenElement=null;listeners.get('fullscreenchange')();tree=render();assert(find(tree,'Button',p=>p['aria-pressed']===false));
  find(tree,'Dialog').props.onOpenChange(false);tree=render();find(tree,'Dialog').props.onOpenChange(true);tree=render();assert.equal(find(tree,'select').props.value,0);
  effects.forEach(e=>e.cleanup?.());assert(!listeners.has('fullscreenchange'));
 }finally{if(oldDocument===undefined)delete global.document;else global.document=oldDocument;}
 console.log('PASS: native tour fullscreen, viewport fallback, Escape, selected-stop preservation and cleanup.');
}

// Compact submission rows: verify lazy detail mounting, accessibility, Lagos
// date display, retained detail tree after collapse and shared route wiring.
{
 const cells=[],effects=[];let si=0,ei=0;
 const react={
  useId:()=>':submission:',
  useState(initial){const i=si++;if(!(i in cells))cells[i]=initial;return [cells[i],v=>{cells[i]=typeof v==='function'?v(cells[i]):v;}]},
  useEffect(fn,deps){const i=ei++;if(!effects[i]||deps.some((d,j)=>d!==effects[i][j])){effects[i]=deps;fn();}}
 };
 const node=(type,props)=>({type,props:props||{}}),jsx={jsx:node,jsxs:node,Fragment:'fragment'};
 const {SubmissionDisclosure}=load('components/submission-disclosure.tsx',{'react':react,'react/jsx-runtime':jsx,'@/components/icons':{ChevronDown:'ChevronDown'}});
 const walk=n=>!n||typeof n!=='object'?[]:Array.isArray(n)?n.flatMap(walk):[n,...walk(n.props?.children)];
 const find=(tree,type,match=()=>true)=>walk(tree).find(n=>n.type===type&&match(n.props));
 let expanded=false;const details=node('article',{children:[node('img',{src:'/test.jpg'}),node('textarea',{defaultValue:'Draft note'})]});
 const render=(createdAt='2026-12-27T23:45:00Z')=>{si=ei=0;return SubmissionDisclosure({id:'row-1',title:'Ife product',category:'Products',status:'pending',createdAt,expanded,onToggle:()=>{expanded=!expanded},children:details})};
 let tree=render();const button=find(tree,'button'),panel=find(tree,'div',p=>p.id===':submission:');
 assert.equal(tree.props.id,'row-1');assert.equal(button.props['aria-expanded'],false);
 assert.equal(button.props['aria-controls'],panel.props.id);assert.equal(panel.props.hidden,true);
 assert(!find(tree,'img'));assert(!find(tree,'textarea'));assert.match(find(tree,'time').props.children,/28/);
 button.props.onClick();tree=render();assert.equal(find(tree,'button').props['aria-expanded'],true);
 assert.equal(find(tree,'div',p=>p.id===':submission:').props.hidden,false);assert(find(tree,'img'));assert(find(tree,'textarea'));
 find(tree,'button').props.onClick();tree=render();assert.equal(find(tree,'div',p=>p.id===':submission:').props.hidden,true);assert(find(tree,'textarea'));assert(!find(render('bad-date'),'time'));
 const source=fs.readFileSync(path.join(root,'components/hub-workspace.tsx'),'utf8');
 assert(source.includes('<Records key="mine" scope="mine" compactView/>'));
 assert(source.includes('<Records key="review" scope="review" compactView/>'));
 assert(source.includes('linkedRow=actionParam?\'action-\'+actionParam:recordParam'));
 assert(source.includes('inDisclosure={compactView}'));assert(source.includes("id={inDisclosure?undefined:record.id}"));
 console.log('PASS: collapsible submission and review rows, lazy media, retained details, accessible disclosure, Lagos dates, and shared route wiring.');
}

// Approved and consenting vendor names are displayed; private, pending, and
// internally flagged profile names must not leak through the storefront.
{
 const original=profiles[0],ownerProduct=products[0],oldId=storefront.buildStorefronts([ownerProduct],[original])[0].id;
 const renamed={...original,fields:{...original.fields,storefrontName:'  Aṣọ Òkè Ile-Ife  '}};
 const result=storefront.buildStorefronts([ownerProduct],[renamed])[0];
 assert.equal(result.name,'Aṣọ Òkè Ile-Ife');assert.equal(result.id,oldId);
 for(const profile of [
  {...renamed,status:'pending'},{...renamed,status:'rejected'},{...renamed,internal:true},{...renamed,interview:true},{...renamed,deleted:true},{...renamed,sample:true},
  {...renamed,fields:{...renamed.fields,storefrontPublic:false}},{...renamed,fields:{...renamed.fields,internal:true}},
  {...renamed,fields:{...renamed.fields,interview:true}},{...renamed,fields:{...renamed.fields,visibility:'restricted'}}
 ])assert.match(storefront.buildStorefronts([ownerProduct],[profile])[0].name,/^Local vendor · /);
 const workspace=fs.readFileSync(path.join(root,'components/hub-workspace.tsx'),'utf8');
 assert(workspace.includes('name="storefrontName"'));
 assert(workspace.includes('Publish my store name and storefront details after approval'));
 assert(workspace.includes('storefrontFieldKeys.includes(f.key)'));
 assert(workspace.includes('Edit store profile'));
 assert(workspace.includes('Register your store'));
 assert(workspace.includes('Save store profile for review'));
 assert(workspace.includes('Public storefront consent:'));
 const dashboard=fs.readFileSync(path.join(root,'components/vendor-dashboard.tsx'),'utf8');
 assert(dashboard.includes("['profile','Store profile',Store]"));
 console.log('PASS: user-selected names, stable storefront links, non-public profile filtering, dedicated store profile controls.');
}

// Store quarters are separately published with explicit consent; private registration
// quarters and existing combined address strings are never used to infer a public quarter.
{
 const legacy=profiles[0], ownerProduct=products[0];
 const approved={...legacy,fields:{...legacy.fields,location:'Private street address',quarter:'Iraye',storefrontLocation:'Market Road',storefrontQuarter:'Ilare'}};
 const visible=storefront.buildStorefronts([ownerProduct],[approved])[0];
 assert.equal(visible.location,'Market Road');assert.equal(visible.quarter,'Ilare');
 const hidden=storefront.buildStorefronts([ownerProduct],[{...approved,fields:{...approved.fields,storefrontPublic:false}}])[0];
 assert.equal(hidden.location,'');assert.equal(hidden.quarter,undefined);
 const unknown=storefront.buildStorefronts([ownerProduct],[{...approved,fields:{...approved.fields,storefrontQuarter:'Unknown'}}])[0];
 assert.equal(unknown.quarter,undefined);
 const old=storefront.buildStorefronts([ownerProduct],[{...approved,fields:{...approved.fields,storefrontLocation:'Market Road, Ilare Quarter',storefrontQuarter:undefined}}])[0];
 assert.equal(old.location,'Market Road, Ilare Quarter');assert.equal(old.quarter,undefined);
 assert(fs.readFileSync(path.join(root,'components/hub-workspace.tsx'),'utf8').includes('name="storefrontQuarter"'));
 assert(fs.readFileSync(path.join(root,'app/marketplace/vendors/page.tsx'),'utf8').includes('Quarter: {s.quarter}'));
 assert(fs.readFileSync(path.join(root,'app/marketplace/vendors/[id]/page.tsx'),'utf8').includes('Quarter: {store.quarter}'));
 console.log('PASS: separate storefront-quarter display, privacy, invalid-quarter protection and legacy addresses.');
}

{
 const ownerProduct=products[0],cover={id:'store-cover',mime:'image/png',name:'Front of shop',size:40,private:false},evidence={id:'secret-evidence',mime:'image/png',name:'Private licence',size:40,private:true};
 const profile={...profiles[0],attachments:[cover,evidence],fields:{...profiles[0].fields,storefrontImageId:cover.id}};
 const published=storefront.buildStorefronts([ownerProduct],[profile])[0];
 assert.equal(published.image,mediaLib.attachmentUrl(cover.id));assert(!JSON.stringify(published).includes('secret-evidence'));
 for(const unauthorized of [{...profile,status:'pending'},{...profile,fields:{...profile.fields,storefrontPublic:false}},{...profile,fields:{...profile.fields,storefrontImageId:evidence.id}},{...profile,fields:{...profile.fields,storefrontImageId:'unknown'}},{...profile,internal:true}])assert.equal(storefront.buildStorefronts([ownerProduct],[unauthorized])[0].image,undefined);
 console.log('PASS: explicit approved storefront cover, no accidental publication of verification images, and product-cover fallback.');
}
