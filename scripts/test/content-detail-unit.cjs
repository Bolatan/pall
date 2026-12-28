const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
function load(path,mocks={}){
 const mod={exports:{}};
 const out=ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,esModuleInterop:true}});
 new Function('require','module','exports',out.outputText)(key=>key in mocks?mocks[key]:require(key),mod,mod.exports);
 return mod.exports;
}
const cms=load('lib/cms.ts'),routes=load('lib/commerce-routes.ts'),tabs=load('lib/palace-tabs.ts');
const catalog=load('lib/hub/catalog.ts',{'./countries':load('lib/hub/countries.ts')});
const hub=load('lib/server/hub.ts',{'@/lib/product-media':load('lib/product-media.ts'),'./business-categories':{},'@/lib/auth/account-state':{},'./media':{},'./db':{HttpError:class HttpError extends Error{constructor(status,message){super(message);this.status=status;}},cleanText:(v,n)=>typeof v==='string'?v.trim().slice(0,n):''},'./auth':{},'@/lib/hub/catalog':catalog,'@/lib/models':{},'./notifications':{},'@/lib/hub/request-notifications':{},'./ticketing':{},'@/lib/hub/approval-alerts':{},'./approval-alerts':{}});
for(const [section,tab] of Object.entries({galleryItems:'gallery',royalLineage:'lineage',quarters:'quarters',palaceStatements:'announcements'})){
 assert.equal(cms.sectionRoutes[section],'/palace?tab='+tab);
 assert.equal(tabs.palaceTab(tab),tab);
}
assert.equal(tabs.palaceTab('audience'),'audience');
assert.equal(tabs.palaceTab('unknown'),'profile');
assert.equal(tabs.palaceTab(['gallery','audience']),'profile');
const discussion=catalog.getKind('discussion');
const expectedQuarterTopics=catalog.traditionalQuarters.map(q=>q+' Quarter');
assert.deepEqual(discussion.fields[0].options,['General',...expectedQuarterTopics,'Culture','Development','Education','Business']);
for(const q of catalog.traditionalQuarters)assert.deepEqual(hub.validatedFields(discussion,{category:q+' Quarter',quarter:'Invalid'}),{category:q+' Quarter',quarter:q});
assert.deepEqual(hub.validatedFields(discussion,{category:'General',quarter:'Iremo'}),{category:'General'});
assert.throws(()=>hub.validatedFields(discussion,{category:'Quarter matters'}),/Invalid Topic/);
assert.deepEqual(hub.validatedFields(discussion,{category:'Quarter matters'},{category:'Quarter matters'}),{category:'Quarter matters'});
assert.throws(()=>hub.validatedFields(discussion,{category:'Unknown Quarter'}),/Invalid Topic/);
const now=Date.now(),future=new Date(now+86400000).toISOString(),expired=new Date(now-86400000).toISOString();
const active=(id,overrides={})=>({id,kind:'service',title:'Test advert',description:'Example public listing',fields:{image:'https://example.test/public.jpg'},status:'approved',featuredUntil:future,...overrides});
const rows=[
 active('expired',{featuredUntil:expired}),
 active('missing',{featuredUntil:undefined}),
 active('invalid',{featuredUntil:'invalid date'}),
 active('pending',{status:'pending'}),
 active('private',{kind:'advertisement'}),
 active('members',{fields:{visibility:'members'}}),
 active('internal',{internal:true}),
 active('interview',{fields:{interview:true}}),
 active('sample',{sample:true}),
 active('deleted',{deleted:true}),
 active('self'),
 active('service',{attachments:[{id:'private-file',private:true,mime:'image/png'}]}),
 active('craft',{kind:'product',attachments:[{id:'public-file',private:false,mime:'image/png'}]}),
 active('classified',{kind:'classified',fields:{image:'javascript:alert(1)'}}),
 active('extra'),
];
let filter;
const db={collection(name){assert.equal(name,'hub_records');return {find(q){filter=q;return {sort(){return this},limit(n){assert.equal(n,60);return this},async toArray(){return rows;}}}}}};
const sponsor=load('lib/server/sponsored-listings.ts',{'./db':{database:async()=>db},'./hub':hub,'@/lib/hub/catalog':catalog,'@/lib/commerce-routes':routes,'@/lib/cms':cms});
(async()=>{
 assert(sponsor.hasSponsoredSidebar('galleryItems'));assert(sponsor.hasSponsoredSidebar('businesses'));assert(sponsor.hasSponsoredSidebar('royalLineage'));assert(!sponsor.hasSponsoredSidebar('newsItems'));
 const ads=sponsor.selectSponsoredListings(rows,'self',now);
 assert.deepEqual(ads.map(x=>x.id),['service','craft','classified']);
 assert.equal(ads[0].href,'/directory?record=service');
 assert.equal(ads[0].image,'https://example.test/public.jpg');
 assert.equal(ads[1].image,'/api/hub/media/public-file');
 assert.equal(ads[1].href,'/marketplace?product=craft');
 assert.equal(ads[2].image,'');
 assert(!JSON.stringify(ads).includes('private-file'));
 assert.deepEqual((await sponsor.activeSponsoredListings('self')).map(x=>x.id),['service','craft','classified']);
 assert.equal(filter.status,'approved');assert.equal(filter.id.$ne,'self');assert(filter.featuredUntil.$gt);
 const dev=fs.readFileSync('app/development/page.tsx','utf8'),admin=fs.readFileSync('app/admin/content/page.tsx','utf8');
 assert(!/officerOverride|Test as Officer|Union Officer Mode|Public Viewer Mode/.test(dev));
 assert(admin.includes('Delete this record? It will be removed from public pages and kept in the archive.'));
 console.log('PASS: Palace deep links, invalid tab fallback, public-only active sponsored listings, current listing exclusion, public media, safe promotion routes, simplified controls and six validated quarter discussion topics.');
})().catch(e=>{console.error(e);process.exitCode=1;});

