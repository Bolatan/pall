import {createHash,randomUUID} from 'node:crypto';
import {cmsDatabase,insertDiscoveredEvent,refreshDiscoveredEventReview} from './cms';
import {webSearchConfigured,searchWeb,webSearchProviders} from './google-search';
import {assessEvent,canonicalEventSource,mayEnrichEvent,sameDiscoveredEvent,type EventSource} from '@/lib/event-discovery';
import {fetchEventPage} from './event-source-page';
import {eventReferences,eventReferenceMatches} from '@/lib/event-references';
const key='event-discovery-status-v1';
const MAX_PAGE_CHECKS=12,PAGE_CONCURRENCY=4;
type SourceReport={title:string;url:string;outcome:'added'|'needs_verification'|'updated'|'duplicate'|'rejected';reason:string;page:string;evidence:string};
const todayLagos=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export async function eventDiscoveryStatus(){
 const db=await cmsDatabase(),row=await db.collection('site_cms_control').findOne({key});
 return {configured:webSearchConfigured(),providers:webSearchProviders(),lastScan:row?.lastScan||null};
}
export async function runEventDiscovery(){
 const db=await cmsDatabase(),control=db.collection('site_cms_control'),leases=db.collection('hub_worker_leases'),name='event-discovery',token=randomUUID(),now=new Date();
 const lease=await leases.findOneAndUpdate({name,$or:[{until:{$lt:now}},{until:{$exists:false}}]},{$set:{token,until:new Date(+now+120000)}},{returnDocument:'after'});
 if(!lease)try{await leases.insertOne({name,token,until:new Date(+now+120000)});}catch(e:any){if(e.code===11000)return {state:'already_running'};throw e;}
 const result={state:'completed',startedAt:now.toISOString(),finishedAt:'',sourcesFound:0,eligible:0,added:0,needsVerification:0,updated:0,duplicates:0,skipped:0,failedQueries:0,pageChecks:0,enrichedPages:0,failedPageChecks:0,sources:[] as SourceReport[],reason:''};
 try{
  if(!webSearchConfigured()){result.state='not_configured';result.reason='Configure TAVILY_API_KEY, BRAVE_SEARCH_API_KEY or SERPER_API_KEY.';}
  else{
   const today=todayLagos(),year=Number(today.slice(0,4)),next=year+1;
   const queries=[
    `Ile-Ife Osun upcoming festivals conferences events ${year} or ${next}`,
    `Ile-Ife upcoming events festival tickets Eventbrite ${year} or ${next}`,
    `site:oauife.edu.ng Obafemi Awolowo University Ile-Ife conference workshop symposium competition ${year} or ${next}`,
    `Ile-Ife Osun local news upcoming event announcement concert lecture summit ${year} or ${next}`,
    `Ile-Ife cultural festival palace traditional organisations announced dates Olojo Obatala Ifa ${year} or ${next}`,
    `Ile-Ife Osun tourism cultural events programme site:osunstate.gov.ng OR site:ntda.gov.ng ${year} or ${next}`
   ];
   const searches=await Promise.all(queries.map(q=>searchWeb(db,q))),seen=new Set<string>(),sources:EventSource[]=[];
   for(const search of searches){
    if(!search.ok){result.failedQueries++;result.reason=search.reason;continue;}
    for(const source of search.sources){
     const key=canonicalEventSource(source.url)||source.url||'';if(seen.has(key))continue;seen.add(key);sources.push(source);
    }
   }
   result.sourcesFound=sources.length;
   // Fetch the most promising incomplete records first. Limits bound direct page
   // retrieval without spending additional search/extraction credits or extending cron.
   const pageResults=new Map<number,Awaited<ReturnType<typeof fetchEventPage>>>();
   const toCheck=sources.map((source,index)=>({source,index,assessment:assessEvent(source,today)}))
    .filter(x=>mayEnrichEvent(x.source)&&!['invalid_source','cancelled_or_online','outside_horizon'].includes(x.assessment.reason))
    .sort((a,b)=>Number(b.assessment.outcome==='needs_verification')-Number(a.assessment.outcome==='needs_verification')).slice(0,MAX_PAGE_CHECKS);
   for(let i=0;i<toCheck.length;i+=PAGE_CONCURRENCY)await Promise.all(toCheck.slice(i,i+PAGE_CONCURRENCY).map(async({source,index})=>{
    const page=await fetchEventPage(source);pageResults.set(index,page);result.pageChecks++;
    if(page.state==='enriched')result.enrichedPages++;else result.failedPageChecks++;
   }));
   const [cms,hub]=await Promise.all([db.collection('site_cms_items').find({section:'eventItems'},{projection:{id:1,data:1}}).toArray(),db.collection('hub_records').find({kind:{$in:['community-event','festival-event','townhall']}},{projection:{id:1,title:1,fields:1}}).toArray()]);
   const rows:any[]=[...cms,...hub];
   for(let index=0;index<sources.length;index++){
    const original=sources[index];
    const page=pageResults.get(index),source=page?.source||original,assessment=assessEvent(source,today);
    const report:SourceReport={title:source.title.slice(0,240),url:canonicalEventSource(source.url),outcome:'rejected',reason:assessment.reason,page:page?.state||'not_checked',evidence:(assessment.data?.sourceEvidence||(source.pageEvidence?source.pageEvidence+' · ':'')+source.description).slice(0,650)};
    result.sources.push(report);
    const data=assessment.data;
    if(!data){result.skipped++;continue;}
    if(assessment.outcome==='eligible')result.eligible++;
    const recurring=eventReferences.find(ref=>ref.reviewOnly&&eventReferenceMatches(ref,{data}));
    const matched=rows.find(row=>sameDiscoveredEvent(data,row)||recurring&&eventReferenceMatches(recurring,row));
    if(matched||eventReferences.some(ref=>eventReferenceMatches(ref,{data}))){
     if(matched?.data&&assessment.outcome==='eligible'&&await refreshDiscoveredEventReview(db,matched.id,data)){
      result.updated++;matched.data={...matched.data,date:data.date,sourceUrl:data.sourceUrl,discoveryNeedsVerification:false};report.outcome='updated';
     }else{result.duplicates++;report.outcome='duplicate';report.reason='duplicate';}
     continue;
    }
    const id='ife-discovery-'+createHash('sha256').update(data.sourceUrl).digest('hex').slice(0,24);
    if(await insertDiscoveredEvent(db,{...data,id})){
     if(assessment.outcome==='needs_verification'){result.needsVerification++;report.outcome='needs_verification';}else{result.added++;report.outcome='added';}
     rows.push({data,id:'eventItems:'+id});
    }else{result.duplicates++;report.outcome='duplicate';report.reason='duplicate';}
   }
   if(result.failedQueries)result.state=result.failedQueries===queries.length?'failed':'partial';
  }
 }catch(e){console.error('Event discovery scan failed',e instanceof Error?e.name:'unknown error');result.state='failed';result.reason='Database or search operation failed; try again.';}
 finally{
  result.finishedAt=new Date().toISOString();
  try{await control.updateOne({key},{$set:{lastScan:result}},{upsert:true});}finally{await leases.updateOne({name,token},{$set:{until:new Date(0)}});}
 }
 return result;
}
