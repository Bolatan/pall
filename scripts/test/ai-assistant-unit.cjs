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
const policy=load('lib/hub/ai-assistant.ts'),catalog=load('lib/hub/catalog.ts');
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
let calls=[],metrics=[],requests=[],providerMode='ok',targetedFailure=false,allSearchFailure=false;
const matches=(row,filter)=>{
 return Object.entries(filter).every(([key,value])=>{
  if(key==='$and')return value.every(f=>matches(row,f));
  if(key==='$or')return value.some(f=>matches(row,f));
  const item=key.split('.').reduce((o,k)=>o?.[k],row);
  if(value&&typeof value==='object'&&'$in' in value)return value.$in.some(v=>v instanceof RegExp?typeof item==='string'&&v.test(item):v===item);
  if(value&&typeof value==='object'&&'$nin' in value)return !value.$nin.includes(item);
  return item===value;
 });
};
const db={collection(name){
 if(name==='hub_records')return {find(filter){let list=rows.filter(r=>matches(r,filter));return {sort(){return this;},limit(n){list=list.slice(0,n);return this;},toArray:async()=>{if(allSearchFailure||targetedFailure&&filter.$and)throw new Error('MongoDB rejected targeted regex');return list;}};}};
 if(name==='hub_ai_usage')return {insertOne:async v=>metrics.push(v)};
 if(name==='hub_ai_requests')return {insertOne:async v=>requests.push(v)};
 throw new Error(name);
}};
const originalFetch=global.fetch;
global.fetch=async(url,init)=>{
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
 if(body.messages[0].content.includes('Expand a community'))answer={terms:context.question.includes('crafts')?['bronze','sculptures']:[]};
 else if(context.diagnostic)answer={connected:true};
 else if(context.sources)answer=providerMode==='insufficient'?{answer:'Records do not establish the requested detail.',citations:[],insufficient:true}:{answer:providerMode==='fabricated'?'The source says 12345.':'The records describe ancient sculptures.',citations:providerMode==='bad-citation'?['not-approved']:[context.sources[0].id],insufficient:false};
 else answer={answer:providerMode==='insufficient'?'Groq could not confirm the exact detail, but offers general background.':'General historical knowledge from Groq.',citations:providerMode==='general-bad-citation'?['fabricated']:[],insufficient:providerMode==='insufficient'};
 return Response.json({choices:[{message:{content:JSON.stringify(answer)}}],usage:{prompt_tokens:42,completion_tokens:18}});
};
const groq=load('lib/server/groq-assistant.ts');
const assistant=load('lib/server/community-assistant.ts',{'@/lib/hub/catalog':catalog,'@/lib/hub/ai-assistant':policy,'./groq-assistant':groq});
// MongoDB serializes RegExp.source to PCRE2, which rejects escaped JavaScript Unicode sequences.
assert(!assistant.tokenRegex('olojo').source.includes('\\u'));
assert(assistant.tokenRegex('olojo').test('Ọlọ́jọ́'));
assert(assistant.tokenRegex('olojo').test('O\u0323lo\u0301jo\u0301'));
(async()=>{
 process.env.GROQ_API_KEY='TEST_ONLY';delete process.env.GROQ_MODEL;
 const ask=(q,history=[])=>assistant.answerCommunityQuestion(db,q,history,'en');
 assert.deepEqual(rows.filter(r=>matches(r,assistant.publicSourceFilter)).map(r=>r.id),['1','6']);
 let result=await ask('Olojo Museum');assert.equal(result.mode,'ai');assert.deepEqual(result.sources.map(s=>s.id),['1']);assert(!('contact' in result.sources[0].details));
 result=await ask('Explain the crafts');assert.equal(result.mode,'ai');assert.equal(result.sources[0].id,'1');assert(calls.some(c=>c.question==='Explain the crafts'&&!c.sources));
 result=await ask('Tell me more about it',[{question:'Olojo Museum',answer:'previous unverified answer'}]);assert.equal(result.mode,'ai');
 targetedFailure=true;result=await ask('Olojo Museum');assert.equal(result.mode,'ai');targetedFailure=false;
 result=await ask('What is Yoruba language?');assert.equal(result.mode,'general');assert.deepEqual(result.sources,[]);
 result=await ask('When is Olojo festival?');assert.equal(result.mode,'ai');assert(result.sources.some(s=>s.id==='6'&&s.details.date==='2027-09-01'));assert(result.answer.includes('confirm current details'));
 let start=calls.length;result=await ask('What is the latest palace announcement?');assert.equal(result.mode,'general');assert.deepEqual(result.sources,[]);
 assert(calls.slice(start).some(c=>c.official===true&&!c.sources&&c.question==='What is the latest palace announcement?'));assert(result.answer.includes('Groq'));
 // Also fall back when matching approved records do not actually answer the official question.
 providerMode='insufficient';start=calls.length;result=await ask('When is Olojo festival?');assert.equal(result.mode,'general');assert.deepEqual(result.sources,[]);assert(result.answer.includes('Groq could not confirm'));
 assert(calls.slice(start).some(c=>c.official&&c.sources?.length));assert(calls.slice(start).some(c=>c.official&&!c.sources));
 providerMode='fabricated';result=await ask('When is Olojo festival?');assert.equal(result.mode,'general');assert(!result.answer.includes('12345'));
 providerMode='general-bad-citation';result=await ask('Who is the Ooni?');assert.equal(result.mode,'unverified');assert.deepEqual(result.sources,[]);
 providerMode='ok';allSearchFailure=true;result=await ask('Who is the Ooni?');assert.equal(result.mode,'general');assert.deepEqual(result.sources,[]);allSearchFailure=false;
 result=await assistant.answerCommunityQuestion(db,'Nigbawo ni Olojo?',[],'yo');assert.equal(result.mode,'ai');assert(calls.some(c=>c.language==='Yoruba'&&c.official));
 result=await ask('Secret member artefact');assert(!result.sources.some(s=>s.id==='2'));
 for(const mode of ['error','network','invalid']){
  providerMode=mode;result=await ask('Olojo Museum');assert.equal(result.mode,'search');
  result=await ask('unmatchedknowledge');assert.equal(result.mode,'unavailable');
  result=await ask('What is the latest palace announcement?');assert.equal(result.mode,'unavailable');
 }
 providerMode='fabricated';result=await ask('Olojo Museum');assert.equal(result.mode,'search');
 providerMode='bad-citation';result=await ask('Olojo Museum');assert.equal(result.mode,'general');assert.equal(result.sources.length,0);
 delete process.env.GROQ_API_KEY;result=await ask('Olojo Museum');assert.equal(result.mode,'search');
 result=await ask('unmatchedknowledge');assert.equal(result.mode,'unavailable');
 result=await ask('Who is the Ooni?');assert.equal(result.mode,'unavailable');
 process.env.GROQ_API_KEY='TEST_ONLY';providerMode='ok';
 assert.equal((await groq.callGroq(db,'diagnostic','test',{diagnostic:true},v=>v.connected===true)).ok,true);
 await groq.recordAssistantMode(db,'general');
 assert(metrics.some(m=>m.reason==='rate_limited'));assert(metrics.some(m=>m.reason==='not_configured'));assert(metrics.some(m=>m.promptTokens===42&&m.completionTokens===18));assert(metrics.every(m=>m.expiresAt instanceof Date&&!('question' in m)&&!('answer' in m)));
 assert.equal(requests[0].mode,'general');assert(!JSON.stringify(metrics).includes('secret provider detail'));assert(!JSON.stringify(metrics).includes('TEST_ONLY'));
 console.log('PASS: Yoruba normalization, typo/semantic search, follow-up context, public-only retrieval, grounded/general/official fallback modes, Groq error fallbacks, citations, usage privacy and diagnostics.');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{global.fetch=originalFetch;delete process.env.GROQ_API_KEY;});
