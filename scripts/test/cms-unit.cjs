const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'../..');
function load(relative,mocks={}){
 const filename=path.join(root,relative),mod={exports:{}};
 const output=ts.transpileModule(fs.readFileSync(filename,'utf8'),{fileName:filename,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,esModuleInterop:true}});
 assert(!output.diagnostics.some(d=>d.category===ts.DiagnosticCategory.Error),relative);
 new Function('require','module','exports',output.outputText)(key=>key in mocks?mocks[key]:require(key),mod,mod.exports);return mod.exports;
}
const policy=load('lib/cms.ts');
const oldTitle='His Imperial Majesty',newTitle='Arole Odua; Olofin Adimula';
assert.equal(policy.normalizeRoyalHonorific(oldTitle+' and HIS IMPERIAL MAJESTY'),newTitle+' and '+newTitle);
assert.equal(policy.normalizeRoyalHonorific(newTitle),newTitle);
assert.equal(policy.sanitizeRichText('<p><b>His</b>&nbsp;Imperial Majesty</p>'),'<p><b>'+newTitle+'</b></p>');
const titleData={title:{en:oldTitle,yo:'Ọọ̀ni'},note:'Welcome '+oldTitle,id:oldTitle,sourceUrl:'https://example.com/His%20Imperial%20Majesty',updates:[{description:oldTitle}]};
assert.deepEqual(policy.normalizeCmsEditorial(titleData),{...titleData,title:{en:newTitle,yo:'Ọọ̀ni'},note:'Welcome '+newTitle,updates:[{description:newTitle}]});
assert.equal(titleData.title.en,oldTitle);
assert.equal(policy.itemTitle(titleData),newTitle);
assert.equal(policy.slugify('Ilé-Ifẹ̀ heritage'),'ile-ife-heritage');
assert.equal(policy.cmsVisible({status:'draft',data:{}}),false);
assert.equal(policy.cmsVisible({status:'scheduled',data:{}}),false);
assert.equal(policy.cmsVisible({status:'published',data:{access:'members'}},false),false);
assert.equal(policy.cmsVisible({status:'published',data:{access:'members'}},true),true);
assert.equal(policy.cmsVisible({status:'published',data:{access:'restricted'}},true),false);
assert.equal(policy.cmsVisible({status:'published',data:{},deleted:true}),false);
assert.equal(policy.cmsVisible({status:'published',data:{},sample:true}),false);
assert.equal(policy.cmsVisible({status:'published',data:{access:'public',internal:true}}),false);
assert.equal(policy.cmsVisible({status:'published',data:{access:'public',interview:true}}),false);
assert.equal(policy.cmsVisible({status:'published',data:{},internal:true}),false);
assert.equal(policy.legacyStatus('vendors',{approved:false}),'pending_review');
assert.equal(policy.legacyStatus('businesses',{approved:false,status:'archived'}),'archived');
assert.equal(policy.legacyStatus('newsItems',{status:'scheduled'}),'pending_review');
assert.equal(policy.legacyStatus('campaigns',{status:'active'}),'published');
assert.equal(policy.legacyStatus('heritageItems',{status:'pending_review'}),'pending_review');
const sanitized=policy.sanitizeRichText('<h2 onclick="evil()">Title</h2><img src=x onerror=evil()><script>evil()</script><ul><li><em>Yorùbá</em></li></ul>');
assert.equal(sanitized,'<h2>Title</h2><ul><li><em>Yorùbá</em></li></ul>');assert(!policy.safeMediaUrl('javascript:alert(1)'));assert(!policy.safeMediaUrl('//evil.test/image'));assert(policy.safeMediaUrl('/ife/palace.webp'));
const theme=load('lib/ife-theme.ts'),data=load('lib/data.ts',{'./ife-theme':theme}),community=load('lib/community-store.ts',{'./data':data}),market=load('lib/marketplace-store.ts',{'./data':data,'./ife-theme':theme});
const cfg=load('lib/content.ts',{'@/lib/data':data,'@/lib/community-store':community,'@/lib/marketplace-store':market});
assert.equal(Object.keys(cfg.contentSeeds).length,23);assert(cfg.contentSeeds.royalLineage.every(x=>x.id));assert(cfg.isContentAdmin('SUPER_ADMIN'));assert(!cfg.isContentAdmin('CONTENT_EDITOR'));assert(!cfg.isContentAdmin('CHIEF'));
const clone=x=>structuredClone(x),tables={site_content:[{key:'newsItems',items:[{id:'real-editorial',title:{en:'Existing saved article',yo:''},body:{en:'Existing body',yo:''},status:'published'}],updatedBy:'legacy-admin',updatedAt:new Date()}],hub_preferences:[{userId:'member',email:true}],hub_media:[],hub_notifications:[]};
function match(row,q){return Object.entries(q).every(([k,v])=>{if(k==='$or')return v.some(x=>match(row,x));const a=k.split('.').reduce((v,key)=>v?.[key],row);if(v&&typeof v==='object'&&!Array.isArray(v)){return Object.entries(v).every(([op,b])=>op==='$ne'?a!==b:op==='$in'?b.includes(a):op==='$lte'?a!==undefined&&a<=b:op==='$gt'?a>b:op==='$exists'?(a!==undefined)===b:op==='$regex'?new RegExp(b,v.$options||'').test(a):op==='$options'?true:false);}return a===v;});}
function apply(row,u){if(u.$set)Object.assign(row,clone(u.$set));if(u.$unset)for(const k of Object.keys(u.$unset))delete row[k];if(u.$inc)for(const [k,v] of Object.entries(u.$inc))row[k]=(row[k]||0)+v;if(u.$push)for(const [k,v] of Object.entries(u.$push))row[k]=[...(row[k]||[]),...v.$each].slice(v.$slice);}
const db={collection(name){const table=tables[name]||=([]);const api={
 find(q={}){let list=table.filter(r=>match(r,q)).map(clone);return {sort(){return this;},limit(n){list=list.slice(0,n);return this;},skip(n){list=list.slice(n);return this;},async toArray(){return list;}};},
 aggregate(){return {async toArray(){return [];}};},
 async countDocuments(q){return table.filter(r=>match(r,q)).length;},
 async findOne(q){return clone(table.find(r=>match(r,q))||null);},
 async updateOne(q,u,opts={}){const row=table.find(r=>match(r,q));if(row){apply(row,u);return {modifiedCount:1,matchedCount:1,upsertedCount:0};}if(opts.upsert){const next={...q,...clone(u.$setOnInsert||{}),...clone(u.$set||{})};table.push(next);return {modifiedCount:0,matchedCount:0,upsertedCount:1};}return {modifiedCount:0,matchedCount:0,upsertedCount:0};},
 async bulkWrite(ops){for(const {updateOne:o} of ops)await api.updateOne(o.filter,o.update,{upsert:o.upsert});},
 async insertOne(row){table.push(clone(row));return {insertedId:row.id};},
 async replaceOne(q,row){const idx=table.findIndex(r=>match(r,q));if(idx<0)return {modifiedCount:0};table[idx]=clone(row);return {modifiedCount:1};}
};return api;}};
class HttpError extends Error{constructor(status,msg){super(msg);this.status=status;}}
const categoryService=load('lib/server/business-categories.ts',{'./db':{database:async()=>db,HttpError},'@/lib/business-categories':load('lib/business-categories.ts')});
const quarterReferences=load('lib/quarter-locations.ts');
const map=load('lib/explore-map.ts',{'./quarter-locations':quarterReferences});
const royal=load('lib/royal-lineage-references.ts');
const landmarks=load('lib/landmark-references.ts');
const photos=load('lib/reference-photos.ts'),heritageRefs=load('lib/heritage-references.ts',{'./reference-photos':photos}),eventRefs=load('lib/event-references.ts',{'./reference-photos':photos}),calendar=load('lib/event-calendar.ts'),discovery=load('lib/event-discovery.ts',{'./event-calendar':calendar});
const marketRefs=load('lib/marketplace-references.ts',{'./reference-photos':photos,'./business-categories':load('lib/business-categories.ts')});
const chiefRefs=load('lib/chief-references.ts');
const palaceRefs=load('lib/palace-statement-references.ts');
const departmentRefs=load('lib/palace-departments.ts');
const seedPhoto=name=>load('lib/server/seed-assets/oauthc-'+name+'.ts').default;
const oauthc=load('lib/server/ooni-oauthc-release.ts',{'@/lib/hub/media':load('lib/hub/media.ts'),'./seed-assets/oauthc-cover':{__esModule:true,default:seedPhoto('cover')},'./seed-assets/oauthc-meeting':{__esModule:true,default:seedPhoto('meeting')},'./seed-assets/oauthc-audience':{__esModule:true,default:seedPhoto('audience')}});
const showcaseRefs=load('lib/ife-showcase-references.ts'),placement=load('lib/chief-placement.ts');
const experience=load('lib/royal-experience.ts',{'./cms':policy,'./event-calendar':calendar});
const cmsMocks={'@/lib/hub/catalog':load('lib/hub/catalog.ts',{'./countries':load('lib/hub/countries.ts')}),'@/lib/commerce-routes':load('lib/commerce-routes.ts'),'./approval-alerts':{notifyApproval:async()=>{}},'@/lib/royal-experience':experience,'@/lib/chief-references':chiefRefs,'@/lib/palace-statement-references':palaceRefs,'@/lib/ife-showcase-references':showcaseRefs,'@/lib/palace-departments':departmentRefs,'./ooni-oauthc-release':oauthc,'@/lib/marketplace-references':marketRefs,'@/lib/reference-photos':photos,'@/lib/heritage-references':heritageRefs,'@/lib/event-references':eventRefs,'@/lib/event-discovery':discovery,'@/lib/event-calendar':calendar,'@/lib/landmark-references':landmarks,'@/lib/royal-lineage-references':royal,'@/lib/quarter-locations':quarterReferences,'@/lib/explore-map':map,'./business-categories':categoryService,'./db':{database:async()=>db,HttpError},'@/lib/content':cfg,'@/lib/cms':policy};
let cms=load('lib/server/cms.ts',cmsMocks);
const actor={id:'admin',name:'Admin Test',role:'SUPER_ADMIN'};
(async()=>{
 await cms.syncCms(db);let n=tables.site_cms_items.length;
 assert(n>25);assert(tables.site_cms_items.find(x=>x.data.id==='real-editorial').data.title.en==='Existing saved article');
 assert(tables.site_cms_items.filter(x=>x.section==='newsItems'&&x.sample).every(x=>x.status==='archived'));
 assert(tables.site_cms_items.filter(x=>x.section==='royalLineage').length===data.royalLineage.length);
 await cms.syncCms(db);assert.equal(tables.site_cms_items.length,n);
 // Every bundled content item is persisted under its deterministic ID, without public exposure.
 for(const [section,rows] of Object.entries(cfg.contentSeeds))for(const raw of rows)assert(tables.site_cms_items.some(x=>x.id===section+':'+raw.id),section+':'+raw.id);
 assert(tables.site_cms_items.filter(x=>x.sample).every(x=>x.status!=='published'));
 // Dated public office references are independent of drafts and editorial changes.
 await cms.syncChiefReferences(db);
 const chiefs=tables.site_cms_items.filter(x=>x.section==='chiefs');
 assert.equal(chiefs.length,8);
 assert(chiefs.every(x=>x.status==='published'&&!x.sample&&x.data.sourceUrl.startsWith('https://')&&x.data.referenceDate));
 assert.equal(new Set(chiefs.filter(x=>x.data.quarter.en!=='Palace council').map(x=>x.data.quarter.en)).size,6);
 assert.equal(chiefs.filter(x=>x.data.evidence==='historical').length,2);
 const sourcedPhotos=chiefs.filter(x=>x.data.image);
 assert.equal(sourcedPhotos.length,5);
 assert(sourcedPhotos.every(x=>x.data.image.startsWith('https://')&&x.data.imageSourceUrl.startsWith('https://')&&x.data.imageCredit&&x.data.imageCaption&&!x.data.imageLicenseUrl&&x.data.evidence!=='historical'));
 assert(chiefs.filter(x=>x.data.evidence==='historical').every(x=>!x.data.image));
 // Simulate production profiles inserted by the original v1 migration, without photos.
 const restoredChiefPhoto=chiefs.find(x=>x.data.id==='sourced-obajio'),oldChiefRevision=restoredChiefPhoto.revision,oldChiefPublished=restoredChiefPhoto.publishedAt,oldChiefSlug=restoredChiefPhoto.slug;
 const untouchedName=restoredChiefPhoto.data.name.en;
 const clearPhoto=r=>{for(const key of ['image','imageCaption','imageCredit','imageSourceUrl','imageLicenseUrl'])delete r.data[key];r.data.image='';};
 clearPhoto(restoredChiefPhoto);
 const protectedChief=chiefs.find(x=>x.data.id==='sourced-lowa-adimula');clearPhoto(protectedChief);protectedChief.history.push({at:'2026-12-28',by:'admin',action:'removed image',status:'published'});
 const changedHolder=chiefs.find(x=>x.data.id==='sourced-obalaaye');clearPhoto(changedHolder);changedHolder.data.name.en='Different officeholder';
 const existingPortrait=chiefs.find(x=>x.data.id==='sourced-jaaran-adimula');existingPortrait.data.image='/api/content/media?id=admin-photo';
 assert(chiefRefs.chiefPhotoForExistingRecord(restoredChiefPhoto));
 assert(!chiefRefs.chiefPhotoForExistingRecord({...restoredChiefPhoto,status:'draft'}));
 assert(!chiefRefs.chiefPhotoForExistingRecord({...restoredChiefPhoto,deleted:true}));
 assert(!chiefRefs.chiefPhotoForExistingRecord({...restoredChiefPhoto,media:[{id:'upload'}]}));
 assert(!chiefRefs.chiefPhotoForExistingRecord(protectedChief));assert(!chiefRefs.chiefPhotoForExistingRecord(changedHolder));
 await cms.syncChiefPhotos(db);
 assert.equal(restoredChiefPhoto.data.image,chiefRefs.chiefPhotoReferences.obajio.image);
 assert.equal(restoredChiefPhoto.revision,oldChiefRevision+1);assert.equal(restoredChiefPhoto.publishedAt,oldChiefPublished);assert.equal(restoredChiefPhoto.slug,oldChiefSlug);assert.equal(restoredChiefPhoto.data.name.en,untouchedName);
 assert(!protectedChief.data.image&&!changedHolder.data.image);
 assert.equal(existingPortrait.data.image,'/api/content/media?id=admin-photo');
 await cms.syncChiefPhotos(db);assert.equal(restoredChiefPhoto.revision,oldChiefRevision+1);
 console.log('PASS: five attributed source photographs and idempotent photo backfill, preserved editorial removals, uploads, changed identities and historical offices.');
 const preservedChief=chiefs.find(x=>x.data.id==='sourced-wasin');preservedChief.status='archived';preservedChief.deleted=true;
 const editedChief=chiefs.find(x=>x.data.id==='sourced-obalufe');editedChief.data.bio.en='Administrator supplied biography';
 tables.site_cms_control=tables.site_cms_control.filter(x=>x.key!=='sourced-ife-chiefs-v1');
 cms=load('lib/server/cms.ts',cmsMocks);await cms.syncChiefReferences(db);
 assert.equal(tables.site_cms_items.filter(x=>x.section==='chiefs').length,8);
 assert.equal(editedChief.data.bio.en,'Administrator supplied biography');assert(preservedChief.deleted);
 assert(!cms.canReadCms(preservedChief));assert(chiefRefs.chiefReferenceMatches(chiefRefs.chiefReferences[0],{data:{title:{en:'Obalufe of Ife'}}}));
 console.log('PASS: sourced chiefs, six quarters, dated evidence, no fabricated portraits or precedence, idempotent import and editorial preservation.');
 // Sourced palace statements: dual references, no invented codes, and no notifications.
 const palaceReferences=palaceRefs.palaceStatementReferences;
 assert.equal(palaceReferences.length,6);
 assert.equal(new Set(palaceReferences.map(x=>x.id)).size,6);
 assert(palaceReferences.every(x=>x.reportedSummary&&!x.refNumber&&!x.urgent&&x.title.en&&x.title.yo&&x.body.en&&x.body.yo&&x.issuedBy.en&&calendar.isCalendarDate(x.date)&&x.sourceUrl.startsWith('https://')&&x.additionalSourceUrl.startsWith('https://')));
 const archivedSource=palaceReferences[0];
 const archivedStatement={id:'palaceStatements:admin-archived',section:'palaceStatements',status:'archived',deleted:true,data:{id:'admin-archived',sourceUrl:archivedSource.sourceUrl+'?ref=archive',title:{en:'Admin archived statement',yo:''}}};
 tables.site_cms_items.push(archivedStatement);
 await cms.syncPalaceStatementReferences(db);
 const statements=tables.site_cms_items.filter(x=>x.section==='palaceStatements');
 assert.equal(statements.length,6);
 assert.equal(statements.filter(x=>x.status==='published'&&!x.sample&&!x.notify).length,5);
 assert(statements.filter(x=>x.status==='published').every(x=>x.data.reportedSummary&&cms.canReadCms(x)));
 assert(!cms.canReadCms(archivedStatement));
 const editedStatement=statements.find(x=>x.data.id===palaceReferences[1].id);
 editedStatement.data.body.en='Administrator edit';editedStatement.status='draft';
 await cms.syncPalaceStatementReferences(db);
 tables.site_cms_control=tables.site_cms_control.filter(x=>x.key!=='sourced-palace-statements-v1');
 cms=load('lib/server/cms.ts',cmsMocks);await cms.syncPalaceStatementReferences(db);
 assert.equal(tables.site_cms_items.filter(x=>x.section==='palaceStatements').length,6);
 assert.equal(editedStatement.data.body.en,'Administrator edit');assert.equal(editedStatement.status,'draft');
 assert(archivedStatement.deleted&&archivedStatement.status==='archived');
 assert.equal(palaceRefs.palaceStatementReferenceMatches(palaceReferences[2],{data:{title:palaceReferences[2].title}}),true);
 assert.equal(palaceRefs.palaceStatementReferenceMatches(palaceReferences[2],{data:{sourceUrl:'https://example.com/other'}}),false);
 console.log('PASS: sourced palace statements, archived source deduplication, editorial preservation, idempotence and publication safety.');
 // Sourced directory migration: all six sections, no invented locations or portraits.
 const refCounts={agboles:6,prominentPeople:6,ooniNews:3,ooniGallery:3,isoroPriests:6,emese:1};
 assert.equal(Object.keys(showcaseRefs.ifeShowcaseReferences).length,6);
 for(const [section,count] of Object.entries(refCounts)){
  const refs=showcaseRefs.ifeShowcaseReferences[section];assert.equal(refs.length,count);
  assert(refs.every(r=>r.sourceUrl.startsWith('https://')&&r.sourceLabel));
  assert.equal(new Set(refs.map(r=>r.id)).size,count);
 }
 assert(showcaseRefs.ifeShowcaseReferences.agboles.every(r=>!r.quarter&&!r.image));
 assert(showcaseRefs.ifeShowcaseReferences.ooniGallery.every(r=>r.imageCredit&&r.imageSourceUrl&&r.imageLicenseUrl));
 assert(!showcaseRefs.ifeShowcaseMatches('agboles',showcaseRefs.ifeShowcaseReferences.agboles[0],{data:showcaseRefs.ifeShowcaseReferences.agboles[1]}));
 await cms.syncIfeShowcase(db);
 for(const [section,count] of Object.entries(refCounts)){
  const rows=tables.site_cms_items.filter(x=>x.section===section);
  assert.equal(rows.length,count);assert(rows.every(x=>x.status==='published'&&!x.sample&&!x.notify&&cms.canReadCms(x)));
 }
 const protectedAgbole=tables.site_cms_items.find(x=>x.data.id==='agbole-atiki');protectedAgbole.status='archived';protectedAgbole.deleted=true;
 const editedPerson=tables.site_cms_items.find(x=>x.data.id==='person-eluyemi');editedPerson.data.bio.en='Preserve administrator edit';
 tables.site_cms_control=tables.site_cms_control.filter(x=>x.key!=='ife-showcase-v1');
 cms=load('lib/server/cms.ts',cmsMocks);await cms.syncIfeShowcase(db);
 assert(protectedAgbole.deleted&&protectedAgbole.status==='archived');assert.equal(editedPerson.data.bio.en,'Preserve administrator edit');
 for(const [section,count] of Object.entries(refCounts))assert.equal(tables.site_cms_items.filter(x=>x.section===section).length,count);
 for(const [id,key] of [['sourced-obaloran','ilode'],['sourced-wasin','ilare'],['sourced-obalaaye','iraye']]){
  assert.equal(placement.quarterChiefPlacement({id}),key);assert.equal(placement.quarterPlacementKey({id:key}),key);
 }
 assert.equal(placement.quarterChiefPlacement({id:'sourced-obalufe'}),undefined);
 console.log('PASS: six sourced directories, attributed records, preserved edits and deletions, and three quarter chief placements.');
 // The department migration must run on installations with the older showcase marker.
 await cms.syncPalaceDepartments(db);
 const departments=tables.site_cms_items.filter(x=>x.section==='palaceDepartments');
 assert.equal(departments.length,3);
 assert.deepEqual(departments.map(x=>x.data.head),['Mr. Idowu Salami','Otunba Moses Olafare','Mr. Kolawole Emmanuel']);
 assert.equal(departments[0].data.supportingStaff.en,'Tope Awoyefa and other staff members');
 assert.equal(departments[1].data.supportingStaff.en,'Other staff members');
 assert.equal(departments[2].data.supportingStaff.en,'Other security officers');
 assert(departments.every(x=>x.status==='published'&&!x.sample&&!x.notify&&cms.canReadCms(x)));
 departments[0].data.head='Preserve editor update';departments[2].status='archived';departments[2].deleted=true;
 tables.site_cms_control=tables.site_cms_control.filter(x=>x.key!=='palace-departments-v1');
 cms=load('lib/server/cms.ts',cmsMocks);await cms.syncPalaceDepartments(db);
 assert.equal(tables.site_cms_items.filter(x=>x.section==='palaceDepartments').length,3);
 assert.equal(departments[0].data.head,'Preserve editor update');assert(departments[2].deleted);
 const publishedDepartments=(await cms.publicCmsContent()).palaceDepartments;
 assert.equal(publishedDepartments.length,2);assert(publishedDepartments.some(x=>x.head==='Preserve editor update'));
 await assert.rejects(()=>cms.saveCms({id:'union',name:'Union',role:'UNION_OFFICER'},{section:'palaceDepartments',operation:'create',status:'draft',data:{}}),e=>e.status===403);
 await assert.rejects(()=>cms.saveCms(actor,{section:'palaceDepartments',operation:'create',status:'published',data:{name:{en:'Incomplete department',yo:''}}}),e=>e.status===400);
 console.log('PASS: three supplied palace departments, preserved edits and tombstones, public hydration and palace editorial permissions.');
 // Supplied Palace statement with three real MongoDB attachments, stable publication and no email blast.
 const release=tables.site_cms_items.find(r=>r.data.id===oauthc.oauthcRelease.id);
 assert(release&&release.status==='published'&&!release.sample&&!release.notify);
 assert.equal(release.data.sourceType,'palace_release');assert.equal(release.data.date,'2026-12-29');assert.equal(release.media.length,3);
 assert.equal(release.data.image,release.media[0].url);
 for(const image of release.media){const stored=tables.hub_media.find(r=>r.id===image.id);assert.equal(stored.recordId,'cms:'+release.id);assert.equal(stored.scope,'cms');const chunk=tables.hub_media_chunks.find(r=>r.fileId===image.id);assert.equal(chunk.size,image.size);assert.equal(Buffer.from(chunk.data).toString('ascii',8,12),'WEBP');}
 const nowPublished=await cms.publicCmsContent();assert(nowPublished.ooniNews.some(r=>r.id===release.data.id&&r.cmsMedia.length===3));
 const savedRelease=(await cms.saveCms(actor,{section:'ooniNews',operation:'update',id:release.id,revision:release.revision,data:{...release.data,title:{...release.data.title,en:release.data.title.en+' (updated)'}},slug:release.slug,status:'published',mediaIds:release.media.map(m=>m.id)})).item;
 assert.equal(savedRelease.media.length,3);assert.equal(savedRelease.data.title.en.endsWith('(updated)'),true);
 tables.site_cms_control=tables.site_cms_control.filter(x=>x.key!=='ooni-oauthc-release-2026-12-29-v1');
 cms=load('lib/server/cms.ts',cmsMocks);await cms.syncOauthcRelease(db);
 assert.equal(tables.site_cms_items.filter(r=>r.id===release.id).length,1);
 assert(tables.site_cms_items.find(r=>r.id===release.id).data.title.en.endsWith('(updated)'));
 await assert.rejects(()=>cms.saveCms(actor,{section:'ooniNews',operation:'create',status:'published',data:{title:{en:'Unsigned release',yo:''},date:'2026-12-29',publisher:'Palace',sourceType:'palace_release'},mediaIds:[]}),e=>e.status===400);
 console.log('PASS: supplied OAUTHC release, real CMS images, preserved metadata and edit, signed-source validation.');
 // The user-requested historical catalogue is migrated into MongoDB, not exposed as a sample.
 const oldAderemi=tables.site_cms_items.find(x=>x.id==='royalLineage:lineage-2'),oldSlug=oldAderemi.slug;
 await cms.syncRoyalLineage(db);n=tables.site_cms_items.length;
 const lineage=tables.site_cms_items.filter(x=>x.section==='royalLineage');
 assert.equal(lineage.length,51);assert(lineage.every(x=>x.status==='published'&&!x.sample&&x.data.sourceUrl.startsWith('https://')));
 assert.equal(oldAderemi.slug,oldSlug);assert.equal(oldAderemi.revision,2);assert.equal(oldAderemi.data.reign,'1930–1980');
 assert.equal(lineage.filter(x=>x.data.isCurrent).length,1);assert(lineage.every(x=>!x.data.parentName));
 assert(lineage.find(x=>x.data.id==='luwo-gbagida').data.reign.includes('uncertain'));
 assert.equal(lineage.filter(x=>policy.cmsVisible(x)).length,51);
 const ranked=lineage.map(x=>x.data).sort(royal.compareRoyalProfiles);
 assert.deepEqual(ranked.map(x=>x.successionNumber),Array.from({length:51},(_,i)=>51-i));
 assert.equal(ranked[0].name,'Oba Adeyeye Enitan Ogunwusi (Ojaja II)');assert.equal(ranked[50].name,'Oduduwa');
 assert.equal(ranked.filter(x=>x.image&&x.imageSourceUrl).length,7);
 assert.equal(new Set(ranked.map(x=>x.id)).size,51);
 for(const ref of royal.royalReferences)assert.equal(royal.royalReferences.filter(r=>royal.referenceMatches(r,{id:'royalLineage:'+ref.id,data:royal.royalReferenceData(ref)})).length,1);
 assert.equal(royal.royalReferences.filter(r=>royal.referenceMatches(r,{id:'custom',data:{name:'Osinkola',reign:'1910'}}))[0].successionNumber,47);
 assert.equal(royal.royalReferences.filter(r=>royal.referenceMatches(r,{id:'custom',data:{name:'Osinkola',reign:'Early period'}}))[0].successionNumber,22);
 const revisionBefore=oldAderemi.revision;await cms.syncRoyalLineage(db);assert.equal(oldAderemi.revision,revisionBefore);
 assert(tables.site_cms_control.some(x=>x.key==='sourced-royal-lineage-v2'&&x.complete));
 // Simulate a completed v2 installation with existing editor records, an archive and a tombstone.
 const current=lineage.find(x=>x.data.isCurrent);current.data.note='Administrator-authored account';current.authorId='admin';current.status='draft';
 const luwo=lineage.find(x=>x.data.id==='luwo-gbagida');luwo.status='archived';luwo.deleted=true;
 const adekola=lineage.find(x=>x.data.id==='adekola-1910');adekola.status='pending_review';adekola.authorId='admin';adekola.data.note='Editorial review in progress';
 // Simulate the old ten-profile deployment prior to this migration.
 const oldIDs=new Set(['lineage-1','lineage-2','lineage-3','lineage-4','oranmiyan','luwo-gbagida','derin-ologbenla','adelekan-olubuse-i','adekola-1910','ademiluyi-ajagun']);
 for(let i=tables.site_cms_items.length-1;i>=0;i--){const x=tables.site_cms_items[i];if(x.section==='royalLineage'&&!oldIDs.has(x.data.id))tables.site_cms_items.splice(i,1);}
 oldAderemi.data.order=8;delete oldAderemi.data.successionNumber;oldAderemi.data.image='';oldAderemi.data.imageCredit='';
 tables.site_cms_control=tables.site_cms_control.filter(x=>x.key!=='sourced-royal-lineage-v2');tables.site_cms_control.push({key:'sourced-royal-lineage-v1',complete:true});cms=load('lib/server/cms.ts',cmsMocks);await cms.syncRoyalLineage(db);
 assert.equal(current.status,'draft');assert.equal(current.data.note,'Administrator-authored account');
 assert(luwo.deleted&&luwo.status==='archived');assert.equal(adekola.status,'pending_review');assert.equal(adekola.data.note,'Editorial review in progress');
 assert.equal(tables.site_cms_items.filter(x=>x.section==='royalLineage'&&policy.cmsVisible(x)).length,48);assert.equal(oldAderemi.data.order,3);assert(oldAderemi.data.image.includes('Aderemi_Adesoji.jpg'));
 assert.equal(tables.site_cms_items.filter(x=>x.section==='royalLineage').length,51);

 // Upgrade behaviour: keep a published administrator profile, an archived quarter and an existing custom-ID Iraye.
 const rows=tables.site_cms_items.filter(x=>x.section==='quarters');
 assert.equal(rows.length,6);
 const iremo=rows.find(x=>x.data.id==='iremo');iremo.status='published';iremo.sample=false;iremo.data.description={en:'Administrator-authored Iremo history',yo:''};iremo.data.coordinates={lat:7.49,lng:4.55};iremo.richText={'description.en':'<p>Administrator-authored Iremo history</p>'};
 const ilode=rows.find(x=>x.data.id==='ilode');ilode.status='archived';ilode.deleted=true;
 const iraye=rows.find(x=>x.data.id==='iraye');iraye.id='custom-iraye';iraye.data.id='custom-iraye';iraye.status='draft';iraye.sample=false;
 await cms.syncQuarterLocations(db);
 assert.equal(iremo.data.description.en,'Administrator-authored Iremo history');assert.equal(iremo.richText['description.en'],'<p>Administrator-authored Iremo history</p>');assert.equal(iremo.data.coordinates.lat,7.49);assert.equal(iremo.status,'published');assert(iremo.data.description.yo);
 assert.equal(ilode.status,'archived');assert.equal(ilode.data.coordinates,undefined);
 assert.equal(iraye.status,'draft');assert.equal(iraye.data.coordinates.lat,7.46249);assert(iraye.data.description.en.includes('Iraye Road'));
 const ilare=rows.find(x=>x.data.id==='ilare');assert.equal(ilare.data.coordinates.lat,7.48805);assert(ilare.data.description.en.includes('First Baptist Church'));assert.equal(ilare.status,'pending_review');assert(ilare.data.mapReferenceSource);
 const okerewe=rows.find(x=>x.data.id==='okerewe');assert(okerewe.data.address.en.includes('Omi-Okun'));assert(okerewe.data.description.yo);const revision=okerewe.revision;
 await cms.syncQuarterLocations(db);assert.equal(okerewe.revision,revision);
 assert(tables.site_cms_control.some(x=>x.key==='quarter-location-descriptions-v1'&&x.complete));
 const oldPalace=tables.site_cms_items.find(x=>x.id==='landmarks:ife-lmk-1'),palaceSlug=oldPalace.slug;
 // Old bundled seed spelling is also eligible for a safe sourced-profile upgrade.
 oldPalace.data.name={en:'Ooni’s Palace (Ile Oduduwa)',yo:'Ààfin Ọọ̀ni (Ilé Odùduwà)'};
 await cms.syncSacredLandmarks(db);
 await cms.syncEventReferences(db);
 const photoEvent=tables.site_cms_items.find(x=>x.data.id==='ife-2027-oau-science-conference'),preserved=tables.site_cms_items.find(x=>x.data.id==='ife-2027-oau-science-quiz-final'),originalDate=photoEvent.publishedAt;
 for(const k of ['image','imageCaption','imageCredit','imageSourceUrl','imageLicenseUrl'])photoEvent.data[k]='';
 preserved.data.image='/custom-admin-photo.jpg';preserved.authorId='admin';
 await cms.syncEventPhotos(db);assert(photoEvent.data.image.includes('oau-science'));assert.equal(photoEvent.publishedAt,originalDate);assert.equal(preserved.data.image,'/custom-admin-photo.jpg');
 await cms.syncMarketplaceReferences(db);
 const marketplaceRows=()=>tables.site_cms_items.filter(x=>['products','tours','businesses'].includes(x.section)&&x.data.referenceOnly);
 assert.equal(marketplaceRows().length,29);
 assert.equal(marketplaceRows().filter(x=>x.section==='products').length,9);
 assert.equal(marketplaceRows().filter(x=>x.section==='tours').length,7);
 assert.equal(marketplaceRows().filter(x=>x.section==='businesses').length,13);
 assert(marketplaceRows().every(x=>policy.cmsVisible(x)&&!x.sample&&!x.notify&&x.data.sourceUrl.startsWith('https://')&&x.data.contactUrl.startsWith('https://')&&x.data.sourceLabel));
 assert(marketplaceRows().filter(x=>x.section==='products').every(x=>x.data.price===0&&x.data.stock===0&&!x.data.vendorId));
 assert(marketplaceRows().filter(x=>x.section==='tours').every(x=>x.data.pricePerPerson===0&&x.data.capacityPerSlot===0&&x.data.availableDates.length===0));
 assert(marketplaceRows().filter(x=>x.section==='businesses').every(x=>x.data.address.en.includes('Ilé-Ifẹ̀')&&x.data.categoryId&&x.data.category.en));
 assert(marketplaceRows().filter(x=>x.data.image).every(x=>x.data.imageCredit&&x.data.imageLicenseUrl&&x.data.imageSourceUrl&&fs.existsSync(path.join(root,'public',x.data.image))));
 const mrows=marketplaceRows(),archivedBusiness=mrows.find(x=>x.section==='businesses'),updatedCraft=mrows.find(x=>x.section==='products');
 archivedBusiness.status='archived';archivedBusiness.deleted=true;
 updatedCraft.data.description.en='Administrator-authored description';updatedCraft.authorId='admin';
 tables.site_cms_control=tables.site_cms_control.filter(x=>x.key!=='sourced-ife-marketplace-v1');cms=load('lib/server/cms.ts',cmsMocks);
 await cms.syncMarketplaceReferences(db);assert.equal(marketplaceRows().length,29);assert(archivedBusiness.deleted);assert.equal(updatedCraft.data.description.en,'Administrator-authored description');
 const marketplacePublic=await cms.publicCmsContent();
 assert.equal(marketplacePublic.agboles.length,5);assert.equal(marketplacePublic.prominentPeople.length,6);
 assert.equal(marketplacePublic.ooniNews.length,4);assert.equal(marketplacePublic.ooniGallery.length,3);
 assert.equal(marketplacePublic.isoroPriests.length,6);assert.equal(marketplacePublic.emese.length,1);
 for(const section of ['isoroPriests','emese','ooniNews','ooniGallery'])await assert.rejects(()=>cms.saveCms({id:'union',name:'Union',role:'UNION_OFFICER'},{section,operation:'create',status:'draft',data:{}}),e=>e.status===403);
 await assert.rejects(()=>cms.saveCms(actor,{section:'agboles',operation:'create',status:'published',data:{name:{en:'Unverified',yo:''}}}),e=>e.status===400);
 await assert.rejects(()=>cms.saveCms(actor,{section:'ooniGallery',operation:'create',status:'published',data:{title:{en:'No image',yo:''},type:'photo'}}),e=>e.status===400);
 const publicStatements=marketplacePublic.palaceStatements;
 assert.equal(publicStatements.length,4);
 assert.deepEqual(publicStatements.map(x=>x.date),publicStatements.map(x=>x.date).sort().reverse());
 assert(publicStatements.every(x=>x.reportedSummary&&x.sourceUrl&&x.additionalSourceUrl&&x.cmsSlug));
 assert(!marketplacePublic.businesses.some(x=>x.id===archivedBusiness.data.id));
 assert(marketplacePublic.products.some(x=>x.id===updatedCraft.data.id&&x.description.en==='Administrator-authored description'));
 assert(marketplacePublic.tours.every(x=>x.cmsSlug));
 // Reset test-only archive to allow the other CMS tests to see the full reference set.
 delete archivedBusiness.deleted;archivedBusiness.status='published';
 console.log('PASS: 29 sourced marketplace references, existing edits/deletions preserved, public-only data, valid categories, licensed contextual photographs and no fabricated stock or tour inventory.');
 await cms.syncHeritageReferences(db);
 const archives=tables.site_cms_items.filter(x=>x.section==='heritageItems'&&policy.cmsVisible(x));
 assert.equal(archives.length,heritageRefs.heritageReferences.length);assert(archives.every(x=>x.data.consentStatus==='public_reference'&&x.data.sourceUrl.startsWith('https://')&&!x.data.audioUrl&&!x.data.videoUrl));
 assert.equal(new Set(archives.map(x=>x.data.categoryKey)).size,4);
 for(const x of archives.filter(x=>x.data.image.startsWith('/ife/')))assert(fs.statSync(path.join(root,'public',x.data.image)).size>0,x.data.image);
 const candidate=discovery.discoverEvent({title:'Ile-Ife Community Technology Conference',description:'The conference takes place in Ile-Ife on 25–26 January 2027.',url:'https://example.org/local-conference?utm_source=test'},'2026-12-27');
 assert(candidate);assert.equal(candidate.date,'2027-01-25');assert.equal(candidate.endDate,'2027-01-26');
 assert(await cms.insertDiscoveredEvent(db,{...candidate,id:'test-discovered'}));assert(!await cms.insertDiscoveredEvent(db,{...candidate,id:'test-discovered'}));
 const discovered=tables.site_cms_items.find(x=>x.data.id==='test-discovered');
 assert.equal(discovered.status,'pending_review');assert(!policy.cmsVisible(discovered));assert(!discovered.publishedAt);
 await assert.rejects(()=>cms.saveCms(actor,{operation:'update',section:'eventItems',id:discovered.id,revision:discovered.revision,data:{...discovered.data,discoveryImported:false},status:'published',slug:discovered.slug,mediaIds:[]}),e=>e.status===400);
 assert.equal(discovered.status,'pending_review');
 tables.site_cms_items.splice(tables.site_cms_items.indexOf(discovered),1);
 const incomplete=discovery.assessEvent({title:'Ile-Ife Community Heritage Workshop',description:'Upcoming workshop in Ile-Ife; date to be announced.',url:'https://example.org/heritage-workshop'},'2026-12-27');
 assert.equal(incomplete.outcome,'needs_verification');assert(await cms.insertDiscoveredEvent(db,{...incomplete.data,id:'test-incomplete'}));
 const candidateRow=tables.site_cms_items.find(x=>x.data.id==='test-incomplete');
 assert.equal(candidateRow.status,'pending_review');assert(!policy.cmsVisible(candidateRow));assert(!candidateRow.data.date);
 assert((await cms.listCms(new URLSearchParams({section:'eventItems',status:'needs_verification'}))).items.some(x=>x.id===candidateRow.id));
 await assert.rejects(()=>cms.saveCms(actor,{operation:'update',section:'eventItems',id:candidateRow.id,revision:candidateRow.revision,data:{...candidateRow.data,sourceVerified:true,sourceCheckedAt:'',discoveryImported:false},status:'published',slug:candidateRow.slug,mediaIds:[]}),e=>e.status===400);
 await assert.rejects(()=>cms.saveCms(actor,{operation:'update',section:'eventItems',id:candidateRow.id,revision:candidateRow.revision,data:{...candidateRow.data,sourceVerified:true},status:'pending_review',slug:candidateRow.slug,mediaIds:[]}),e=>e.status===400);
 const bulkIncomplete=await cms.bulkEditCms(actor,{section:'eventItems',items:[{id:candidateRow.id,revision:candidateRow.revision}],changes:{status:'published'},confirmReviewed:true});assert.equal(bulkIncomplete.failed,1);
 const dated=discovery.discoverEvent({title:'Ile-Ife Community Heritage Workshop',description:'Upcoming workshop in Ile-Ife on 25 January 2027.',url:'https://example.org/heritage-workshop'},'2026-12-27');
 assert(await cms.refreshDiscoveredEventReview(db,candidateRow.id,dated));assert.equal(candidateRow.status,'pending_review');assert.equal(candidateRow.data.date,'2027-01-25');assert.equal(candidateRow.data.discoveryNeedsVerification,false);assert(!candidateRow.data.sourceVerified);assert(!policy.cmsVisible(candidateRow));
 assert(!await cms.refreshDiscoveredEventReview(db,candidateRow.id,dated));
 tables.site_cms_items.splice(tables.site_cms_items.indexOf(candidateRow),1);
 console.log('PASS: licensed event photos, preserved admin media, cultural archive and review-only discovered items.');
 n=tables.site_cms_items.length;
 const importedEvents=tables.site_cms_items.filter(x=>x.section==='eventItems'&&x.data.sourceCheckedAt==='2026-12-27');
 assert.equal(importedEvents.length,8);assert.equal(importedEvents.filter(x=>policy.cmsVisible(x)).length,5);
 assert.equal(importedEvents.filter(x=>x.status==='pending_review'&&!x.data.date).length,3);
 assert(importedEvents.every(x=>!x.sample&&x.data.sourceUrl.startsWith('https://')&&!x.data.rsvpEnabled&&!x.notify));
 assert(importedEvents.filter(x=>policy.cmsVisible(x)).every(x=>calendar.isCalendarDate(x.data.date)&&x.data.organizer&&x.data.admissionNote));
 assert.equal(importedEvents.filter(x=>x.data.provisional).length,1);assert(!importedEvents.find(x=>x.data.provisional).data.free);
 assert.equal((await cms.publicCmsContent()).eventItems.filter(x=>x.sourceCheckedAt==='2026-12-27').length,5);
 await cms.syncEventReferences(db);assert.equal(tables.site_cms_items.length,n);
 // A retried migration must not recreate an edited, archived or deleted listing.
 const held=importedEvents.find(x=>x.data.id==='ife-2027-olojo-review');held.id='custom-olojo';held.data.id='custom-olojo';held.status='archived';held.deleted=true;
 const hubMatch=importedEvents.find(x=>x.data.id==='ife-2027-global-game-jam-oau');tables.site_cms_items.splice(tables.site_cms_items.indexOf(hubMatch),1);
 tables.hub_records=[{id:'already-in-hub',kind:'community-event',title:'GGJ 2027 OAU game developers',fields:{date:'2027-01-25'},status:'pending'}];
 tables.site_cms_control=tables.site_cms_control.filter(x=>x.key!=='sourced-ife-events-2027-v1');cms=load('lib/server/cms.ts',cmsMocks);
 await cms.syncEventReferences(db);assert.equal(tables.site_cms_items.length,n-1);assert(held.deleted);assert(!tables.site_cms_items.some(x=>x.id===hubMatch.id));
 tables.hub_records=[];tables.site_cms_items.push(hubMatch);
 const pendingFestival=importedEvents.find(x=>x.data.id==='ife-2027-ifa-agbaye-review');
 await assert.rejects(()=>cms.saveCms(actor,{operation:'update',section:'eventItems',id:pendingFestival.id,revision:pendingFestival.revision,data:pendingFestival.data,status:'published',slug:pendingFestival.slug,mediaIds:[]}),e=>e.status===400);
 const festivalCandidate=discovery.discoverEvent({title:'World Obatala Festival 2027',description:'World Obatala Festival in Ile-Ife, 25 January 2027',url:'https://example.org/obatala-2027'},'2026-12-27');
 const reminder=importedEvents.find(x=>x.data.id==='ife-2027-obatala-review'),oldPhoto=reminder.data.image;
 assert(festivalCandidate);assert(await cms.refreshDiscoveredEventReview(db,reminder.id,festivalCandidate));assert.equal(reminder.status,'pending_review');assert.equal(reminder.data.date,'2027-01-25');assert.equal(reminder.data.image,oldPhoto);assert(!reminder.data.sourceVerified);
 assert(!await cms.refreshDiscoveredEventReview(db,reminder.id,festivalCandidate));
 console.log('PASS: five sourced upcoming events, three private date-review entries, no ticket inventory, idempotent import and existing CMS/Hub records preserved.');
 const sacred=tables.site_cms_items.filter(x=>x.section==='landmarks');
 assert.equal(sacred.length,13);assert(sacred.every(x=>policy.cmsVisible(x)&&x.data.descriptionSource.startsWith('https://')&&x.data.visitNote.en));
 assert.equal(oldPalace.slug,palaceSlug);assert.equal(oldPalace.revision,2);
 assert(sacred.find(x=>x.id==='landmarks:ife-lmk-2').data.image.includes('National_Museum_Ile_Ife'));
 assert.equal(sacred.filter(x=>x.data.image&&x.data.imageSourceUrl&&x.data.imageCredit&&x.data.imageLicenseUrl).length,11);
 assert.equal(oldPalace.data.name.en,'Ooni’s Palace (Ilé Odùà)');assert.equal(oldPalace.data.name.yo,'Ààfin Ọọ̀ni (Ilé Odùà)');
 for(const x of sacred.filter(x=>x.data.image.startsWith('/ife/')))assert(fs.statSync(path.join(root,'public',x.data.image)).size>0,x.data.image);
 assert.equal(sacred.filter(x=>map.validCoordinates(x.data.coordinates.lat,x.data.coordinates.lng)).length,11);
 assert(sacred.every(x=>!x.data.virtualTourUrl&&!x.data.panoramaUrl&&!x.data.panoramaIs360));
 assert(sacred.every(x=>landmarks.landmarkReferences.filter(r=>landmarks.landmarkReferenceMatches(r,x)).length===1));
 assert.equal(map.cmsMapLocation('landmarks',oldPalace.data).referenceSource,oldPalace.data.mapReferenceSource);
 assert.equal(map.cmsMapLocation('landmarks',sacred.find(x=>x.data.id==='ife-lmk-moremi').data).latitude,7.481238);
 for(const id of ['ife-lmk-olokun','ife-lmk-oranfe'])assert.equal(map.cmsMapLocation('landmarks',sacred.find(x=>x.data.id===id).data).latitude,null);
 await cms.syncSacredLandmarks(db);assert.equal(oldPalace.revision,2);
 assert.equal((await cms.publicCmsContent()).landmarks.length,13);
 // Simulate v1 with six photo profiles and six valid pins; preserve v1 IDs, slugs and publication timestamps.
 const photoIds=['oke-mogun','obatala','olokun','obalufon','leventis'],pinIds=['moremi','obatala','oke-itase','obalufon','leventis'];
 const snapshot=sacred.map(r=>({id:r.id,slug:r.slug,publishedAt:r.publishedAt,revision:r.revision}));
 const oldName={en:'Ooni’s Palace (Ilé Odùduwà)',yo:'Ààfin Ọọ̀ni (Ilé Odùduwà)'};
 oldPalace.data.name=oldName;oldPalace.data.mapQuery=oldName.en+', Ilé-Ifẹ̀, Osun State, Nigeria';
 for(const id of photoIds){const row=sacred.find(x=>x.data.id==='ife-lmk-'+id);for(const field of ['image','imageCaption','imageCredit','imageSourceUrl','imageLicenseUrl'])row.data[field]='';}
 for(const id of pinIds){const row=sacred.find(x=>x.data.id==='ife-lmk-'+id);row.data.coordinates={lat:0,lng:0};row.data.mapReferenceSource='';row.data.referenceNote='Exact map pin not yet confirmed.';if(['moremi','obatala','obalufon'].includes(id))row.data.address={en:'Ilé-Ifẹ̀, Osun State, Nigeria',yo:'Ilé-Ifẹ̀, Ìpínlẹ̀ Ọ̀ṣun, Nàìjíríà'};}
 const custom=sacred.find(x=>x.data.id==='ife-lmk-obalufon');custom.data.image='/private-upload';custom.data.coordinates={lat:7.48,lng:4.56};custom.data.address={en:'Editor address',yo:'Editor address'};custom.history.push({by:'admin',action:'edited'});
 tables.site_cms_control=tables.site_cms_control.filter(x=>x.key!=='sourced-sacred-landmarks-v2');tables.site_cms_control.push({key:'sourced-sacred-landmarks-v1',complete:true});
 cms=load('lib/server/cms.ts',cmsMocks);await cms.syncSacredLandmarks(db);
 assert.equal(oldPalace.data.name.en,'Ooni’s Palace (Ilé Odùà)');assert.equal(oldPalace.data.mapQuery,'Ooni’s Palace (Ilé Odùà), Ilé-Ifẹ̀, Osun State, Nigeria');
 for(const id of photoIds.filter(id=>id!=='obalufon')){const row=sacred.find(x=>x.data.id==='ife-lmk-'+id);assert(row.data.image&&row.data.imageCredit&&row.data.imageLicenseUrl);}
 for(const id of pinIds.filter(id=>id!=='obalufon')){const row=sacred.find(x=>x.data.id==='ife-lmk-'+id);assert(map.validCoordinates(row.data.coordinates.lat,row.data.coordinates.lng));assert(row.data.mapReferenceSource);}
 assert(sacred.find(x=>x.data.id==='ife-lmk-moremi').data.address.en.includes('FHJ5+F7R'));
 assert.equal(custom.data.image,'/private-upload');assert.deepEqual(custom.data.coordinates,{lat:7.48,lng:4.56});assert.equal(custom.data.address.en,'Editor address');
 for(const row of sacred){const orig=snapshot.find(s=>s.id===row.id);assert.equal(row.slug,orig.slug);assert.equal(row.publishedAt,orig.publishedAt);if(row===oldPalace||[...photoIds,...pinIds].some(id=>row.data.id==='ife-lmk-'+id)&&row!==custom)assert.equal(row.revision,orig.revision+1);}
 assert.equal(tables.site_cms_items.filter(x=>x.section==='landmarks').length,13);
 assert(tables.site_cms_control.some(x=>x.key==='sourced-sacred-landmarks-v2'&&x.complete));
 const palaceRevision=oldPalace.revision;await cms.syncSacredLandmarks(db);assert.equal(oldPalace.revision,palaceRevision);
 // Existing custom editor profiles, archives and tombstones remain unchanged, including on retry.
 const edited=sacred.find(x=>x.data.id==='ife-lmk-olokun');edited.id='custom-olokun';edited.data.id='custom-olokun';edited.data.description.en='Editorial account';edited.status='draft';edited.authorId='admin';
 const deleted=sacred.find(x=>x.data.id==='ife-lmk-obalufon');deleted.deleted=true;deleted.status='archived';
 const archived=sacred.find(x=>x.data.id==='ife-lmk-oranfe');archived.status='archived';
 tables.site_cms_control=tables.site_cms_control.filter(x=>x.key!=='sourced-sacred-landmarks-v2');cms=load('lib/server/cms.ts',cmsMocks);await cms.syncSacredLandmarks(db);
 assert.equal(edited.data.description.en,'Editorial account');assert.equal(edited.status,'draft');assert(deleted.deleted);assert.equal(archived.status,'archived');
 assert.equal(tables.site_cms_items.filter(x=>x.section==='landmarks').length,13);assert.equal((await cms.publicCmsContent()).landmarks.length,10);
 console.log('PASS: 13 sourced landmarks, licensed local photo metadata, v1 photo and map backfill, stable slug, no fabricated 360 tours, public-only display and editorial preservation.');
 assert.equal((await cms.publicCmsContent()).quarters.length,1);
 assert.equal((await cms.publicCmsContent()).royalLineage.length,48);assert.equal((await cms.publicCmsContent()).royalLineage.at(-1).name,'Oduduwa');
 assert((await cms.publicCmsContent()).royalLineage.every(r=>r.sourceUrl&&r.cmsSlug));
 console.log('PASS: all 51 sourced royal profiles, reverse order, image credits, v1 upgrade, public-only lineage, administrator preservation, stable legacy slug, and idempotent backfill.');
 // Simulate an older installation without Iraye; the backfill adds one pending profile.
 tables.site_cms_items.splice(tables.site_cms_items.indexOf(iraye),1);
 tables.site_cms_control=tables.site_cms_control.filter(x=>x.key!=='quarter-location-descriptions-v1');
 cms=load('lib/server/cms.ts',cmsMocks);await cms.syncQuarterLocations(db);
 const restored=tables.site_cms_items.find(x=>x.id==='quarters:iraye');assert(restored&&!restored.sample&&restored.status==='pending_review');assert.equal(restored.data.coordinates.lng,4.54799);
 assert.equal(tables.site_cms_items.filter(x=>x.section==='quarters').length,6);
 const pendingSeed=tables.site_cms_items.find(x=>x.section==='eventItems'&&x.sample);
 assert.equal(pendingSeed.status,'pending_review');assert.equal(await cms.publicCmsArticle(pendingSeed.slug),null);
 assert(!(await cms.publicCmsContent()).eventItems.some(x=>x.id===pendingSeed.data.id));
 const sampleBody={operation:'update',section:'eventItems',id:pendingSeed.id,revision:pendingSeed.revision,data:{...pendingSeed.data,title:{en:'Reviewed community event',yo:'Àjọyọ̀'}},status:'published',slug:pendingSeed.slug,mediaIds:[]};
 await assert.rejects(()=>cms.saveCms(actor,sampleBody),e=>e.status===400);
 const reviewed=(await cms.saveCms(actor,{...sampleBody,confirmReviewed:true})).item;
 assert.equal(reviewed.sample,false);assert.equal(reviewed.status,'published');assert(await cms.publicCmsArticle(reviewed.slug));
 // Simulate upgrade from completed v1: missing seed, previously published sample and tombstone.
 const prior=tables.site_cms_items.find(x=>x.section==='eventItems'&&x.sample);
 prior.status='published';prior.publishedAt=new Date().toISOString();
 assert.equal(await cms.publicCmsArticle(prior.slug),null);
 const removed=tables.site_cms_items.find(x=>x.section==='galleryItems'&&x.sample);
 tables.site_cms_items.splice(tables.site_cms_items.indexOf(removed),1);
 const tombstone=tables.site_cms_items.find(x=>x.section==='products'&&x.sample);tombstone.deleted=true;tombstone.status='archived';
 tables.site_cms_control=[{key:'initial-content-v1',complete:true}];
 cms=load('lib/server/cms.ts',cmsMocks);await cms.syncCms(db);
 assert.equal(tables.site_cms_items.length,n);
 assert.equal(tables.site_cms_items.find(x=>x.id===prior.id).status,'pending_review');
 assert(tables.site_cms_items.find(x=>x.id===removed.id));
 assert(tables.site_cms_items.find(x=>x.id===tombstone.id).deleted);
 assert.equal((await cms.publicCmsArticle(reviewed.slug)).data.title.en,'Reviewed community event');
 assert(tables.site_cms_control.some(x=>x.key==='initial-content-v2'&&x.complete));
 assert.equal((await cms.publicCmsContent()).newsItems.length,1);
 // Verify the public Hub API cannot return review/in-progress/archived records even for an admin.
 const catalog=load('lib/hub/catalog.ts',{'./countries':load('lib/hub/countries.ts')});
 const makeRecord=(id,status,kind='discussion',fields={})=>({id,title:id,description:'Test',kind,status,fields,ownerId:actor.id});
 tables.hub_records=[makeRecord('published','approved'),makeRecord('pending','pending'),makeRecord('rejected','rejected'),makeRecord('archived','archived'),makeRecord('in-progress','in_progress'),makeRecord('resolved','resolved'),makeRecord('restricted','approved','artefact',{visibility:'restricted'}),makeRecord('member','approved','artefact',{visibility:'members'}),makeRecord('private','approved','audience')];
 let hubActor=null;
 const hub=load('lib/server/hub.ts',{'@/lib/product-media':load('lib/product-media.ts'),'./business-categories':{normaliseListingCategory:async()=>{}},'@/lib/hub/approval-alerts':load('lib/hub/approval-alerts.ts'),'./approval-alerts':{},'./db':{database:async()=>db,HttpError,cleanText:v=>typeof v==='string'?v:''},'./auth':{actorFor:async()=>hubActor},'./media':{},'@/lib/hub/catalog':catalog,'@/lib/hub/request-notifications':load('lib/hub/request-notifications.ts',{'./catalog':catalog}),'@/lib/auth/account-state':load('lib/auth/account-state.ts'),'@/lib/models':{},'./notifications':{},'./ticketing':{}});
 const list=scope=>hub.getRecords(new Request('https://test.local/api/hub/records?scope='+scope));
 assert.deepEqual((await list('public')).map(x=>x.id),['published']);
 hubActor=actor;assert.deepEqual((await list('public')).map(x=>x.id),['published']);
 assert((await list('mine')).some(x=>x.id==='pending'));assert((await list('review')).some(x=>x.id==='pending'));
 hubActor={...actor,membershipStatus:'APPROVED'};
 assert.deepEqual((await list('public')).map(x=>x.id),['published','member']);
 assert(!(await hub.getRecords(new Request('https://test.local/api/hub/records?record=pending'))).length);
 // Products and inventory use independent location and quarter fields with the same
 // server-side allow-list as the other Hub forms; old listings need no migration.
 const product=catalog.getKind('product'),productFields={category:'adire',price:1200,stock:7,location:'Market Street, Ilare',consent:true};
 assert.deepEqual(hub.validatedFields(product,productFields),productFields);
 for(const quarter of catalog.traditionalQuarters){
   const data={...productFields,quarter};
   assert.deepEqual(hub.validatedFields(product,data),data);
   assert.deepEqual(hub.validatedFields(product,data,productFields),data);
 }
 assert.throws(()=>hub.validatedFields(product,{...productFields,quarter:'Unknown quarter'}),/Invalid Quarter/);
 assert.deepEqual(hub.validatedFields(product,{...productFields,quarter:''}),productFields);
 const productWithQuarter={...productFields,quarter:'Iraye'};
 assert.deepEqual(hub.validatedFields(product,{...productWithQuarter,location:'Updated market address'},productWithQuarter),{...productWithQuarter,location:'Updated market address'});
 assert.deepEqual(hub.validatedFields(product,{...productFields,quarter:''},productWithQuarter),productFields);
 // Quarter is an independent, validated field and never inferred from legacy addresses.
 const previewAsset={id:'cover-image',mime:'image/png',private:false,name:'Product cover',size:30};
 assert.deepEqual(hub.validatedFields(product,{...productFields,featuredMediaId:previewAsset.id}),{...productFields,featuredMediaId:previewAsset.id});
 tables.hub_records.push(makeRecord('ilare-product','approved','product',{...productFields,quarter:'Ilare'}),makeRecord('iraye-product','approved','product',{...productFields,quarter:'Iraye'}),makeRecord('not-approved-product','pending','product',{...productFields,quarter:'Ilare'}),{...makeRecord('other-vendor','approved','product',{...productFields,quarter:'Ilare'}),ownerId:'another-vendor'});
 assert.deepEqual((await hub.getRecords(new Request('https://test.local/api/hub/records?module=marketplace&kind=product&scope=public&quarter=Ilare'))).map(x=>x.id),['ilare-product','other-vendor']);
 assert.deepEqual((await hub.getRecords(new Request('https://test.local/api/hub/records?module=marketplace&kind=product&scope=mine&quarter=Ilare'))).map(x=>x.id),['ilare-product','not-approved-product']);
 await assert.rejects(()=>hub.getRecords(new Request('https://test.local/api/hub/records?module=marketplace&kind=product&quarter=Unknown')),/Invalid Quarter/);
 const cmsProduct={operation:'create',section:'products',data:{...policy.contentTemplates.products,title:{en:'Test product by quarter',yo:''},quarter:'Moore',location:'Market street'},status:'draft',mediaIds:[]};
 const quarterProduct=(await cms.saveCms(actor,cmsProduct)).item;
 assert.equal(quarterProduct.data.quarter,'Moore');assert.equal(quarterProduct.data.location,'Market street');
 await assert.rejects(()=>cms.saveCms(actor,{...cmsProduct,data:{...cmsProduct.data,quarter:'bad'}}),/valid traditional quarter/);
 const job=catalog.getKind('vacancy'),jobFields={category:'Job',employer:'Test employer',location:'Market Street',quarter:'Ilare'};
 assert.deepEqual(hub.validatedFields(job,jobFields),jobFields);
 assert.throws(()=>hub.validatedFields(job,{...jobFields,quarter:'Unknown quarter'}),/Invalid Quarter/);
 assert.deepEqual(hub.validatedFields(job,{category:'Job',employer:'Test employer',location:'Ilare Market'}),{category:'Job',employer:'Test employer',location:'Ilare Market'});
 tables.hub_records.push(makeRecord('ilare-job','approved','vacancy',jobFields),makeRecord('iraye-job','approved','vacancy',{...jobFields,quarter:'Iraye'}),makeRecord('pending-ilare','pending','vacancy',jobFields));
 assert.deepEqual((await hub.getRecords(new Request('https://test.local/api/hub/records?module=opportunities&quarter=Ilare'))).map(x=>x.id),['ilare-job']);
 await assert.rejects(()=>hub.getRecords(new Request('https://test.local/api/hub/records?module=opportunities&quarter=Unknown')),/Invalid Quarter/);


 const base={operation:'create',section:'newsItems',data:{...policy.contentTemplates.newsItems,title:{en:'Verified test announcement',yo:''}},status:'draft',slug:'verified-test',richText:{'body.en':'<strong>News</strong><script>evil()</script>'},mediaIds:[],notify:true};
 const categories=await categoryService.listBusinessCategories();assert(categories.length>=10);
 const createdCat=await categoryService.saveBusinessCategory({name:{en:'Photography',yo:'Fọ́tò'}});
 const business=(await cms.saveCms(actor,{operation:'create',section:'businesses',data:{...policy.contentTemplates.businesses,name:'Test studio',categoryId:createdCat.id,approved:true},status:'published',mediaIds:[]})).item;
 assert.equal(business.data.category.en,'Photography');
 await categoryService.saveBusinessCategory({id:createdCat.id,name:{en:'Photography studio',yo:'Fọ́tò'}});
 assert.equal((await cms.publicCmsArticle(business.slug)).data.category.en,'Photography studio');
 await assert.rejects(()=>cms.saveCms(actor,{operation:'create',section:'businesses',data:{...policy.contentTemplates.businesses,name:'Invalid category',categoryId:'missing'},status:'draft',mediaIds:[]}),e=>e.status===400);
 const media=[{id:'photo',name:'photo.jpg',mime:'image/jpeg',size:20,url:'/api/hub/media/photo'},{id:'clip',name:'clip.mp4',mime:'video/mp4',size:20,url:'/api/hub/media/clip'}];
 assert.equal(policy.featuredNewsMedia({featuredMediaId:'clip'},media).id,'clip');
 assert.equal(policy.featuredNewsMedia({featuredMediaId:'clip'},media.slice().reverse()).id,'clip');
 assert.equal(policy.featuredNewsMedia({},media).id,'photo');
 await assert.rejects(()=>cms.saveCms(actor,{...base,data:{...base.data,featuredMediaId:'unattached'}}),e=>e.status===400);
 const draft=(await cms.saveCms(actor,base)).item;assert.equal(draft.status,'draft');assert.equal(draft.data.body.en,'News');
 assert(!(await cms.publicCmsContent()).newsItems.some(x=>x.id===draft.data.id));
 const pending=(await cms.saveCms(actor,{...base,operation:'update',id:draft.id,revision:draft.revision,status:'pending_review'})).item;
 assert.equal(pending.history.length,2);assert(!(await cms.publicCmsContent()).newsItems.some(x=>x.id===draft.data.id));
 const published=(await cms.saveCms(actor,{...base,operation:'update',id:draft.id,revision:pending.revision,status:'published',featured:true})).item;
 assert.equal(published.status,'published');assert.equal(published.notifyState,'pending');assert.equal(published.authorName,'Admin Test');assert(cms.cmsPublicData(published).cmsFeatured);
 assert((await cms.publicCmsContent()).newsItems.some(x=>x.id===draft.data.id));
 assert.equal((await cms.runCmsMaintenance()).queued,1);assert.equal((await cms.runCmsMaintenance()).queued,0);assert.equal(tables.hub_notifications.length,1);
 await assert.rejects(()=>cms.saveCms(actor,{...base,operation:'update',id:draft.id,revision:draft.revision}),e=>e.status===409);
 const scheduled=(await cms.saveCms(actor,{...base,slug:'later',status:'scheduled',scheduledAt:new Date(Date.now()+3600000).toISOString(),notify:false})).item;
 assert(!(await cms.publicCmsContent()).newsItems.some(x=>x.id===scheduled.data.id));
 tables.site_cms_items.find(x=>x.id===scheduled.id).scheduledAt=new Date(Date.now()-1000).toISOString();
 assert.equal(await cms.publishDue(db),1);assert((await cms.publicCmsContent()).newsItems.some(x=>x.id===scheduled.data.id));
 await cms.saveCms(actor,{operation:'delete',section:'newsItems',id:published.id,revision:published.revision});
 assert(!(await cms.publicCmsContent()).newsItems.some(x=>x.id===published.data.id));await cms.syncCms(db);assert(tables.site_cms_items.find(x=>x.id===published.id).deleted);
 await assert.rejects(()=>cms.saveCms({...actor,role:'UNION_OFFICER'},{...base,section:'palaceStatements'}),e=>e.status===403);
 // Bulk editorial updates use explicit revisions and preserve each item's authored data.
 const makeBulk=async (name,extra={})=>(await cms.saveCms(actor,{...base,slug:name,data:{...policy.contentTemplates.newsItems,title:{en:name,yo:''},body:{en:'Unique '+name,yo:''},date:'2026-12-01'},seoTitle:'SEO '+name,seoDescription:'Description '+name,richText:{'body.en':'<strong>'+name+'</strong>'},notify:false,...extra})).item;
 const first=await makeBulk('bulk-first'),second=await makeBulk('bulk-second');
 // Existing linked media must not be fetched, modified, removed or reassigned by bulk metadata updates.
 const firstStored=tables.site_cms_items.find(x=>x.id===first.id);
 firstStored.media=[{id:'existing-media',name:'photo.jpg',mime:'image/jpeg',size:42,url:'/api/hub/media/existing-media'}];
 const oldFirst=clone(firstStored);
 const requestBulk=(items,changes,extra={})=>cms.bulkEditCms(actor,{section:'newsItems',items:items.map(r=>({id:r.id,revision:r.revision})),changes,...extra});
 const batch=await requestBulk([first,second],{featured:true,category:'development',date:'2026-12-25',urgent:true});
 assert.equal(batch.updated,2);assert.equal(batch.failed,0);
 const updatedFirst=tables.site_cms_items.find(x=>x.id===first.id),updatedSecond=tables.site_cms_items.find(x=>x.id===second.id);
 for(const item of [updatedFirst,updatedSecond]){assert(item.featured&&item.data.urgent);assert.equal(item.data.date,'2026-12-25');assert.equal(item.data.category,'development');assert.equal(item.status,'draft');assert.equal(item.history.at(-1).action,'bulk edited');}
 for(const field of ['slug','authorId','authorName','seoTitle','seoDescription','media','richText','createdAt'])assert.deepEqual(updatedFirst[field],oldFirst[field],field);
 assert.equal(updatedFirst.data.body.en,oldFirst.data.body.en);
 const noOp=await requestBulk([updatedFirst],{featured:true});assert.equal(noOp.unchanged,1);assert.equal(noOp.updated,0);
 const mixed=await requestBulk([first,updatedSecond],{status:'published'});
 assert.equal(mixed.failed,1);assert.equal(mixed.updated,1);assert.equal(mixed.results[0].outcome,'failed');assert.equal(updatedFirst.status,'draft');assert.equal(updatedSecond.status,'published');
 assert((await cms.publicCmsContent()).newsItems.some(x=>x.id===second.data.id));
 const publication=updatedSecond.publication;assert(publication);
 assert.equal((await requestBulk([updatedSecond],{featured:false})).updated,1);assert.equal(updatedSecond.publication,publication);
 const archive=await requestBulk([updatedSecond],{status:'archived'});assert.equal(archive.updated,1);assert.equal(updatedSecond.publishedAt,undefined);assert(!(await cms.publicCmsContent()).newsItems.some(x=>x.id===second.data.id));
 const sampleNews=tables.site_cms_items.find(x=>x.section==='newsItems'&&x.sample&&!x.deleted);
 assert.equal((await requestBulk([sampleNews],{status:'published'})).failed,1);
 assert.equal(sampleNews.sample,true);
 const reviewedBulk=await requestBulk([sampleNews],{status:'published'},{confirmReviewed:true});assert.equal(reviewedBulk.updated,1);assert.equal(sampleNews.sample,false);
 const scheduleDate=new Date(Date.now()+3600000).toISOString();
 assert.equal((await requestBulk([updatedFirst],{status:'scheduled',scheduledAt:scheduleDate})).updated,1);assert.equal(updatedFirst.scheduledAt,scheduleDate);
 assert.equal((await requestBulk([updatedFirst],{status:'draft'})).updated,1);assert.equal(updatedFirst.scheduledAt,undefined);
 const wrong=await requestBulk([business],{featured:true});assert.equal(wrong.failed,1);
 await assert.rejects(()=>requestBulk([updatedFirst,updatedFirst],{featured:true}),e=>e.status===400);
 await assert.rejects(()=>requestBulk([updatedFirst],{category:'not-a-category'}),e=>e.status===400);
 await assert.rejects(()=>requestBulk([updatedFirst],{date:'2026-02-30'}),e=>e.status===400);
 await assert.rejects(()=>requestBulk([updatedFirst],{title:'overwrite'}),e=>e.status===400);
 await assert.rejects(()=>requestBulk([updatedFirst],{status:'scheduled',scheduledAt:'2020-01-01'}),e=>e.status===400);
 await assert.rejects(()=>cms.bulkEditCms({...actor,role:'MEMBER'},{section:'newsItems',items:[{id:updatedFirst.id,revision:updatedFirst.revision}],changes:{featured:true}}),e=>e.status===403);
 await assert.rejects(()=>cms.bulkEditCms({...actor,role:'UNION_OFFICER'},{section:'palaceStatements',items:[{id:updatedFirst.id,revision:updatedFirst.revision}],changes:{featured:true}}),e=>e.status===403);
 const heritageDraft=(await cms.saveCms(actor,{operation:'create',section:'heritageItems',data:{...policy.contentTemplates.heritageItems,title:{en:'Recording without consent',yo:''},mediaType:'audio'},status:'draft',mediaIds:[]})).item;
 const heritageBulk=await cms.bulkEditCms(actor,{section:'heritageItems',items:[{id:heritageDraft.id,revision:heritageDraft.revision}],changes:{status:'published'}});
 assert.equal(heritageBulk.failed,1);assert.equal((await cms.publicCmsArticle(heritageDraft.slug)),null);
 const storedBusiness=tables.site_cms_items.find(r=>r.id===business.id);
 const businessBulk=await cms.bulkEditCms(actor,{section:'businesses',items:[{id:storedBusiness.id,revision:storedBusiness.revision}],changes:{category:createdCat.id}});
 assert.equal(businessBulk.failed,0);
 const storedEvent=tables.site_cms_items.find(r=>r.id===reviewed.id);
 const eventBulk=await cms.bulkEditCms(actor,{section:'eventItems',items:[{id:storedEvent.id,revision:storedEvent.revision}],changes:{category:'festival'}});
 assert.equal(eventBulk.updated,1);assert.equal(storedEvent.data.category.en,'Festival');assert.equal(storedEvent.data.categoryKey,'festival');
 console.log('PASS: bulk editing, partial success, revision conflicts, role/section checks, date/category validation, sample review, publication safeguards, and rich text/media/author preservation.');
 // Verify complete editorial lifecycle for every recently added directory and related Palace records.
 const directoryCases=policy.cmsDirectoryGroups.flatMap(group=>group.sections);
 const bilingual=en=>({en,yo:''});
 const palaceAdmin={id:'palace-editor',name:'Palace editor',role:'PALACE_ADMIN'};
 const union={id:'union-editor',name:'Union editor',role:'UNION_OFFICER'};
 for(const section of directoryCases){
  assert(cfg.sections[section]&&policy.contentTemplates[section]&&policy.sectionRoutes[section],section);
  assert(policy.canManageCmsSection(actor.role,section));assert(policy.canManageCmsSection(palaceAdmin.role,section));
  assert(!policy.canManageCmsSection('MEMBER',section));
  const data=structuredClone(policy.contentTemplates[section]),name='CRUD test '+section;
  if('name' in data)data.name=typeof data.name==='string'?name:bilingual(name);
  if('title' in data)data.title=typeof data.title==='string'?name:bilingual(name);
  if('sourceUrl' in data){data.sourceUrl='https://example.com/directory-test';data.sourceLabel='Test source';}
  if(section==='palaceDepartments'){data.head='Test Department Head';data.supportingStaff=bilingual('Test staff');}
  if(section==='ooniNews'){data.date='2026-12-29';data.publisher='Test publisher';}
  if(section==='ooniGallery'){data.type='photo';data.src='/ife/palace.webp';}
  const create={section,operation:'create',data,status:'draft',mediaIds:[]};
  if(!policy.canManageCmsSection(union.role,section))await assert.rejects(()=>cms.saveCms(union,create),e=>e.status===403);
  const draft=(await cms.saveCms(palaceAdmin,create)).item;
  const read=async()=>((await cms.publicCmsContent())[section]).find(r=>r.id===draft.data.id);
  assert.equal(await read(),undefined,section+' draft leaked');
  const updatedData={...draft.data};
  if('title' in updatedData)updatedData.title=typeof updatedData.title==='string'?name+' edited':bilingual(name+' edited');
  else updatedData.name=typeof updatedData.name==='string'?name+' edited':bilingual(name+' edited');
  const published=(await cms.saveCms(palaceAdmin,{...create,operation:'update',id:draft.id,revision:draft.revision,data:updatedData,status:'published',slug:draft.slug})).item;
  assert.equal(published.revision,draft.revision+1);assert.equal(policy.itemTitle(await read()),name+' edited');
  const deletion={section,operation:'delete',id:published.id,revision:published.revision};
  if(!policy.canManageCmsSection(union.role,section)){
   await assert.rejects(()=>cms.saveCms(union,{...create,operation:'update',id:published.id,revision:published.revision}),e=>e.status===403);
   await assert.rejects(()=>cms.saveCms(union,deletion),e=>e.status===403);
  }
  await cms.saveCms(palaceAdmin,deletion);
  assert.equal(await read(),undefined,section+' deleted record leaked');
  assert(tables.site_cms_items.some(r=>r.id===published.id&&r.deleted&&r.status==='archived'));
 }
 console.log('PASS: all recent Palace and Community sections support create, edit, publish, delete and enforce editorial roles.');

 // News authors can manage only their own unpublished submissions, never approve them.
 const newsAuthor={id:'news-author',name:'News Author',role:'NEWS_AUTHOR',roles:['NEWS_AUTHOR','MEMBER']};
 const otherAuthor={...newsAuthor,id:'other-news-author'};
 const multiRoleAuthor={...newsAuthor,role:'UNION_OFFICER',roles:['UNION_OFFICER','NEWS_AUTHOR']};
 const approvingAdmin={id:'news-approver',name:'Palace Admin',role:'PALACE_ADMIN',roles:['PALACE_ADMIN','NEWS_AUTHOR']};
 for(const section of policy.newsAuthorSections){
  const data=structuredClone(policy.contentTemplates[section]),name='Author submission '+section;
  data.title={en:name,yo:''};if('body' in data)data.body={en:'Test article',yo:''};
  if('description' in data)data.description={en:'Test description',yo:''};
  if('sourceUrl' in data){data.sourceUrl='https://example.com/official-test';data.sourceLabel='Official test source';}
  if('date' in data)data.date='2026-12-29';
  if(section==='ooniNews')data.publisher='Test publisher';
  if(section==='ooniGallery'){data.type='photo';data.src='/ife/palace.webp';}
  const create={section,operation:'create',data,status:'draft',mediaIds:[]};
  assert(policy.canManageCmsSection(newsAuthor.role,section,newsAuthor.roles));
  assert(!policy.canPublishCmsSection(newsAuthor.role,section,newsAuthor.roles));
  assert(!policy.canPublishCmsSection(multiRoleAuthor.role,section,multiRoleAuthor.roles));
  for(const forbidden of [{status:'published'},{status:'scheduled',scheduledAt:'2027-01-01'},{featured:true},{notify:true}])
   await assert.rejects(()=>cms.saveCms(newsAuthor,{...create,...forbidden}),e=>e.status===403);
  const draft=(await cms.saveCms(newsAuthor,create)).item;
  const upd={...create,operation:'update',id:draft.id,revision:draft.revision,slug:draft.slug,status:'pending_review'};
  await assert.rejects(()=>cms.saveCms(otherAuthor,upd),e=>e.status===403);
  await assert.rejects(()=>cms.saveCms(otherAuthor,{...upd,operation:'delete'}),e=>e.status===403);
  const pending=(await cms.saveCms(newsAuthor,upd)).item;
  assert.equal(pending.status,'pending_review');
  assert.equal(pending.authorId,newsAuthor.id);
  assert(!(await cms.publicCmsContent())[section].some(r=>r.id===draft.data.id));
  const scoped=(await cms.listCms(new URLSearchParams({section}),newsAuthor)).items;
  assert(scoped.some(r=>r.id===draft.id));assert(scoped.every(r=>r.authorId===newsAuthor.id));
  assert(!(await cms.listCms(new URLSearchParams({section}),otherAuthor)).items.some(r=>r.id===draft.id));
  const approved=(await cms.saveCms(approvingAdmin,{...upd,revision:pending.revision,status:'published'})).item;
  assert.equal(approved.authorId,newsAuthor.id);
  assert((await cms.publicCmsContent())[section].some(r=>r.id===approved.data.id));
  await assert.rejects(()=>cms.saveCms(newsAuthor,{...upd,revision:approved.revision}),e=>e.status===403);
  await assert.rejects(()=>cms.saveCms(newsAuthor,{...upd,revision:approved.revision,operation:'delete'}),e=>e.status===403);
  const disposable=(await cms.saveCms(newsAuthor,{...create,slug:'disposable-'+section})).item;
  await cms.saveCms(newsAuthor,{operation:'delete',section,id:disposable.id,revision:disposable.revision});
  assert(tables.site_cms_items.find(r=>r.id===disposable.id).deleted);
 }
 await assert.rejects(()=>cms.saveCms(newsAuthor,{section:'prominentPeople',operation:'create',status:'draft',data:{}}),e=>e.status===403);
 await assert.rejects(()=>cms.listCms(new URLSearchParams({section:'prominentPeople'}),newsAuthor),e=>e.status===403);
 const rolePolicy=load('lib/auth/account-state.ts');
 assert.deepEqual(rolePolicy.normalizedManagedRoles(['NEWS_AUTHOR','VENDOR','NEWS_AUTHOR'],'APPROVED'),['VENDOR','NEWS_AUTHOR']);
 assert.equal(rolePolicy.normalizedManagedRoles(['NEWS_AUTHOR','SUPER_ADMIN'],'APPROVED'),null);
 assert(rolePolicy.hasAnyRole({role:'VENDOR',roles:['NEWS_AUTHOR','VENDOR']},['NEWS_AUTHOR']));
 assert.deepEqual(rolePolicy.rolesFor({role:'PALACE_ADMIN'}),['PALACE_ADMIN']);
 console.log('PASS: News Author scoped CRUD, administrator publication, combined and legacy roles.');
 const models=load('lib/models/index.ts');for(const model of Object.values(models)){if(!model?.schema?.indexes)continue;const indexes=model.schema.indexes(),keys=indexes.map(([key])=>JSON.stringify(key));assert.equal(new Set(keys).size,keys.length,model.modelName+' has duplicate indexes');}
 const biz=models.Business.schema.indexes();assert.equal(biz.filter(([k])=>k.phone===1).length,1);assert.equal(biz.find(([k])=>k.phone===1)[1].sparse,true);
 assert.equal(models.User.schema.indexes().find(([k])=>k.email===1)[1].unique,true);
 console.log('PASS: sample migration and v1 repair, all 23 sections, private review flags and published-only Hub API, non-destructive sync, access roles, rich-text sanitization, editorial CRUD, scheduling, revision conflicts, email queue dedupe and Mongoose index invariants.');
})().catch(e=>{console.error(e);process.exitCode=1;});
