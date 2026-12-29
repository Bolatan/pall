import type {Db} from 'mongodb';
import type {AiSource} from '@/lib/hub/ai-assistant';

// Free-first order: monthly Tavily allowance, monthly Brave credits, then Serper.
export type WebSearchProvider='tavily'|'brave'|'serper';
const providers:ReadonlyArray<{id:WebSearchProvider;env:string;label:string}>=[
 {id:'tavily',env:'TAVILY_API_KEY',label:'Tavily'},
 {id:'brave',env:'BRAVE_SEARCH_API_KEY',label:'Brave'},
 {id:'serper',env:'SERPER_API_KEY',label:'Serper'}
];
const configuredProviders=()=>providers.flatMap(p=>{
 const apiKey=process.env[p.env]?.trim();
 return apiKey?[{...p,apiKey}]:[];
});
export const webSearchProviders=()=>configuredProviders().map(p=>p.label);
export const webSearchConfigured=()=>configuredProviders().length>0;
export function webSearchDailyLimit(){
 const requested=Number(process.env.WEB_SEARCH_DAILY_LIMIT?.trim()||process.env.GOOGLE_SEARCH_DAILY_LIMIT?.trim()||25);
 return Number.isFinite(requested)?Math.max(1,Math.min(1000,Math.floor(requested))):25;
}
// Compatibility for existing integrations; these now describe all providers.
export const googleSearchConfigured=webSearchConfigured;
export const googleSearchDailyLimit=webSearchDailyLimit;
// Only user search terms are sent to the external search provider, never retrieved
// application items, AI answers, session/account details or private data.
// Refuse external search for likely personal/transactional identifiers.
export function externalSearchQuery(question:string):string|null{
 const q=question.trim().replace(/\s+/g,' ').slice(0,500);
 if(!q||/https?:\/\//i.test(q)||/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(q)||/(?:\+?\d[\s().-]*){7,}/.test(q)||/\b(?:password|passcode|otp|api.?key|secret|access.?token|bank account|card number|payment reference|transaction reference|ticket code|receipt number|booking reference)\b/i.test(q)||/\bmy\s+(?:account|membership|payment|transaction|receipt|booking|ticket|order|application|phone|address|email|profile)\b/i.test(q)||/\b[A-Za-z0-9_-]{32,}\b/.test(q))return null;
 return q;
}
const clean=(v:unknown,max:number)=>typeof v==='string'?v.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,max):'';
function knownAppHosts(){
 const hosts=new Set(['pall-rouge.vercel.app']);
 for(const raw of [process.env.APP_BASE_URL,process.env.NEXT_PUBLIC_SITE_URL])try{if(raw)hosts.add(new URL(raw).hostname.toLowerCase());}catch{}
 return hosts;
}
function parseResults(items:unknown[],provider:WebSearchProvider):AiSource[]{
 const appHosts=knownAppHosts(),seen=new Set<string>(),sources:AiSource[]=[];
 for(const item of items.slice(0,20)){
  if(!item||typeof item!=='object')continue;
  const row=item as Record<string,unknown>;
  const link=provider==='serper'?row.link:row.url;
  if(typeof link!=='string'||link.length>2000)continue;
  const title=clean(row.title,240),description=clean(provider==='serper'?row.snippet:provider==='tavily'?row.content:row.description,1000);
  const date=provider==='serper'?row.date:provider==='tavily'?row.published_date:row.page_age;
  if(!title||!description)continue;
  let url:URL;try{url=new URL(link);}catch{continue;}
  const host=url.hostname.toLowerCase();
  if(url.protocol!=='https:'||url.username||url.password||!host.includes('.')||/[\[\]:]/.test(host)||/^\d+\.\d+\.\d+\.\d+$/.test(host)||/\.(?:local|internal|localhost)$/.test(host)||appHosts.has(host)||host.endsWith('.pall-rouge.vercel.app'))continue;
  // Never use search-indexed copies of the platform to bypass CMS visibility.
  url.hash='';if(seen.has(url.href))continue;seen.add(url.href);
  sources.push({id:'web:'+(sources.length+1),kind:'web',origin:'web',title,description,url:url.href,details:{publisher:host,provider:providers.find(p=>p.id===provider)!.label,...(typeof date==='string'&&date.trim()?{date:clean(date,80)}:{})}});
  if(sources.length===5)break;
 }
 return sources;
}
function resultItems(provider:WebSearchProvider,value:unknown):unknown[]|null{
 if(!value||typeof value!=='object')return null;
 const row=value as Record<string,any>;
 if(provider==='brave'&&row.type==='search'&&row.web===undefined)return [];
 const items=provider==='serper'?row.organic:provider==='tavily'?row.results:row.web?.results;
 return Array.isArray(items)?items:null;
}
export function parseGoogleResults(value:unknown):AiSource[]{
 return parseResults(resultItems('serper',value)||[],'serper');
}
type SearchResult={ok:true;sources:AiSource[]}|{ok:false;reason:string};
async function attemptProvider(db:Db,provider:WebSearchProvider,key:string,q:string,timeout:number):Promise<SearchResult>{
 const startedAt=new Date();
 const signal=AbortSignal.timeout(timeout);
 const init={cache:'no-store' as const,redirect:'error' as const,signal};
 let result:SearchResult={ok:false,reason:'network'},status:number|undefined;
 try{
  let response:Response;
  if(provider==='tavily'){
   // Basic search only: one credit per request, no generated answers or raw-page extraction.
   response=await fetch('https://api.tavily.com/search',{...init,method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({query:q,search_depth:'basic',auto_parameters:false,max_results:8,topic:'general',country:'nigeria',include_answer:false,include_raw_content:false,include_images:false})});
  }else if(provider==='brave'){
   // ALL avoids an unsupported country code; Ile-Ife event queries already include Nigeria locality.
   const params=new URLSearchParams({q:q.split(/\s+/).slice(0,75).join(' '),country:'ALL',search_lang:'en',count:'8',result_filter:'web',safesearch:'moderate',text_decorations:'false'});
   response=await fetch('https://api.search.brave.com/res/v1/web/search?'+params.toString(),{...init,headers:{'X-Subscription-Token':key,Accept:'application/json'}});
  }else{
   response=await fetch('https://google.serper.dev/search',{...init,method:'POST',headers:{'X-API-KEY':key,'Content-Type':'application/json'},body:JSON.stringify({q,gl:'ng',hl:'en',num:8})});
  }
  status=response.status;
  if(!response.ok){result={ok:false,reason:status===401||status===403?'authentication':status===429?'rate_limited':[402,432,433].includes(status)?'quota_exhausted':'upstream'};return result;}
  try{
   const items=resultItems(provider,await response.json());
   result=items===null?{ok:false,reason:'invalid_response'}:{ok:true,sources:parseResults(items,provider)};
   return result;
  }catch{result={ok:false,reason:'invalid_response'};return result;}
 }catch(e){result={ok:false,reason:e instanceof Error&&['TimeoutError','AbortError'].includes(e.name)?'timeout':'network'};return result;}
 finally{
  // Metrics only: never store queries, source text, URLs, credentials or user identifiers.
  try{await db.collection('hub_ai_web_usage').insertOne({provider,startedAt,expiresAt:new Date(+startedAt+30*86400000),ok:result.ok,reason:result.ok?undefined:result.reason,status,durationMs:Date.now()-Number(startedAt),results:result.ok?result.sources.length:0});}catch{console.warn('AI web search metric could not be recorded');}
 }
}
export async function searchWeb(db:Db,question:string,timeout=4500):Promise<SearchResult>{
 const available=configuredProviders(),q=externalSearchQuery(question);
 if(!available.length)return {ok:false,reason:'not_configured'};
 if(!q)return {ok:false,reason:'private_query'};
 let last:SearchResult={ok:false,reason:'not_configured'},empty=false;
 for(const {id,apiKey} of available){
  // Every upstream attempt, including fallback and failed calls, consumes one
  // shared atomic quota unit across the assistant, discovery and instances.
  // Retain the legacy counter ID so deployment cannot reset today's usage.
  const day=Math.floor(Date.now()/86400000);
  try{
   const quota=await db.collection('hub_rate_limits').findOneAndUpdate({_id:('assistant-google:'+day) as any},{$inc:{count:1},$setOnInsert:{expiresAt:new Date((day+2)*86400000)}},{upsert:true,returnDocument:'after'});
   if(!quota||Number(quota.count)>webSearchDailyLimit())return {ok:false,reason:'daily_limit'};
  }catch{return {ok:false,reason:'quota_unavailable'};}
  last=await attemptProvider(db,id,apiKey,q,timeout);
  if(last.ok&&last.sources.length)return last;
  if(last.ok)empty=true;
 }
 return empty?{ok:true,sources:[]}:last;
}
export const searchGoogle=searchWeb;
