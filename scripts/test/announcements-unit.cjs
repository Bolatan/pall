const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
function load(file,mocks={}){const mod={exports:{}};const out=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,esModuleInterop:true}});new Function('require','module','exports',out.outputText)(key=>key in mocks?mocks[key]:require(key),mod,mod.exports);return mod.exports;}
const catalog=load('lib/hub/catalog.ts',{'./countries':load('lib/hub/countries.ts')});
const a=load('lib/announcements.ts',{'./hub/catalog':catalog});
const cms=load('lib/cms.ts');
class HttpError extends Error{constructor(status,message){super(message);this.status=status;}}
const b=load('lib/server/broadcast-content.ts',{'@/lib/cms':cms,'@/lib/hub/catalog':catalog,'@/lib/announcements':a,'./db':{HttpError}});
const id='1234567890abcdefabcdef12',user={_id:id,isActive:true,accountStatus:'enabled',membershipStatus:'APPROVED',quarter:catalog.traditionalQuarters[0],email:'member@example.test',phone:'+2348031234567'};
assert.equal(a.parseAudience({mode:'selected',userIds:[]}),null);
assert.equal(a.parseAudience({mode:'quarters',quarters:['not a quarter']}),null);
assert.deepEqual(a.parseAudience({mode:'selected',userIds:[id,id]}),{mode:'selected',userIds:[id]});
assert.equal(a.parseChannels({email:true,sms:true},true),null);
assert(a.canReceive(user,{email:true},{mode:'members'},'email'));
assert(!a.canReceive(user,{email:false},{mode:'all'},'email'));
assert(!a.canReceive({...user,isActive:false},{email:true},{mode:'all'},'email'));
assert(!a.canReceive(user,{email:true},{mode:'selected',userIds:['other']},'email'));
const row={id:'news:1',slug:'news-1',section:'newsItems',status:'published',sample:false,data:{title:{en:'Community story'},body:{en:'Published body'}},revision:1,updatedAt:'2026-12-28'};
for(const change of [{status:'draft'},{sample:true},{deleted:true},{data:{...row.data,access:'internal'}},{data:{...row.data,access:'members'}},{data:{...row.data,interview:true}}])assert.equal(b.cmsNewsletterEntry({...row,...change}),null);
const entry=b.cmsNewsletterEntry(row);assert(entry);assert.equal(entry.path,'/content/news-1');
const hub={id:'hub:1',kind:'notice',status:'approved',title:'Community notice',description:'Public update',fields:{},updatedAt:'2026-12-28'};
assert(b.hubNewsletterEntry(hub));assert.equal(b.hubNewsletterEntry({...hub,kind:'audience'}),null);assert.equal(b.hubNewsletterEntry({...hub,status:'pending'}),null);
let rows=[row];const db={collection:name=>({aggregate:()=>({toArray:async()=>name==='site_cms_items'?rows:[hub]}),find:()=>({toArray:async()=>name==='site_cms_items'?rows:[hub]})})};
(async()=>{const entries=await b.generateNewsletterEntries(db,5);assert.equal(entries.length,2);assert(await b.newsletterSourcesCurrent(db,entries));rows=[{...row,revision:2}];assert(!await b.newsletterSourcesCurrent(db,entries));rows=[{...row,status:'archived'}];assert(!await b.newsletterSourcesCurrent(db,entries));process.env.APP_BASE_URL='https://pall.test';const body=b.newsletterBody({intro:'Welcome',entries});assert.match(body,/## Community story/);assert.match(body,/https:\/\/pall.test\/hub\/notifications/);console.log('Announcement audience and newsletter safety tests passed.');})().catch(e=>{console.error(e);process.exitCode=1});
