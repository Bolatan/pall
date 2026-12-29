const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const mod={exports:{}};
new Function('require','module','exports',ts.transpileModule(fs.readFileSync('lib/server/google-search.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}}).outputText)(require,mod,mod.exports);
const search=mod.exports;
const keys=['TAVILY_API_KEY','BRAVE_SEARCH_API_KEY','SERPER_API_KEY','WEB_SEARCH_DAILY_LIMIT','GOOGLE_SEARCH_DAILY_LIMIT','APP_BASE_URL','NEXT_PUBLIC_SITE_URL'];
const original=Object.fromEntries(keys.map(k=>[k,process.env[k]])),originalFetch=global.fetch;
let count=0,quotaUnavailable=false,calls=[],metrics=[],modes={};
const db={collection(name){
 if(name==='hub_rate_limits')return {findOneAndUpdate:async(filter,update)=>{
  assert.match(filter._id,/^assistant-google:\d+$/);assert.equal(update.$inc.count,1);
  if(quotaUnavailable)throw Error('DB unavailable');return {count:++count};
 }};
 if(name==='hub_ai_web_usage')return {insertOne:async item=>metrics.push(item)};
 throw Error(name);
}};
const url='https://example.org/ife-event',title='Ile-Ife Heritage Conference',snippet='Ile-Ife conference announced for January 25, 2027.';
const responseFor=provider=>{
 const row=provider==='serper'?{link:url,title,snippet,date:'January 2027'}:provider==='tavily'?{url,title,content:snippet,published_date:'2026-12-25'}:{url,title,description:snippet,page_age:'2026-12-25'};
 const urlKey=provider==='serper'?'link':'url';
 const items=[row,{...row,[urlKey]:url+'#duplicate'},{...row,[urlKey]:'https://pall-rouge.vercel.app/content/private'},{...row,[urlKey]:'https://pall.test/private'},{...row,[urlKey]:'https://127.0.0.1/secret'},{...row,[urlKey]:'http://example.org/insecure'},{...row,[urlKey]:'https://user:pass@example.org/secret'}];
 return provider==='serper'?{organic:items}:provider==='tavily'?{results:items,answer:'not trusted'}:{web:{results:items}};
};
global.fetch=async(raw,init)=>{
 const u=new URL(raw),provider=u.hostname==='api.tavily.com'?'tavily':u.hostname==='api.search.brave.com'?'brave':'serper';
 calls.push(provider);assert.equal(init.redirect,'error');assert(init.signal);
 if(provider==='tavily'){assert.equal(u.href,'https://api.tavily.com/search');assert.equal(init.headers.Authorization,'Bearer TEST_TAVILY');const body=JSON.parse(init.body);assert.equal(body.query,'Ile-Ife events');assert.equal(body.search_depth,'basic');assert.equal(body.auto_parameters,false);assert.equal(body.include_answer,false);assert.equal(body.include_raw_content,false);assert.equal(body.country,'nigeria');}
 else if(provider==='brave'){assert.equal(u.pathname,'/res/v1/web/search');assert.equal(init.headers['X-Subscription-Token'],'TEST_BRAVE');assert.equal(u.searchParams.get('q'),'Ile-Ife events');assert.equal(u.searchParams.get('country'),'ALL');assert.equal(u.searchParams.get('result_filter'),'web');}
 else {assert.equal(u.href,'https://google.serper.dev/search');assert.equal(init.headers['X-API-KEY'],'TEST_SERPER');assert.equal(JSON.parse(init.body).q,'Ile-Ife events');}
 const mode=modes[provider];
 if(mode==='timeout')throw Object.assign(Error('private raw error'),{name:'TimeoutError'});
 if(mode==='invalid')return Response.json({unexpected:true});
 if(mode==='empty')return Response.json(provider==='serper'?{organic:[]}:provider==='tavily'?{results:[]}:{type:'search'});
 if(typeof mode==='number')return Response.json({error:'unsafe detail'},{status:mode});
 return Response.json(responseFor(provider));
};
const reset=()=>{calls=[];count=0;metrics=[];modes={};quotaUnavailable=false;delete process.env.WEB_SEARCH_DAILY_LIMIT;delete process.env.GOOGLE_SEARCH_DAILY_LIMIT;};
const ask=()=>search.searchWeb(db,'Ile-Ife events');
(async()=>{
 for(const k of keys)delete process.env[k];
 process.env.APP_BASE_URL='https://pall.test';
 assert.equal(search.webSearchConfigured(),false);assert.deepEqual(await ask(),{ok:false,reason:'not_configured'});
 assert.equal(search.webSearchDailyLimit(),25);process.env.GOOGLE_SEARCH_DAILY_LIMIT='100';assert.equal(search.webSearchDailyLimit(),100);
 process.env.WEB_SEARCH_DAILY_LIMIT='25';assert.equal(search.webSearchDailyLimit(),25);
 process.env.TAVILY_API_KEY=' TEST_TAVILY ';process.env.BRAVE_SEARCH_API_KEY='TEST_BRAVE';process.env.SERPER_API_KEY='TEST_SERPER';reset();
 assert.deepEqual(search.webSearchProviders(),['Tavily','Brave','Serper']);
 let result=await ask();assert(result.ok);assert.equal(result.sources.length,1);assert.equal(result.sources[0].details.provider,'Tavily');assert.equal(result.sources[0].description,snippet);assert.equal(result.sources[0].url,url);assert.deepEqual(calls,['tavily']);assert.equal(count,1);
 reset();modes.tavily=429;result=await ask();assert(result.ok);assert.equal(result.sources[0].details.provider,'Brave');assert.deepEqual(calls,['tavily','brave']);assert.equal(count,2);assert.equal(metrics[0].reason,'rate_limited');
 reset();modes.tavily=402;modes.brave='timeout';result=await ask();assert(result.ok);assert.equal(result.sources[0].details.provider,'Serper');assert.deepEqual(calls,['tavily','brave','serper']);assert.equal(count,3);assert.equal(metrics[0].reason,'quota_exhausted');assert.equal(metrics[1].reason,'timeout');
 assert(metrics.every(m=>m.expiresAt instanceof Date&&!('query' in m)&&!('url' in m)&&!('question' in m)));assert(!JSON.stringify(metrics).includes('TEST_'));assert(!JSON.stringify(metrics).includes('private raw error'));
 reset();modes.tavily='invalid';modes.brave='empty';result=await ask();assert(result.ok);assert.equal(result.sources[0].details.provider,'Serper');
 reset();modes.tavily='empty';modes.brave='empty';modes.serper='empty';assert.deepEqual(await ask(),{ok:true,sources:[]});
 reset();modes.tavily=401;modes.brave=503;modes.serper=429;assert.deepEqual(await ask(),{ok:false,reason:'rate_limited'});
 reset();process.env.WEB_SEARCH_DAILY_LIMIT='1';modes.tavily=429;assert.deepEqual(await ask(),{ok:false,reason:'daily_limit'});assert.deepEqual(calls,['tavily']);
 reset();quotaUnavailable=true;assert.deepEqual(await ask(),{ok:false,reason:'quota_unavailable'});assert.equal(calls.length,0);
 reset();assert.deepEqual(await search.searchWeb(db,'my payment reference 123456789'),{ok:false,reason:'private_query'});assert.equal(count,0);assert.equal(calls.length,0);
 delete process.env.TAVILY_API_KEY;result=await ask();assert(result.ok);assert.deepEqual(calls,['brave']);
 reset();delete process.env.BRAVE_SEARCH_API_KEY;result=await ask();assert(result.ok);assert.deepEqual(calls,['serper']);assert.equal(search.googleSearchConfigured(),true);
 console.log('PASS: free-first providers, fallback, legacy Serper, source filtering, private queries, shared request cap and sanitized metrics.');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{global.fetch=originalFetch;for(const k of keys){if(original[k]===undefined)delete process.env[k];else process.env[k]=original[k];}});
