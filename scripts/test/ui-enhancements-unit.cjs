const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'../..');
function load(relative,mocks={}){
 const filename=path.join(root,relative),mod={exports:{}};
 const out=ts.transpileModule(fs.readFileSync(filename,'utf8'),{fileName:filename,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}});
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
const storefront=load('lib/server/storefronts.ts',{'./db':{},'@/lib/cms':cms,'@/lib/hub/media':mediaLib});
const record=(id,ownerId,status='approved')=>({id,ownerId,kind:'product',title:'Craft '+id,description:'description',status,fields:{price:5000,stock:5},unitsCommitted:2,attachments:[{id:'private-photo',private:true,mime:'image/jpeg'},{id:'public-photo',private:false,mime:'image/png'}]});
const products=[record('p1','private-owner-1'),record('p2','private-owner-1'),record('p3','private-owner-2'),record('p4','private-owner-2','pending')];
const profiles=[{kind:'vendor',status:'approved',ownerId:'private-owner-1',title:'Secret legal name',description:'Secret application',fields:{contact:'PRIVATE CONTACT',verification:'PRIVATE EVIDENCE',storefrontPublic:true,storefrontName:'Ifẹ̀ Crafts',storefrontCategory:'Crafts'}},{kind:'vendor',status:'approved',ownerId:'private-owner-2',fields:{storefrontPublic:false,storefrontName:'PRIVATE STORE NAME'}}];
const stores=storefront.buildStorefronts(products,profiles),json=JSON.stringify(stores);assert.equal(stores.length,2);assert.equal(stores.find(s=>s.name==='Ifẹ̀ Crafts').products.length,2);assert(!json.includes('private-owner'));assert(!json.includes('PRIVATE'));assert(!json.includes('Secret'));assert(!json.includes('private-photo'));assert(!json.includes('p4'));assert(json.includes('public-photo'));assert.equal(stores.find(s=>s.name==='Ifẹ̀ Crafts').products[0].available,3);
const catalog=load('lib/hub/catalog.ts');
const published=(r,a,k)=>!k.private&&r.status==='approved'&&(!k.restricted||r.fields.visibility==='public');
let queried=false;
const hubRows=[{id:'public',kind:'notice',title:'Ife festival',description:'Community update',status:'approved',fields:{}},{id:'private',kind:'audience',title:'Ife private',description:'secret',status:'approved',fields:{}},{id:'restricted',kind:'artefact',title:'Ife restricted',description:'secret',status:'approved',fields:{visibility:'restricted'}},{id:'pending',kind:'notice',title:'Ife pending',description:'secret',status:'pending',fields:{}}];
const site=load('lib/server/site-search.ts',{'./db':{database:async()=>({collection:()=>({find:q=>{queried=q.status==='approved';return {sort(){return this},limit(){return this},async toArray(){return hubRows}}}})})},'./cms':{publicCmsContent:async(actor)=>{assert.equal(actor,undefined);return {newsItems:[{id:'news',cmsSlug:'news',title:{en:'Ife news'}}]}}},'@/lib/hub/catalog':catalog,'./hub':{publishedHubRecord:published},'@/lib/cms':cms,'@/lib/site-search':search,'@/lib/hub/ticketing':load('lib/hub/ticketing.ts'),'./storefronts':{storefronts:async()=>stores}});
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
