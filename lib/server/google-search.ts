import type {Db} from 'mongodb';
import {type AiSource} from '@/lib/hub/ai-assistant';

export const googleSearchConfigured=()=>Boolean(process.env.SERPER_API_KEY?.trim());
export function googleSearchDailyLimit(){
 const requested=Number(process.env.GOOGLE_SEARCH_DAILY_LIMIT||100);
 return Number.isFinite(requested)?Math.max(1,Math.min(1000,Math.floor(requested))):100;
}
// Only user search terms are sent to Google-results provider, never retrieved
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
export function parseGoogleResults(value:unknown):AiSource[]{
 if(!value||typeof value!=='object'||!Array.isArray((value as any).organic))return [];
 const appHosts=knownAppHosts(),seen=new Set<string>(),sources:AiSource[]=[];
 for(const item of (value as any).organic.slice(0,20)){
  if(!item||typeof item!=='object'||typeof item.link!=='string'||item.link.length>2000)continue;
  const title=clean(item.title,240),description=clean(item.snippet,1000);
  if(!title||!description)continue;
  let url:URL;try{url=new URL(item.link);}catch{continue;}
  const host=url.hostname.toLowerCase();
  if(url.protocol!=='https:'||url.username||url.password||!host.includes('.')||/[\[\]:]/.test(host)||/^\d+\.\d+\.\d+\.\d+$/.test(host)||/\.(?:local|internal|localhost)$/.test(host)||appHosts.has(host)||host.endsWith('.pall-rouge.vercel.app'))continue;
  // Never use Google-indexed copies of the platform to bypass CMS visibility.
  url.hash='';if(seen.has(url.href))continue;seen.add(url.href);
  sources.push({id:'web:'+(sources.length+1),kind:'web',origin:'web',title,description,url:url.href,details:{publisher:host,...(typeof item.date==='string'&&item.date.trim()?{date:clean(item.date,80)}:{})}});
  if(sources.length===5)break;
 }
 return sources;
}
type SearchResult={ok:true;sources:AiSource[]}|{ok:false;reason:string};
export async function searchGoogle(db:Db,question:string,timeout=4500):Promise<SearchResult>{
 const key=process.env.SERPER_API_KEY?.trim(),q=externalSearchQuery(question);
 if(!key)return {ok:false,reason:'not_configured'};
 if(!q)return {ok:false,reason:'private_query'};
 const startedAt=new Date();
 // Reserve one quota unit atomically across all serverless instances.
 const day=Math.floor(startedAt.getTime()/86400000);
 try{
  const quota=await db.collection('hub_rate_limits').findOneAndUpdate({_id:('assistant-google:'+day) as any},{$inc:{count:1},$setOnInsert:{expiresAt:new Date((day+2)*86400000)}},{upsert:true,returnDocument:'after'});
  if(!quota||Number(quota.count)>googleSearchDailyLimit())return {ok:false,reason:'daily_limit'};
 }catch{return {ok:false,reason:'quota_unavailable'};}
 let result:SearchResult={ok:false,reason:'network'},status:number|undefined;
 try{
  const response=await fetch('https://google.serper.dev/search',{method:'POST',headers:{'X-API-KEY':key,'Content-Type':'application/json'},body:JSON.stringify({q,gl:'ng',hl:'en',num:8}),cache:'no-store',signal:AbortSignal.timeout(timeout)});
  status=response.status;
  if(!response.ok){result={ok:false,reason:status===401||status===403?'authentication':status===429?'rate_limited':'upstream'};return result;}
  try{const value=await response.json();if(!value||typeof value!=='object'||!Array.isArray(value.organic)){result={ok:false,reason:'invalid_response'};return result;}result={ok:true,sources:parseGoogleResults(value)};return result;}catch{result={ok:false,reason:'invalid_response'};return result;}
 }catch(e){result={ok:false,reason:e instanceof Error&&['TimeoutError','AbortError'].includes(e.name)?'timeout':'network'};return result;}
 finally{
  // Metrics only: no query, source text, URL, user identifier or secret.
  try{await db.collection('hub_ai_web_usage').insertOne({startedAt,expiresAt:new Date(+startedAt+30*86400000),ok:result.ok,reason:result.ok?undefined:result.reason,status,durationMs:Date.now()-Number(startedAt),results:result.ok?result.sources.length:0});}catch{console.warn('AI web search metric could not be recorded');}
 }
}
