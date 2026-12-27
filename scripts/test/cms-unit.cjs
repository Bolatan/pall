const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'../..');
function load(relative,mocks={}){
 const filename=path.join(root,relative),mod={exports:{}};
 const output=ts.transpileModule(fs.readFileSync(filename,'utf8'),{fileName:filename,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,esModuleInterop:true}});
 assert(!output.diagnostics.some(d=>d.category===ts.DiagnosticCategory.Error),relative);
 new Function('require','module','exports',output.outputText)(key=>key in mocks?mocks[key]:require(key),mod,mod.exports);return mod.exports;
}
const policy=load('lib/cms.ts');
assert.equal(policy.slugify('Ilé-Ifẹ̀ heritage'),'ile-ife-heritage');
assert.equal(policy.cmsVisible({status:'draft',data:{}}),false);
assert.equal(policy.cmsVisible({status:'scheduled',data:{}}),false);
assert.equal(policy.cmsVisible({status:'published',data:{access:'members'}},false),false);
assert.equal(policy.cmsVisible({status:'published',data:{access:'members'}},true),true);
assert.equal(policy.cmsVisible({status:'published',data:{access:'restricted'}},true),false);
assert.equal(policy.cmsVisible({status:'published',data:{},deleted:true}),false);
assert.equal(policy.legacyStatus('campaigns',{status:'active'}),'published');
assert.equal(policy.legacyStatus('heritageItems',{status:'pending_review'}),'pending_review');
const sanitized=policy.sanitizeRichText('<h2 onclick="evil()">Title</h2><img src=x onerror=evil()><script>evil()</script><ul><li><em>Yorùbá</em></li></ul>');
assert.equal(sanitized,'<h2>Title</h2><ul><li><em>Yorùbá</em></li></ul>');assert(!policy.safeMediaUrl('javascript:alert(1)'));assert(!policy.safeMediaUrl('//evil.test/image'));assert(policy.safeMediaUrl('/ife/palace.webp'));
const theme=load('lib/ife-theme.ts'),data=load('lib/data.ts',{'./ife-theme':theme}),community=load('lib/community-store.ts',{'./data':data}),market=load('lib/marketplace-store.ts',{'./data':data,'./ife-theme':theme});
const cfg=load('lib/content.ts',{'@/lib/data':data,'@/lib/community-store':community,'@/lib/marketplace-store':market});
assert.equal(Object.keys(cfg.contentSeeds).length,16);assert(cfg.contentSeeds.royalLineage.every(x=>x.id));assert(cfg.isContentAdmin('SUPER_ADMIN'));assert(!cfg.isContentAdmin('CONTENT_EDITOR'));assert(!cfg.isContentAdmin('CHIEF'));
const clone=x=>structuredClone(x),tables={site_content:[{key:'newsItems',items:[{id:'real-editorial',title:{en:'Existing saved article',yo:''},body:{en:'Existing body',yo:''},status:'published'}],updatedBy:'legacy-admin',updatedAt:new Date()}],hub_preferences:[{userId:'member',email:true}],hub_media:[],hub_notifications:[]};
function match(row,q){return Object.entries(q).every(([k,v])=>{if(k==='$or')return v.some(x=>match(row,x));const a=row[k];if(v&&typeof v==='object'&&!Array.isArray(v)){return Object.entries(v).every(([op,b])=>op==='$ne'?a!==b:op==='$lte'?a!==undefined&&a<=b:op==='$gt'?a>b:op==='$exists'?(a!==undefined)===b:op==='$regex'?new RegExp(b,v.$options||'').test(a):op==='$options'?true:false);}return a===v;});}
function apply(row,u){if(u.$set)Object.assign(row,clone(u.$set));if(u.$unset)for(const k of Object.keys(u.$unset))delete row[k];if(u.$inc)for(const [k,v] of Object.entries(u.$inc))row[k]=(row[k]||0)+v;if(u.$push)for(const [k,v] of Object.entries(u.$push))row[k]=[...(row[k]||[]),...v.$each].slice(v.$slice);}
const db={collection(name){const table=tables[name]||=([]);const api={
 find(q={}){let list=table.filter(r=>match(r,q)).map(clone);return {sort(){return this;},limit(n){list=list.slice(0,n);return this;},skip(n){list=list.slice(n);return this;},async toArray(){return list;}};},
 async findOne(q){return clone(table.find(r=>match(r,q))||null);},
 async updateOne(q,u,opts={}){const row=table.find(r=>match(r,q));if(row){apply(row,u);return {modifiedCount:1,matchedCount:1,upsertedCount:0};}if(opts.upsert){const next={...q,...clone(u.$setOnInsert||{}),...clone(u.$set||{})};table.push(next);return {modifiedCount:0,matchedCount:0,upsertedCount:1};}return {modifiedCount:0,matchedCount:0,upsertedCount:0};},
 async bulkWrite(ops){for(const {updateOne:o} of ops)await api.updateOne(o.filter,o.update,{upsert:o.upsert});},
 async insertOne(row){table.push(clone(row));return {insertedId:row.id};},
 async replaceOne(q,row){const idx=table.findIndex(r=>match(r,q));if(idx<0)return {modifiedCount:0};table[idx]=clone(row);return {modifiedCount:1};}
};return api;}};
class HttpError extends Error{constructor(status,msg){super(msg);this.status=status;}}
const cms=load('lib/server/cms.ts',{'./db':{database:async()=>db,HttpError},'@/lib/content':cfg,'@/lib/cms':policy});
const actor={id:'admin',name:'Admin Test',role:'SUPER_ADMIN'};
(async()=>{
 await cms.syncCms(db);const n=tables.site_cms_items.length;
 assert(n>25);assert(tables.site_cms_items.find(x=>x.data.id==='real-editorial').data.title.en==='Existing saved article');
 assert(tables.site_cms_items.filter(x=>x.section==='newsItems'&&x.sample).every(x=>x.status==='archived'));
 assert(tables.site_cms_items.filter(x=>x.section==='royalLineage').length===data.royalLineage.length);
 await cms.syncCms(db);assert.equal(tables.site_cms_items.length,n);
 const base={operation:'create',section:'newsItems',data:{...policy.contentTemplates.newsItems,title:{en:'Verified test announcement',yo:''}},status:'draft',slug:'verified-test',richText:{'body.en':'<strong>News</strong><script>evil()</script>'},mediaIds:[],notify:true};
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
 const models=load('lib/models/index.ts');for(const model of Object.values(models)){if(!model?.schema?.indexes)continue;const indexes=model.schema.indexes(),keys=indexes.map(([key])=>JSON.stringify(key));assert.equal(new Set(keys).size,keys.length,model.modelName+' has duplicate indexes');}
 const biz=models.Business.schema.indexes();assert.equal(biz.filter(([k])=>k.phone===1).length,1);assert.equal(biz.find(([k])=>k.phone===1)[1].sparse,true);
 assert.equal(models.User.schema.indexes().find(([k])=>k.email===1)[1].unique,true);
 console.log('PASS: sample migration, all 16 sections, non-destructive sync, access roles, rich-text sanitization, editorial CRUD, scheduling, revision conflicts, email queue dedupe and Mongoose index invariants.');
})().catch(e=>{console.error(e);process.exitCode=1;});
