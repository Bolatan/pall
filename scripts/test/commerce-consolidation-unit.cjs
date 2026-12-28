const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
function load(path,mocks={}){const mod={exports:{}};const out=ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,esModuleInterop:true}});new Function('require','module','exports',out.outputText)(key=>key in mocks?mocks[key]:require(key),mod,mod.exports);return mod.exports;}
const routes=load('lib/commerce-routes.ts'),cats=load('lib/business-categories.ts');
assert.equal(routes.legacyCommerceHref('marketplace'),'/marketplace');
assert.equal(routes.legacyCommerceHref('marketplace',{record:'p-1',q:'text & cloth'}),'/marketplace?record=p-1&q=text+%26+cloth');
assert.equal(routes.legacyCommerceHref('marketplace',{tab:'directory'}),'/directory');
assert.equal(routes.legacyCommerceHref('marketplace',{tab:'landmarks'}),'/tourism#landmarks');
assert.equal(routes.legacyCommerceHref('tourism',{tab:'guides'}),'/tourism#guides');
assert.equal(routes.legacyCommerceHref('directories',{scope:'mine'}),'/vendor/dashboard?tab=directory');
assert.equal(routes.legacyCommerceHref('tourism',{kind:'itinerary'}),'/vendor/dashboard?kind=itinerary&tab=itinerary');
assert.equal(routes.legacyCommerceHref('marketplace',{scope:'review',record:'v-1'}),'/hub/review?record=v-1');
assert.equal(routes.publicHubHref('product','marketplace','p1'),'/marketplace?product=p1');
assert.equal(routes.publicHubHref('guide','tourism','g1'),'/tourism?record=g1#guides');
assert.equal(routes.publicHubHref('service','directories','s1'),'/directory?record=s1');
assert.equal(routes.publicHubHref('notice','community','n1'),'/hub/community?record=n1');
assert(!routes.hideLinkedReference({title:'Same title'},new Set(['p1'])));
assert(routes.hideLinkedReference({liveRecordId:'p1'},new Set(['p1'])));
assert(!routes.hideLinkedReference({liveRecordId:'p1'},new Set()));
assert.equal(cats.legacyDirectoryCategoryId('Hospital'),'healthcare');
assert.equal(cats.legacyDirectoryCategoryId('Crafts'),'crafts');
assert.equal(cats.legacyDirectoryCategoryId('Hotel'),'hospitality');
assert.equal(cats.legacyDirectoryCategoryId('Unknown category'),'');
const requests=[];
let actor={id:'owner-one'};
const db={collection(name){return{
 async distinct(field,filter){requests.push({name,filter});assert.equal(filter.ownerId,'owner-one');return field==='id'?['owned-record']:['owned-payment'];},
 find(filter){requests.push({name,filter});return {sort(){return this},limit(){return this},async toArray(){if(name==='hub_actions'){assert.deepEqual(filter.recordId,{$in:['owned-record']});return [{id:'a',message:'Enquiry'}];}if(name==='hub_records'){assert.deepEqual(filter['fields.orderRef'],{$in:['owned-payment']});return [{id:'review',title:'Great tour',description:'Good',fields:{rating:5,orderRef:'owned-payment'},createdAt:'2026-12-20'}];}assert.equal(filter.ownerId,'owner-one');return [{reference:'owned-payment',recordTitle:'Tour'}];}};},
 aggregate(pipeline){requests.push({name,filter:pipeline[0].$match});assert.equal(pipeline[0].$match.ownerId,'owner-one');return {async toArray(){return []}};}
};}};
class HttpError extends Error{constructor(status,message){super(message);this.status=status;}}
const svc=load('lib/server/vendor-workspace.ts',{'./auth':{actorFor:async()=>actor},'./db':{database:async()=>db,HttpError},'@/lib/commerce-routes':routes});
(async()=>{
 await svc.vendorWorkspace(new Request('https://pall.test/vendor?view=overview'));
 assert.equal((await svc.vendorWorkspace(new Request('https://pall.test/vendor?view=enquiries'))).actions.length,1);
 const review=(await svc.vendorWorkspace(new Request('https://pall.test/vendor?view=reviews'))).reviews[0];assert.equal(review.listing,'Tour');assert.equal(review.rating,5);assert(!JSON.stringify(review).includes('owned-payment'));
 await assert.rejects(svc.vendorWorkspace(new Request('https://pall.test/vendor?view=admin')),e=>e.status===400);
 console.log('PASS: canonical routes and old URL/query compatibility, explicit reference linking, legacy category mapping, owner-scoped dashboard/requests/reviews and private payment-reference redaction.');
})().catch(e=>{console.error(e);process.exitCode=1});
