const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
function load(file,mocks={}){const mod={exports:{}};const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}});assert(!code.diagnostics.some(d=>d.category===ts.DiagnosticCategory.Error));new Function('require','module','exports',code.outputText)(k=>k in mocks?mocks[k]:require(k),mod,mod.exports);return mod.exports;}
const cms=load('lib/cms.ts'),calendar=load('lib/event-calendar.ts'),ex=load('lib/royal-experience.ts',{'./cms':cms,'./event-calendar':calendar});
for(const href of ['/content/royal-lineage','/hub/ticketing?event=abc-1','/hub/community?record=123','/hub/festival?record=xyz'])assert(ex.safeExperienceHref(href),href);
for(const href of ['//evil.com','https://evil.com','/admin','/api/auth/me','/content/%2e%2e','/hub/community?redirect=https://x.test','/hub/ticketing?event=a&to=evil','/hub/notifications','/hub/ticketing\\evil'])assert(!ex.safeExperienceHref(href),href);
assert.equal(ex.readMinutes(''),1);assert.equal(ex.readMinutes('word '.repeat(221)),2);
const event={id:'x',homepageTheme:true,categoryKey:'festival',date:'2026-12-28',endDate:'2026-12-30'};
assert.equal(ex.featuredFestival([event],'2026-12-29'),event);for(const row of [{...event,provisional:true},{...event,access:'members'},{...event,categoryKey:'community'},{...event,homepageTheme:false},{...event,date:'2026-02-30'}])assert.equal(ex.featuredFestival([row],'2026-12-29'),undefined);
assert.equal(ex.featuredFestival([event],'2026-12-31'),undefined);
assert.equal(ex.featuredFestival([event],'2026-12-27'),undefined);
assert.equal(ex.safeHeroVideo('/api/hub/media/abc-123'),'/api/hub/media/abc-123');assert.equal(ex.safeHeroVideo('https://example.test/drone.mp4'),'https://example.test/drone.mp4');assert.equal(ex.safeHeroVideo('javascript:alert(1)'),'');assert.equal(ex.safeHeroVideo('https://example.test/page'),'');
assert.deepEqual(ex.imageHotspots([{title:'Entrance',description:'An authorised note',x:0,y:100},{title:'bad',description:'bad',x:101,y:2},{title:'',description:'x',x:5,y:5}]).map(x=>x.title),['Entrance']);
assert.equal(ex.imageHotspots(Array.from({length:21},()=>({title:'A',description:'B',x:10,y:10}))).length,20);
assert.equal(cms.contentTemplates.eventItems.homepageTheme,false);assert.equal(cms.contentTemplates.eventItems.heroVideoUrl,'');assert.deepEqual(cms.contentTemplates.landmarks.hotspots,[]);
const profile=fs.readFileSync('app/api/account/experience/route.ts','utf8');
assert(profile.includes('actorFor(request)')&&profile.includes('sameOrigin(request)')&&profile.includes('col.findOne({_id:id})')&&profile.includes('col.updateOne({_id:id}'));
const editorial=fs.readFileSync('app/api/admin/editorial/route.ts','utf8');assert(editorial.includes('requireRole(req,adminRoles)')&&editorial.includes('canReadCms(r,null)')&&editorial.includes('Featured content changed'));
assert(!fs.existsSync('public/sw.js')&&!fs.existsSync('app/manifest.ts'));
console.log('PASS: valid public saved links, WAT festival date gating, private-content exclusions, media URL safety, bounded hotspot placement, reading times, authenticated owner-scoped account data and admin-only featured ordering.');
