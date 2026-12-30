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
 assert(sponsor.hasSponsoredSidebar('galleryItems'));assert(sponsor.hasSponsoredSidebar('businesses'));assert(sponsor.hasSponsoredSidebar('royalLineage'));assert(sponsor.hasSponsoredSidebar('ooniNews'));assert(!sponsor.hasSponsoredSidebar('newsItems'));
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

// An existing vendor reviewer can approve their own vendor profile without
// gaining a new role or weakening the independent expense approval control.
(async()=>{
 const policy=load('lib/hub/approval-alerts.ts');
 const request=new Request('https://test.local/api/hub/records');
 const HttpError=class extends Error{constructor(status,message){super(message);this.status=status;}};
 let actor,record,owner,history=[],audits=[],notifications=[],transactions=0;
 const db={collection(name){
  assert.equal(name,'hub_records');
  return {
   findOne:async filter=>filter.id===record.id?{...record}:null,
   updateOne:async (filter,update)=>{assert.equal(filter.id,record.id);assert.equal(filter.status,record.status);assert.equal(filter.updatedAt,record.updatedAt);Object.assign(record,update.$set);history.push(update.$push.history);return {modifiedCount:1};}
  };
 }};
 const User={
  updateOne:async (filter,update)=>{assert.equal(filter._id,owner.id);assert.deepEqual(filter.role.$in,['USER','MEMBER']);if(filter.role.$in.includes(owner.role))owner.role=update.$set.role;},
  findById:id=>({lean:async()=>id===owner.id?owner:null})
 };
 const service=load('lib/server/hub.ts',{
  mongoose:{startSession:async()=>({withTransaction:async fn=>{transactions++;return fn();},endSession:async()=>{}})},
  './business-categories':{},'@/lib/auth/account-state':{},'./media':{},'./db':{database:async()=>db,HttpError,cleanText:(v,n)=>typeof v==='string'?v.trim().slice(0,n):''},
  './auth':{actorFor:async()=>actor,audit:async (a,action,category,id,details)=>audits.push({actor:a.id,action,category,id,details})},
  '@/lib/hub/catalog':catalog,'@/lib/models':{User},'./notifications':{trackedNotification:async (...args)=>notifications.push(args)},
  '@/lib/hub/request-notifications':{requestStatusNotification:()=>({subject:'Approval',body:'Approved'})},'./ticketing':{},
  '@/lib/product-media':load('lib/product-media.ts'),'@/lib/hub/approval-alerts':policy,'./approval-alerts':{dispatchApprovalAlerts:async()=>{}}
 });
 function setup(role,kind='vendor',ownerRole=role,self=true){
  actor={id:'reviewer',role};owner={id:self?actor.id:'vendor-owner',role:ownerRole,email:'owner@example.test'};
  record={id:'store-test',kind,title:'Test store',description:'Test store profile',ownerId:owner.id,status:'pending',fields:{},createdAt:'2026-01-01T00:00:00Z',updatedAt:'2026-01-01T00:00:00Z'};
  history=[];audits=[];notifications=[];transactions=0;
 }
 const approve=()=>service.updateRecord(request,{id:record.id,status:'approved',expectedUpdatedAt:record.updatedAt,note:'Reviewed'});
 for(const role of ['SUPER_ADMIN','PALACE_ADMIN']){
  setup(role);assert.deepEqual(await approve(),{id:record.id,status:'approved'});assert.equal(owner.role,role);assert.equal(record.status,'approved');assert.equal(history[0].status,'approved');assert.equal(audits[0].actor,owner.id);assert.equal(audits[0].details.selfApproved,true);assert.equal(notifications.length,1);
 }
 for(const role of ['VENDOR','USER','MEMBER','UNION_OFFICER','CONTENT_EDITOR']){
  setup(role);await assert.rejects(approve,e=>e.status===403);assert.equal(record.status,'pending');assert.equal(transactions,0);
 }
 setup('SUPER_ADMIN','vendor','USER',false);await approve();assert.equal(owner.role,'VENDOR');assert(!audits[0].details.selfApproved);
 setup('PALACE_ADMIN','expense');await assert.rejects(approve,e=>e.status===403&&/separate authorised reviewer/.test(e.message));assert.equal(transactions,0);
 setup('SUPER_ADMIN');record.status='archived';await assert.rejects(approve,e=>e.status===400);assert.equal(transactions,0);
 const workspace=fs.readFileSync('components/hub-workspace.tsx','utf8');assert(workspace.includes('Approve my store'));assert(workspace.includes('record.ownerId===user.id&&(approvalRolesForKind(k).includes(user.role)||user.roles?.some(role=>approvalRolesForKind(k).includes(role)))'));
 console.log('PASS: Super Admin and Palace Admin self-store approval, retained roles, audit/notification, ordinary-user denial, unchanged independent expense review.');
})().catch(e=>{console.error(e);process.exitCode=1});

// Ooni news uses one authorised cover photo in both cards and article previews.
{
 const theme=load('lib/ife-theme.ts'),photos=load('lib/ooni-news-photo.ts',{'@/lib/cms':cms,'@/lib/ife-theme':theme});
 const fallback=photos.ooniNewsImage({});assert.equal(fallback.url,theme.ifeImages.ooni);assert.equal(fallback.filePhoto,true);assert.match(fallback.imageCaption,/not a photograph of this event/);assert(fallback.imageCredit&&fallback.imageSourceUrl&&fallback.imageLicenseUrl);
 const attachments=[{id:'video',mime:'video/mp4',url:'/api/hub/media/video'},{id:'unsafe',mime:'image/jpeg',url:'javascript:alert(1)'},{id:'photo',mime:'image/jpeg',url:'/api/hub/media/photo'}];
 assert.equal(photos.ooniNewsImage({},attachments).url,'/api/hub/media/photo');assert.equal(photos.ooniNewsImage({},attachments).mediaId,'photo');
 const cover=photos.ooniNewsImage({image:'https://example.test/authorised.jpg',imageCredit:'Photographer'},attachments);assert.equal(cover.url,'https://example.test/authorised.jpg');assert.equal(cover.imageCredit,'Photographer');assert.equal(cover.filePhoto,false);
 assert.equal(photos.ooniNewsImage({image:'javascript:alert(1)'}).filePhoto,true);
 assert.equal(photos.ooniNewsImage({image:theme.ifeImages.ooni}).filePhoto,true);
 const view=fs.readFileSync('components/cms-content-view.tsx','utf8');
 const articleBody=view.slice(view.indexOf('{isRoyal||isOoniNews?<div className="flow-root">'),view.indexOf('{isLandmark&&<LandmarkDetails'));
 assert(articleBody.includes('md:float-left md:mr-6 md:mb-3 md:w-[45%]'));
 assert(articleBody.includes('max-w-[340px]'));assert(articleBody.indexOf('<OoniNewsPhoto')<articleBody.indexOf('<CmsRichText'));
 assert.equal((view.match(/<OoniNewsPhoto\b/g)||[]).length,1);
 assert(view.includes('m.id!==ooniPhoto?.mediaId'));
 console.log('PASS: Ooni news photo selection, uploaded photo fallback, safe URLs, attributed file portrait and responsive article text wrapping.');
}
