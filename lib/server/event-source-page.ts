// Bounded, read-only public HTML retrieval. No browser, credentials, scripts or paid extraction APIs.
import {lookup} from 'node:dns/promises';
import {request} from 'node:https';
import {isIP} from 'node:net';
import {checkServerIdentity} from 'node:tls';
import {canonicalEventSource,normalizeEventTitle,type EventSource} from '@/lib/event-discovery';

const MAX_BYTES=256*1024,MAX_REDIRECTS=2,MAX_TIME=3000;
export function publicIPv4(address:string){
 if(isIP(address)!==4)return false;
 const [a,b,c]=address.split('.').map(Number);
 return !(a===0||a===10||a===127||a===169&&b===254||a===172&&b>=16&&b<=31||a===192&&(b===168||b===0||b===88&&c===99)||a===100&&b>=64&&b<=127||a===198&&(b===18||b===19||b===51&&c===100)||a===203&&b===0&&c===113||a>=224);
}
export function safeEventPageUrl(raw:unknown):URL|null{
 const canonical=canonicalEventSource(raw);if(!canonical||canonical.length>2000)return null;
 try{
  const url=new URL(canonical),host=url.hostname.toLowerCase().replace(/\.$/,'');
  if(!/^[a-z0-9.-]+$/.test(host)||isIP(host)||host==='localhost'||/\.(?:local|internal|localhost|test|invalid|example|onion|home|lan)$/.test(host))return null;
  const appHosts=['pall-rouge.vercel.app',...([process.env.APP_BASE_URL,process.env.NEXT_PUBLIC_SITE_URL].flatMap(s=>{try{return s?[new URL(s).hostname.toLowerCase().replace(/\.$/,'')]:[];}catch{return [];}}))];
  if(appHosts.some(h=>host===h||host.endsWith('.'+h)))return null;
  return url;
 }catch{return null;}
}
async function boundedLookup(host:string,deadline:number){
 const remaining=deadline-Date.now();if(remaining<=0)throw Error('timeout');
 let timer:ReturnType<typeof setTimeout>|undefined;
 try{
  const addresses=await Promise.race([lookup(host,{family:4,all:true}),new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),remaining);})]);
  // Refuse mixed public/private DNS answers. Pin a vetted IP for the actual TLS connection,
  // so an attacker cannot change DNS between validation and request.
  if(!addresses.length||addresses.some(x=>!publicIPv4(x.address)))throw Error('unsafe_dns');
  return addresses[0].address;
 }finally{if(timer)clearTimeout(timer);}
}
type PageResponse={html:string;redirect?:string};
async function readPage(url:URL,deadline:number):Promise<PageResponse>{
 const ip=await boundedLookup(url.hostname,deadline),remaining=deadline-Date.now();
 if(remaining<=0)throw Error('timeout');
 return new Promise((resolve,reject)=>{
  let settled=false,timer:ReturnType<typeof setTimeout>;
  const finish=(error?:Error,value?:PageResponse)=>{if(settled)return;settled=true;clearTimeout(timer);if(error)reject(error);else resolve(value!);};
  // HTTPS connection directly to the checked IP; SNI, Host and certificate verification
  // still identify the original public hostname. No automatic redirects or proxies.
  const req=request({hostname:ip,port:443,method:'GET',path:url.pathname+url.search,servername:url.hostname,rejectUnauthorized:true,checkServerIdentity:(_host,cert)=>checkServerIdentity(url.hostname,cert),agent:false,headers:{Host:url.host,Accept:'text/html,application/xhtml+xml','Accept-Encoding':'identity','User-Agent':'PallEventDiscovery/1.0'}},res=>{
   const status=res.statusCode||0;
   if([301,302,303,307,308].includes(status)&&typeof res.headers.location==='string'){finish(undefined,{html:'',redirect:res.headers.location});res.destroy();return;}
   if(status<200||status>=300||!/^text\/html\b|^application\/xhtml\+xml\b/i.test(String(res.headers['content-type']||''))||res.headers['content-encoding']&&res.headers['content-encoding']!=='identity'){finish(Error('unavailable'));res.destroy();return;}
   const chunks:Buffer[]=[];let bytes=0;
   res.on('data',(raw:Buffer)=>{const chunk=Buffer.from(raw),take=Math.min(chunk.length,MAX_BYTES-bytes);if(take>0){chunks.push(chunk.subarray(0,take));bytes+=take;}if(bytes>=MAX_BYTES){finish(undefined,{html:Buffer.concat(chunks).toString('utf8')});res.destroy();}});
   res.on('end',()=>finish(undefined,{html:Buffer.concat(chunks).toString('utf8')}));
   res.on('error',()=>finish(Error('unavailable')));
   res.on('aborted',()=>finish(Error('unavailable')));
  });
  timer=setTimeout(()=>{finish(Error('timeout'));req.destroy();},remaining);
  req.on('error',()=>finish(Error('unavailable')));req.end();
 });
}
const decode=(s:string)=>s.replace(/&(?:nbsp|amp|quot|apos|lt|gt|ndash|mdash|#\d{1,7}|#x[0-9a-f]{1,6});/gi,m=>{
 const n=m.match(/^&#(x?)([0-9a-f]+);$/i);if(n){const v=parseInt(n[2],n[1]?16:10);return v>0&&v<=0x10ffff?String.fromCodePoint(v):' ';}
 return ({'&nbsp;':' ','&amp;':'&','&quot;':'"','&apos;':"'",'&lt;':'<','&gt;':'>','&ndash;':'–','&mdash;':'—'} as Record<string,string>)[m.toLowerCase()]||' ';
});
const clean=(value:unknown,max=2000)=>typeof value==='string'?decode(value.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ')).replace(/\s+/g,' ').trim().slice(0,max):'';
const datePart=(v:unknown)=>typeof v==='string'&&/^20\d{2}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?)?$/.test(v)?v.slice(0,10):'';
function addressText(v:any):string{
 if(typeof v==='string')return clean(v,300);
 if(!v||typeof v!=='object')return '';
 if(Array.isArray(v))return v.map(addressText).filter(Boolean).join(', ').slice(0,300);
 return [v.name,typeof v.address==='string'?v.address:undefined,v.address?.streetAddress,v.address?.addressLocality,v.address?.addressRegion,v.address?.addressCountry].map(x=>clean(x,150)).filter(Boolean).join(', ').slice(0,300);
}
function structuredEvents(html:string){
 const candidates:any[]=[];
 const walk=(v:any,depth=0)=>{if(depth>10||candidates.length>=20||!v||typeof v!=='object')return;if(Array.isArray(v)){for(const x of v.slice(0,50))walk(x,depth+1);return;}
  const types=Array.isArray(v['@type'])?v['@type']:[v['@type']];
  if(types.some((t:unknown)=>typeof t==='string'&&/(?:^|\/)(?:[A-Za-z]+)?Event$/i.test(t))&&typeof v.name==='string')candidates.push(v);
  for(const k of ['@graph','mainEntity','itemListElement','item','event','subEvent'])if(v[k])walk(v[k],depth+1);
 };
 for(const match of Array.from(html.matchAll(/<script\b[^>]*\btype\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi))){try{walk(JSON.parse(match[1]));}catch{}}
 return candidates;
}
// Prefer structured Event markup that matches the indexed title. Never use datePublished,
// unrelated calendar entries, inferred years or model-generated content.
export function enrichEventSource(source:EventSource,html:string):EventSource{
 const events=structuredEvents(html),key=normalizeEventTitle(source.title);
 const matching=events.filter(v=>{const name=normalizeEventTitle(v.name);return name.length>=10&&(key.includes(name)||name.includes(key));});
 const event=matching.length===1?matching[0]:undefined;
 if(event){
  const title=clean(event.name,240),location=addressText(event.location),start=datePart(event.startDate),end=datePart(event.endDate),organizer=clean(typeof event.organizer==='string'?event.organizer:event.organizer?.name,240);
  const cancelled=/EventCancelled|EventPostponed/i.test(String(event.eventStatus||''))||/OnlineEventAttendanceMode/i.test(String(event.eventAttendanceMode||''))||String(event.location?.['@type']||'')==='VirtualLocation';
  if(title)return {...source,title,description:source.description,pageEvidence:[clean(event.description,2500),location,organizer,start?'Event date '+start+(end&&end!==start?' to '+end:''):''].filter(Boolean).join(' · '),structuredDate:start?{start,end}:undefined,structuredLocation:location,structuredOrganizer:organizer,structuredCancelled:cancelled};
 }
 // Strip executable and navigation markup. Extract a bounded region of the actual
 // announcement rather than scanning dates from unrelated page headers and footers.
 const visible=html.replace(/<!--[\s\S]*?-->/g,' ').replace(/<(script|style|nav|footer|header|aside|noscript|form|svg)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ');
 const region=visible.match(/<(?:article|main)\b[^>]*>([\s\S]*?)<\/(?:article|main)\s*>/i)?.[1]||visible.match(/<body\b[^>]*>([\s\S]*)/i)?.[1]||visible;
 const txt=clean(region,12000),h1=clean(visible.match(/<h1\b[^>]*>([\s\S]*?)<\/h1\s*>/i)?.[1]||visible.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i)?.[1],240);
 const titleKey=normalizeEventTitle(h1);
 // Only use the heading when it is plausibly the same article; avoid swapping
 // a search result with an arbitrary landing page after a redirect.
 const linked=!!titleKey&&(key.includes(titleKey)||titleKey.includes(key));
 return {...source,pageEvidence:linked?txt.slice(0,5500):undefined};
}
export async function fetchEventPage(source:EventSource):Promise<{source:EventSource;state:'enriched'|'unavailable'|'blocked'}>{
 let url=safeEventPageUrl(source.url);if(!url)return {source,state:'blocked'};
 const deadline=Date.now()+MAX_TIME;
 try{
  for(let hop=0;hop<=MAX_REDIRECTS;hop++){
   const page=await readPage(url,deadline);
   if(!page.redirect)return {source:enrichEventSource(source,page.html),state:'enriched'};
   url=safeEventPageUrl(new URL(page.redirect,url).href);if(!url)return {source,state:'blocked'};
  }
 }catch(e){if(e instanceof Error&&e.message==='unsafe_dns')return {source,state:'blocked'};}
 return {source,state:'unavailable'};
}