// Public storefront naming remains opt-in and applies to vendor profile edits.
{
 const vendor=catalog.getKind('vendor');
 const registration={businessCategory:'Crafts',contact:'private contact',verification:'private evidence'};
 const named={...registration,storefrontName:'  Ifẹ̀ Àdìrẹ & Crafts  ',storefrontPublic:true};
 const validated=hub.validatedFields(vendor,named);
 assert.equal(validated.storefrontName,'Ifẹ̀ Àdìrẹ & Crafts');
 assert.equal(validated.storefrontPublic,true);
 assert.throws(()=>hub.validatedFields(vendor,{...registration,storefrontPublic:true,storefrontName:'  '}),/public storefront name/);
 assert.equal(hub.validatedFields(vendor,{...registration,storefrontName:'My private shop',storefrontPublic:false}).storefrontName,'My private shop');
 assert.equal(hub.validatedFields(vendor,{...named,storefrontName:'Renamed Ifẹ̀ shop'},validated).storefrontName,'Renamed Ifẹ̀ shop');
 // Old integrations and existing unnamed private registrations remain valid.
 assert.deepEqual(hub.validatedFields(vendor,registration),registration);
 console.log('PASS: vendor name validation, renaming, opt-in publication, and legacy registration compatibility.');
}

{
 const vendor=catalog.getKind('vendor'), fields=vendor.fields;
 assert.equal(fields.find(f=>f.key==='location').label,'Location');
 for(const key of ['quarter','storefrontQuarter']){
  const field=fields.find(f=>f.key===key);assert.equal(field.type,'select');assert.deepEqual(field.options,[...catalog.traditionalQuarters]);
 }
 const registration={businessCategory:'Crafts',contact:'private contact',verification:'private evidence'};
 const separate={...registration,location:'Private address',quarter:'Iremo',storefrontName:'Ife store',storefrontPublic:true,storefrontLocation:'Public address',storefrontQuarter:'Ilare'};
 assert.deepEqual(hub.validatedFields(vendor,separate),separate);
 assert.throws(()=>hub.validatedFields(vendor,{...separate,quarter:'Unknown'}),/Invalid Quarter/);
 assert.throws(()=>hub.validatedFields(vendor,{...separate,storefrontQuarter:'Unknown'}),/Invalid Public storefront quarter/);
 const legacy={...registration,location:'Old Road, Ilare Quarter',storefrontLocation:'Old Road, Ilare Quarter'};
 assert.deepEqual(hub.validatedFields(vendor,legacy),legacy);
 console.log('PASS: store location and quarter are separate validated fields, legacy combined location text retained.');
}
