const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
function load(file,mocks={}){
 const mod={exports:{}},code=ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}});
 assert(!code.diagnostics.some(x=>x.category===ts.DiagnosticCategory.Error),file);
 new Function('require','module','exports',code.outputText)(k=>k in mocks?mocks[k]:require(k),mod,mod.exports);return mod.exports;
}
const cms=load('lib/cms.ts'),catalog=load('lib/hub/catalog.ts',{'./countries':load('lib/hub/countries.ts')});
class HttpError extends Error{constructor(status,message){super(message);this.status=status;}}
const read=(row,key)=>key.split('.').reduce((v,k)=>v?.[k],row);
// Evaluate the Mongo filters actually passed by both count and detail queries.
const expr=(row,v)=>{
 if(typeof v==='string'&&v.startsWith('$'))return read(row,v.slice(1));
 if(Array.isArray(v))return v.map(x=>expr(row,x));
 if(v&&typeof v==='object'){
  const [op,operand]=Object.entries(v)[0],a=expr(row,operand);
  switch(op){case '$and':return a.every(Boolean);case '$or':return a.some(Boolean);case '$in':return a[1].includes(a[0]);case '$eq':return a[0]===a[1];case '$ne':return a[0]!==a[1];case '$ifNull':return a[0]??a[1];case '$type':return a===null?'null':a===undefined?'missing':Array.isArray(a)?'array':typeof a;}
  throw Error('Unexpected expression '+op);
 }return v;
};
const match=(row,q)=>Object.entries(q).every(([k,v])=>{
 if(k==='$or')return v.some(x=>match(row,x));
 if(k==='$expr')return expr(row,v);
 const a=read(row,k);if(v&&typeof v==='object')return Object.entries(v).every(([op,b])=>op==='$in'?b.includes(a):op==='$ne'?a!==b:false);
 return a===v;
});
const hub=(id,kind='notice',change={})=>({id,kind,title:id,status:'approved',fields:{},createdAt:'2026-12-28',updatedAt:'2026-12-28',ownerId:'PRIVATE OWNER',...change});
const editorial=(id,section='newsItems',change={})=>({id,section,slug:id,status:'published',data:{title:{en:id}},publishedAt:'2026-12-28',authorId:'PRIVATE EDITOR',...change});
const hubRows=[...Array.from({length:25},(_,i)=>hub('notice-'+String(i).padStart(2,'0'))),hub('job','vacancy'),hub('public-artefact','artefact',{fields:{visibility:'public'}}),hub('member-artefact','artefact',{fields:{visibility:'members'}}),hub('unknown-visibility','artefact'),hub('appointment','audience'),hub('vendor-private','vendor'),hub('private-ad','advertisement'),hub('issue','issue'),hub('draft','notice',{status:'pending'}),hub('archived','notice',{status:'archived'}),hub('sample','notice',{sample:true}),hub('removed','notice',{deleted:true}),hub('internal','notice',{fields:{internal:true}}),hub('interview','notice',{interview:true}),hub('unknown','not-a-kind'),hub('bad-visibility','notice',{fields:{visibility:'internal'}}),hub('malformed','notice',{fields:null})];
const cmsRows=[...Object.keys(cms.contentTemplates).map(s=>editorial('record-'+s,s,{data:{title:{en:'Article '+s},...(s==='heritageItems'?{access:'public'}:{})}})),...Array.from({length:25},(_,i)=>editorial('news-'+String(i).padStart(2,'0'))),editorial('draft','newsItems',{status:'draft'}),editorial('scheduled','newsItems',{status:'scheduled'}),editorial('pending','newsItems',{status:'pending_review'}),editorial('archived','newsItems',{status:'archived'}),editorial('deleted','newsItems',{deleted:true}),editorial('sample','newsItems',{sample:true}),editorial('members','heritageItems',{data:{access:'members'}}),editorial('restricted','heritageItems',{data:{access:'restricted'}}),editorial('unspecified-heritage','heritageItems',{data:{title:'Hidden heritage'}}),editorial('internal','newsItems',{data:{internal:true,title:'PRIVATE INTERNAL'}}),editorial('interview','newsItems',{interview:true}),editorial('legacy-access','newsItems',{data:{accessLevel:'internal'}}),editorial('mixed-access','newsItems',{data:{access:'public',accessLevel:'members'}}),editorial('unknown','not-a-section'),editorial('malformed','newsItems',{data:null})];
let initialized=0,published=0;
const db={collection(name){const table=name==='hub_records'?hubRows:cmsRows;assert(['hub_records','site_cms_items'].includes(name));return {
 aggregate(pipeline){const [m,g]=pipeline;assert(m.$match&&g.$group);const counts=new Map();for(const row of table.filter(r=>match(r,m.$match))){const group=expr(row,g.$group._id);counts.set(group,(counts.get(group)||0)+1);}return {toArray:async()=>[...counts].map(([_id,count])=>({_id,count}))};},
 countDocuments:async q=>table.filter(r=>match(r,q)).length,
 find(q,opts){let data=table.filter(r=>match(r,q));assert.equal(opts.projection.ownerId,undefined);assert.equal(opts.projection.authorId,undefined);const cursor={sort(){data=data.slice().sort((a,b)=>a.id.localeCompare(b.id));return cursor;},skip(n){data=data.slice(n);return cursor;},limit(n){data=data.slice(0,n);return cursor;},toArray:async()=>data};return cursor;}
};}};
const service=load('lib/server/community-insights.ts',{'./cms':{cmsDatabase:async()=>{initialized++;return db;},publishDue:async()=>{published++;}},'./db':{HttpError},'@/lib/cms':cms,'@/lib/hub/catalog':catalog});
const params=(source,module,page='1')=>new URLSearchParams({source,module,page});
(async()=>{
 assert.equal(await service.insightsDatabase(),db);assert.equal(initialized,1);assert.equal(published,1);
 const {publication,listingCounts,cmsCounts}=await service.publicationInsights(db);
 assert.equal(publication.hubTotal,27);assert.equal(publication.cmsTotal,47);assert.equal(publication.total,74);
 assert.equal(publication.hubModules.reduce((n,x)=>n+x.count,0),27);
 assert.equal(publication.cmsSections.reduce((n,x)=>n+x.count,0),47);assert.equal(publication.cmsSections.length,22);
 assert.equal(publication.hubModules.find(x=>x.id==='community').count,25);
 assert.equal(publication.cmsSections.find(x=>x.id==='royalLineage').count,1);
 assert.equal(publication.hubModules.find(x=>x.id==='palace').count,0);
 assert(!listingCounts.some(r=>['audience','vendor','advertisement','issue','not-a-kind'].includes(r._id)));
 assert(!cmsCounts.some(r=>r._id==='not-a-section'));
 // The same filters count and retrieve across all pages; no arbitrary 300 row cap.
 for(const [source,items] of [['hub',publication.hubModules],['cms',publication.cmsSections]])for(const mod of items){
  let all=[];const first=await service.insightDetail(db,params(source,mod.id));assert.equal(first.total,mod.count);assert(first.records.length<=20);
  for(let p=1;p<=first.pages;p++){const detail=await service.insightDetail(db,params(source,mod.id,String(p)));all.push(...detail.records);assert(!JSON.stringify(detail).includes('PRIVATE'));assert(detail.records.every(r=>r.href.startsWith(source==='hub'?'/hub/':'/content/')));}
  assert.equal(all.length,mod.count);assert.equal(new Set(all.map(x=>x.id)).size,mod.count);
 }
 const hubDetail=await service.insightDetail(db,params('hub','community','999'));assert.equal(hubDetail.page,2);assert.equal(hubDetail.records.length,5);assert(hubDetail.records.every(r=>r.href==='/hub/community?record='+r.id));
 const cmsDetail=await service.insightDetail(db,params('cms','newsItems','2'));assert.equal(cmsDetail.total,26);assert.equal(cmsDetail.records.length,6);assert(cmsDetail.records.every(r=>r.href==='/content/'+r.id));
 await assert.rejects(()=>service.insightDetail(db,params('hub','infrastructure')),e=>e.status===400);
 await assert.rejects(()=>service.insightDetail(db,params('cms','constructor')),e=>e.status===400);
 await assert.rejects(()=>service.insightDetail(db,params('private','community')),e=>e.status===400);
 // Counts reflect publication changes, not historical snapshots.
 cmsRows.push(editorial('newly-approved','chiefs'));hubRows[0].status='archived';
 const updated=(await service.publicationInsights(db)).publication;assert.equal(updated.hubTotal,26);assert.equal(updated.cmsTotal,48);assert.equal(updated.total,74);
 console.log('PASS: all 22 public CMS sections, public Hub module totals, shared filters and paginated drilldown, empty modules, invalid filters, dynamic publication changes, sample/private/internal/restricted exclusions, safe public record projections and links.');
})().catch(e=>{console.error(e);process.exitCode=1;});
