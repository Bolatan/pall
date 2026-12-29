import {createHash,randomUUID} from 'node:crypto';
import {cmsDatabase,insertDiscoveredEvent,refreshDiscoveredEventReview} from './cms';
import {webSearchConfigured,searchWeb,webSearchProviders} from './google-search';
import {discoverEvent,sameDiscoveredEvent} from '@/lib/event-discovery';
import {eventReferences,eventReferenceMatches} from '@/lib/event-references';
const key='event-discovery-status-v1';
const todayLagos=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export async function eventDiscoveryStatus(){
 const db=await cmsDatabase(),row=await db.collection('site_cms_control').findOne({key});
 return {configured:webSearchConfigured(),providers:webSearchProviders(),lastScan:row?.lastScan||null};
}
export async function runEventDiscovery(){
 const db=await cmsDatabase(),control=db.collection('site_cms_control'),leases=db.collection('hub_worker_leases'),name='event-discovery',token=randomUUID(),now=new Date();
 const lease=await leases.findOneAndUpdate({name,$or:[{until:{$lt:now}},{until:{$exists:false}}]},{$set:{token,until:new Date(+now+120000)}},{returnDocument:'after'});
 if(!lease)try{await leases.insertOne({name,token,until:new Date(+now+120000)});}catch(e:any){if(e.code===11000)return {state:'already_running'};throw e;}
 const result={state:'completed',startedAt:now.toISOString(),finishedAt:'',sourcesFound:0,eligible:0,added:0,updated:0,duplicates:0,skipped:0,failedQueries:0,reason:''};
 try{
  if(!webSearchConfigured()){result.state='not_configured';result.reason='Configure TAVILY_API_KEY, BRAVE_SEARCH_API_KEY or SERPER_API_KEY.';}
  else{
   const today=todayLagos(),year=Number(today.slice(0,4)),next=year+1;
   const queries=[`Ile-Ife Osun upcoming festivals conferences events ${year} or ${next}`,`Ile-Ife Obafemi Awolowo University upcoming conference workshop competition ${year} or ${next}`,`Ile-Ife upcoming events festival tickets Eventbrite ${year} or ${next}`];
   const searches=await Promise.all(queries.map(q=>searchWeb(db,q))),seen=new Set<string>();
   const [cms,hub]=await Promise.all([db.collection('site_cms_items').find({section:'eventItems'},{projection:{id:1,data:1}}).toArray(),db.collection('hub_records').find({kind:{$in:['community-event','festival-event','townhall']}},{projection:{id:1,title:1,fields:1}}).toArray()]);
   const rows:any[]=[...cms,...hub];
   for(const search of searches){
    if(!search.ok){result.failedQueries++;result.reason=search.reason;continue;}
    for(const source of search.sources){
     if(seen.has(source.url||''))continue;seen.add(source.url||'');result.sourcesFound++;
     const data=discoverEvent(source,today);if(!data){result.skipped++;continue;}result.eligible++;
     const recurring=eventReferences.find(ref=>ref.reviewOnly&&eventReferenceMatches(ref,{data}));
     const matched=rows.find(row=>sameDiscoveredEvent(data,row)||recurring&&eventReferenceMatches(recurring,row));
     if(matched||eventReferences.some(ref=>eventReferenceMatches(ref,{data}))){
      if(matched?.data&&recurring&&await refreshDiscoveredEventReview(db,matched.id,data)){result.updated++;matched.data={...matched.data,date:data.date,sourceUrl:data.sourceUrl};}else result.duplicates++;
      continue;
     }
     const id='ife-discovery-'+createHash('sha256').update(data.sourceUrl).digest('hex').slice(0,24);
     if(await insertDiscoveredEvent(db,{...data,id})){result.added++;rows.push({data});}else result.duplicates++;
    }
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
