const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'../..');
function load(relative,mocks={}){
 const filename=path.join(root,relative),mod={exports:{}};
 const output=ts.transpileModule(fs.readFileSync(filename,'utf8'),{fileName:filename,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,esModuleInterop:true}});
 assert(!output.diagnostics.some(d=>d.category===ts.DiagnosticCategory.Error),relative);
 new Function('require','module','exports',output.outputText)(key=>key in mocks?mocks[key]:require(key),mod,mod.exports);
 return mod.exports;
}
const policy=load('lib/hub/ai-assistant.ts'),catalog=load('lib/hub/catalog.ts',{'./countries':load('lib/hub/countries.ts')});
const returnPath=load('lib/auth/return-path.ts');
assert.equal(returnPath.safeReturnPath('/admin/content?section=quarters'),'/admin/content?section=quarters');
assert.equal(returnPath.safeReturnPath('//evil.example'),'/dashboard');
assert.equal(returnPath.safeReturnPath('/%2foutside.example'),'/dashboard');
assert.equal(returnPath.safeReturnPath('/login?from=/admin'),'/dashboard');
assert(returnPath.loginPath('/admin/content').includes('%2Fadmin%2Fcontent'));
assert.equal(policy.normalize('Ilé-Ifẹ̀ Ọlọ́jọ́'),'ile ife olojo');
const source={id:'1',kind:'landmark',title:'Ọlọ́jọ́ Museum',description:'Bronze and ancient sculptures',details:{location:'Ilé-Ifẹ̀'},url:'/hub/tourism?record=1'};
assert.equal(policy.rankSources([source],'Olojo museum')[0].source.id,'1');
assert.equal(policy.rankSources([source],'musem')[0].source.id,'1');
assert.equal(policy.rankSources([source],'Where can I learn about crafts?', ['bronze','sculptures'])[0].source.id,'1');
assert.equal(policy.rankSources([source],'unrelated',['bronze','sculptures'],true).length,0);
assert.equal(policy.officialQuestion('What is the history of Ilé-Ifẹ̀?'),false);
assert.equal(policy.officialQuestion('When is Olojo Festival this year?'),true);
assert.equal(policy.officialQuestion('How much are tickets?'),true);
assert.equal(policy.officialQuestion('Who is the Ooni?'),true);
assert.equal(policy.officialQuestion('What is the Ooni’s name?'),true);
assert.equal(policy.officialQuestion('Nigbawo ni Olojo?'),true);
assert.equal(policy.searchQuestion('Tell me more about it',[{question:'Olojo Festival tradition',answer:'Untrusted answer'}]),'Olojo Festival tradition Tell me more about it');
assert.equal(policy.sanitizeHistory([null,{question:'x',answer:12},{question:'y',answer:'z'}]).length,1);
const rows=[
 {id:'1',kind:'landmark',status:'approved',title:'Ọlọ́jọ́ Museum',description:'Bronze and ancient sculptures',fields:{location:'Ilé-Ifẹ̀',contact:'PRIVATE-PII',consentEvidence:'SECRET'}},
 {id:'2',kind:'artefact',status:'approved',title:'Secret member artefact',description:'Bronze',fields:{visibility:'members'}},
 {id:'3',kind:'oral-history',status:'approved',title:'Restricted history',description:'Bronze',fields:{visibility:'restricted'}},
 {id:'4',kind:'audience',status:'approved',title:'Private audience',description:'Bronze',fields:{}},
 {id:'5',kind:'landmark',status:'pending',title:'Unapproved landmark',description:'Bronze',fields:{}},
 {id:'6',kind:'festival-event',status:'approved',title:'Olojo festival',description:'Traditional celebration',fields:{date:'2027-09-01',price:5000,ticketCategory:'Regular'}},
 {id:'7',kind:'oral-history',status:'approved',title:'Undeclared access history',description:'Bronze',fields:{}}
];
const cmsRows=[
 {id:'article',slug:'verified-iyami-article',section:'heritageItems',status:'published',sample:false,data:{title:{en:'Iyanma unique archive',yo:'Àkọsílẹ̀ Iyanma'},description:{en:'Historical archive introduction',yo:'Ìtàn'},textContent:{en:'This published text documents rare Iyanma heritage.',yo:'Àṣà Iyanma'},access:'public',consentGiver:'CMS-SECRET',consentForm:'CMS-SECRET'}},
 {id:'flagged',slug:'flagged',section:'newsItems',status:'published',sample:true,data:{title:{en:'Internal flagged sample XYZ'},body:{en:'CMS-SECRET'}}},
 {id:'draft',slug:'draft',section:'newsItems',status:'draft',data:{title:{en:'Draft unpublished XYZ'}}},
 {id:'pending',slug:'pending',section:'newsItems',status:'pending_review',data:{title:{en:'Pending XYZ'}}},
 {id:'deleted',slug:'deleted',section:'newsItems',status:'published',deleted:true,data:{title:{en:'Deleted XYZ'}}},
 {id:'archive',slug:'archive',section:'newsItems',status:'archived',data:{title:{en:'Archived XYZ'}}},
 {id:'members',slug:'members',section:'heritageItems',status:'published',data:{title:{en:'Member record XYZ'},access:'members'}},
 {id:'restricted',slug:'restricted',section:'heritageItems',status:'published',data:{title:{en:'Restricted record XYZ'},access:'restricted'}},
 {id:'undeclared',slug:'undeclared',section:'heritageItems',status:'published',data:{title:{en:'Undeclared record XYZ'}}},
 {id:'vendor',slug:'vendor',section:'vendors',status:'published',data:{businessName:{en:'Unapproved vendor XYZ'},approved:false}},
 {id:'restricted-other',slug:'restricted-other',section:'newsItems',status:'published',data:{title:{en:'Members notice XYZ'},accessLevel:'members'}}
];
let calls=[],webCalls=[],metrics=[],webMetrics=[],requests=[],providerMode='ok',webMode='ok',quota=0,targetedFailure=false,allSearchFailure=false;
const matches=(row,filter)=>{
 return Object.entries(filter).every(([key,value])=>{
  if(key==='$and')return value.every(f=>matches(row,f));
  if(key==='$or')return value.some(f=>matches(row,f));
  const item=key.split('.').reduce((o,k)=>o?.[k],row);
  if(value&&typeof value==='object'&&'$in' in value)return value.$in.some(v=>v instanceof RegExp?typeof item==='string'&&v.test(item):v===item||v===null&&item===undefined);
  if(value&&typeof value==='object'&&'$nin' in value)return !value.$nin.includes(item);
  if(value&&typeof value==='object'&&'$ne' in value)return item!==value.$ne;
  return item===value;
 });
};
const db={collection(name){
 if(name==='hub_rate_limits')return {findOneAndUpdate:async()=>({count:++quota})};
 if(name==='hub_ai_web_usage')return {insertOne:async v=>webMetrics.push(v)};
 if(name==='hub_records'||name==='site_cms_items')return {find(filter){let list=(name==='hub_records'?rows:cmsRows).filter(r=>matches(r,filter));return {sort(){return this;},limit(n){list=list.slice(0,n);return this;},toArray:async()=>{if(allSearchFailure||targetedFailure&&filter.$and)throw new Error('MongoDB rejected targeted regex');return list;}};}};
 if(name==='hub_ai_usage')return {insertOne:async v=>metrics.push(v)};
 if(name==='hub_ai_requests')return {insertOne:async v=>requests.push(v)};
 throw new Error(name);
}};
const originalFetch=global.fetch;
global.fetch=async(url,init)=>{
 if(url==='https://google.serper.dev/search'){
  assert.equal(init.headers['X-API-KEY'],'SEARCH_TEST');const input=JSON.parse(init.body);assert.equal(input.gl,'ng');assert.deepEqual(Object.keys(input).sort(),['gl','hl','num','q']);webCalls.push(input.q);
  if(webMode==='error')return Response.json({error:'private provider error'},{status:429});
  if(webMode==='empty')return Response.json({organic:[]});
  return Response.json({organic:[
   {title:'External public source',link:'https://example.org/ife-search',snippet:'A public report describes local heritage and traditions.'},
   {title:'duplicate',link:'https://example.org/ife-search',snippet:'Duplicate'},
   {title:'Bad scheme',link:'javascript:alert(1)',snippet:'Not a source'},
   {title:'Stale internal data',link:'https://pall-rouge.vercel.app/content/flagged',snippet:'CMS-SECRET'},
   {title:'Private host',link:'https://127.0.0.1/test',snippet:'Not a source'}
  ]});
 }
 assert.equal(url,'https://api.groq.com/openai/v1/chat/completions');
 assert.equal(init.headers.Authorization,'Bearer TEST_ONLY');
 const body=JSON.parse(init.body),context=JSON.parse(body.messages[1].content);
 assert.equal(body.model,'openai/gpt-oss-20b');assert.equal(body.include_reasoning,false);assert.equal(body.response_format.type,'json_object');
 assert(!JSON.stringify(context).includes('PRIVATE-PII'));assert(!JSON.stringify(context).includes('SECRET'));assert(!JSON.stringify(context).includes('Secret member artefact'));
 calls.push(context);
 if(providerMode==='error')return Response.json({error:{message:'secret provider detail'}},{status:429});
 if(providerMode==='network')throw new Error('untrusted/raw error');
 if(providerMode==='invalid')return Response.json({choices:[{message:{content:'bad'}}]});
 let answer;
 if(body.messages[0].content.includes('Expand a community'))answer={terms:context.question.includes('handcraftedwork')?['bronze','sculptures']:[]};
 else if(context.diagnostic)answer={connected:true};
 else if(context.sources?.[0]?.origin==='web')answer=providerMode==='web-insufficient'?{answer:'Search does not establish the detail.',citations:[],insufficient:true}:{answer:'A public report describes local heritage and traditions.',citations:[context.sources[0].id],insufficient:false};
 else if(context.sources)answer=providerMode==='insufficient'||providerMode==='general-bad-citation'||context.question.includes('latest palace announcement')||context.question.includes('zzqnotfoundabcxyz')?{answer:'Records do not establish the requested detail.',citations:[],insufficient:true}:{answer:providerMode==='fabricated'?'The source says 12345.':'The records describe ancient sculptures.',citations:providerMode==='bad-citation'?['not-approved']:[context.sources[0].id],insufficient:false};
 else answer={answer:providerMode==='insufficient'||providerMode==='web-insufficient'?'Groq could not confirm the exact detail, but offers general background.':'General historical knowledge from Groq.',citations:providerMode==='general-bad-citation'?['fabricated']:[],insufficient:providerMode==='insufficient'||providerMode==='web-insufficient'};
 return Response.json({choices:[{message:{content:JSON.stringify(answer)}}],usage:{prompt_tokens:42,completion_tokens:18}});
};
const groq=load('lib/server/groq-assistant.ts');
const cms=load('lib/cms.ts'),i18n=load('lib/i18n.ts'),theme=load('lib/ife-theme.ts');
const appKnowledge=load('lib/server/application-knowledge.ts',{'@/lib/cms':cms,'@/lib/i18n':i18n,'@/lib/ife-theme':theme,'@/lib/hub/catalog':catalog,'@/lib/hub/ai-assistant':policy});
const search=load('lib/server/google-search.ts');
const assistant=load('lib/server/community-assistant.ts',{'@/lib/commerce-routes':load('lib/commerce-routes.ts'),'@/lib/hub/catalog':catalog,'@/lib/hub/ai-assistant':policy,'./groq-assistant':groq,'./application-knowledge':appKnowledge,'./google-search':search});
// MongoDB serializes RegExp.source to PCRE2, which rejects escaped JavaScript Unicode sequences.
assert(!assistant.tokenRegex('olojo').source.includes('\\u'));
assert(assistant.tokenRegex('olojo').test('Ọlọ́jọ́'));
assert(assistant.tokenRegex('olojo').test('O\u0323lo\u0301jo\u0301'));
(async()=>{
 process.env.GROQ_API_KEY='TEST_ONLY';delete process.env.GROQ_MODEL;delete process.env.SERPER_API_KEY;delete process.env.GOOGLE_SEARCH_DAILY_LIMIT;delete process.env.WEB_SEARCH_DAILY_LIMIT;delete process.env.TAVILY_API_KEY;delete process.env.BRAVE_SEARCH_API_KEY;
 const ask=(q,history=[])=>assistant.answerCommunityQuestion(db,q,history,'en');
 assert.deepEqual(rows.filter(r=>matches(r,assistant.publicSourceFilter)).map(r=>r.id),['1','6']);
 let result=await ask('Olojo Museum');assert.equal(result.mode,'ai');assert.deepEqual(result.sources.map(s=>s.id),['1']);assert(!('contact' in result.sources[0].details));
 result=await ask('Explain the handcraftedwork');assert.equal(result.mode,'ai');assert.equal(result.sources[0].id,'1');assert(calls.some(c=>c.question==='Explain the handcraftedwork'&&!c.sources));
 assert.deepEqual(cmsRows.filter(r=>matches(r,appKnowledge.applicationSourceFilter)).map(r=>r.id),['article']);
 assert(cmsRows.slice(1).every(r=>appKnowledge.applicationSource(r,'en')===null));
 result=await ask('Iyanma unique archive');assert.equal(result.mode,'application');assert.equal(result.sources[0].url,'/content/verified-iyami-article');assert(result.sources[0].description.includes('published text'));assert(!JSON.stringify(result).includes('CMS-SECRET'));
 result=await assistant.answerCommunityQuestion(db,'Àkọsílẹ̀ Iyanma',[],'yo');assert.equal(result.mode,'application');assert(result.sources[0].title.includes('Àkọsílẹ̀'));
 result=await ask('Who is the Ooni?');assert.equal(result.mode,'application');assert(result.sources.some(s=>s.url==='/palace'));
 result=await ask('Tell me more about it',[{question:'Olojo Museum',answer:'previous unverified answer'}]);assert.equal(result.mode,'ai');
 targetedFailure=true;result=await ask('Olojo Museum');assert.equal(result.mode,'ai');targetedFailure=false;
 result=await ask('unmatchedknowledge');assert.equal(result.mode,'general');assert.deepEqual(result.sources,[]);
 result=await ask('When is Olojo festival?');assert.equal(result.mode,'ai');assert(result.sources.some(s=>s.id==='6'&&s.details.date==='2027-09-01'));assert(result.answer.includes('Confirm current official details'));
 let start=calls.length;result=await ask('What is the latest palace announcement?');assert.equal(result.mode,'general');assert.deepEqual(result.sources,[]);
 assert(calls.slice(start).some(c=>c.official===true&&!c.sources&&c.question==='What is the latest palace announcement?'));assert(result.answer.includes('Groq'));
 // Also fall back when matching approved records do not actually answer the official question.
 providerMode='insufficient';start=calls.length;result=await ask('When is Olojo festival?');assert.equal(result.mode,'general');assert.deepEqual(result.sources,[]);assert(result.answer.includes('Groq could not confirm'));
 assert(calls.slice(start).some(c=>c.official&&c.sources?.length));assert(calls.slice(start).some(c=>c.official&&!c.sources));
 providerMode='fabricated';result=await ask('When is Olojo festival?');assert.equal(result.mode,'general');assert(!result.answer.includes('12345'));
 providerMode='general-bad-citation';result=await ask('unmatchedknowledge');assert.equal(result.mode,'unverified');assert.deepEqual(result.sources,[]);
 providerMode='ok';allSearchFailure=true;result=await ask('Who is the Ooni?');assert.equal(result.mode,'application');assert(result.sources.some(s=>s.url==='/palace'));allSearchFailure=false;
 result=await assistant.answerCommunityQuestion(db,'Nigbawo ni Olojo?',[],'yo');assert.equal(result.mode,'ai');assert(calls.some(c=>c.language==='Yoruba'&&c.official));
 result=await ask('Secret member artefact');assert(!result.sources.some(s=>s.id==='2'));
 for(const mode of ['error','network','invalid']){
  providerMode=mode;result=await ask('Olojo Museum');assert.equal(result.mode,'search');
  result=await ask('unmatchedknowledge');assert.equal(result.mode,'unavailable');
  result=await ask('What is the latest palace announcement?');assert.equal(result.mode,'search');
 }
 providerMode='fabricated';result=await ask('Olojo Museum');assert.equal(result.mode,'general');
 providerMode='bad-citation';result=await ask('Olojo Museum');assert.equal(result.mode,'general');assert.equal(result.sources.length,0);
 delete process.env.GROQ_API_KEY;result=await ask('Olojo Museum');assert.equal(result.mode,'search');
 result=await ask('unmatchedknowledge');assert.equal(result.mode,'unavailable');
 result=await ask('Who is the Ooni?');assert.equal(result.mode,'search');
 process.env.GROQ_API_KEY='TEST_ONLY';providerMode='ok';
 // Web lookup follows internal and general knowledge, never before them.
 process.env.SERPER_API_KEY='SEARCH_TEST';
 let webStart=webCalls.length;
 result=await ask('Iyanma unique archive');assert.equal(result.mode,'application');assert.equal(webCalls.length,webStart);
 result=await ask('unmatchedknowledge');assert.equal(result.mode,'general');assert.equal(webCalls.length,webStart);
 result=await ask('What is the latest palace announcement?');assert.equal(result.mode,'web');assert.equal(result.sources.length,1);assert.equal(result.sources[0].url,'https://example.org/ife-search');assert(webCalls.length===webStart+1);
 providerMode='insufficient';result=await ask('unmatchedknowledge');assert.equal(result.mode,'web');
 providerMode='web-insufficient';result=await ask('unmatchedknowledge');assert.equal(result.mode,'web_search');assert.equal(result.sources.length,1);
 providerMode='error';result=await ask('unmatchedknowledge');assert.equal(result.mode,'web_search');
 providerMode='ok';webMode='error';result=await ask('What is the latest palace announcement?');assert.equal(result.mode,'general');webMode='empty';result=await ask('What is the latest palace announcement?');assert.equal(result.mode,'general');webMode='ok';
 webStart=webCalls.length;providerMode='insufficient';result=await ask('my payment reference 123456789');assert.equal(webCalls.length,webStart);assert.equal(search.externalSearchQuery('contact person@example.org'),null);
 assert.equal(search.externalSearchQuery('my ticket code xyz'),null);
 assert.equal(search.parseGoogleResults({organic:[{title:'test',snippet:'test',link:'https://pall-rouge.vercel.app/content/private'}]}).length,0);
 quota=100;result=await ask('unmatchedknowledge');assert.equal(webCalls.length,webStart);assert.equal(result.mode,'general');
 assert(webMetrics.some(m=>m.ok===false&&m.reason==='rate_limited'));assert(webMetrics.every(m=>!('question' in m)&&!('answer' in m)&&m.expiresAt instanceof Date));
 delete process.env.SERPER_API_KEY;providerMode='ok';

 assert.equal((await groq.callGroq(db,'diagnostic','test',{diagnostic:true},v=>v.connected===true)).ok,true);
 await groq.recordAssistantMode(db,'general');
 assert(metrics.some(m=>m.reason==='rate_limited'));assert(metrics.some(m=>m.reason==='not_configured'));assert(metrics.some(m=>m.promptTokens===42&&m.completionTokens===18));assert(metrics.every(m=>m.expiresAt instanceof Date&&!('question' in m)&&!('answer' in m)));
 assert.equal(requests[0].mode,'general');assert(!JSON.stringify(metrics).includes('secret provider detail'));assert(!JSON.stringify(metrics).includes('TEST_ONLY'));
 console.log('PASS: Yoruba normalization, typo/semantic search, follow-up context, public-only retrieval, CMS/public pages and Google-last-resort fallback modes, Groq error fallbacks, citations, usage privacy and diagnostics.');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{global.fetch=originalFetch;delete process.env.GROQ_API_KEY;delete process.env.SERPER_API_KEY;});
