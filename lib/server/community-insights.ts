// Public publication statistics and drill-down share exactly the same filters.
// Count database records, not unique real-world subjects, ticket sales, or media attachments.
import {cmsDatabase,publishDue} from './cms';
import {HttpError} from './db';
import {contentTemplates,sectionLabels,sectionRoutes,itemTitle,cmsUrl} from '@/lib/cms';
import {kinds,modules,getKind} from '@/lib/hub/catalog';

export type InsightSource='hub'|'cms';
export type InsightModule={id:string;label:string;href:string;count:number};
export type PublicationInsights={total:number;hubTotal:number;cmsTotal:number;hubModules:InsightModule[];cmsSections:InsightModule[]};
export type InsightRecord={id:string;title:string;category:string;href:string;publishedAt?:string};
export type InsightDetail={source:InsightSource;module:InsightModule;records:InsightRecord[];page:number;pages:number;total:number};
type Count={_id:string;count:number};
type DB=Awaited<ReturnType<typeof cmsDatabase>>;
const LIMIT=20;
const hubModules=modules.filter(m=>kinds.some(k=>k.module===m.id&&!k.private));
const cmsSections=Object.keys(contentTemplates);
const own=(obj:object,key:string)=>Object.prototype.hasOwnProperty.call(obj,key);

// Explicit allow-list instead of a private-kind deny-list: new private
// modules and unknown legacy record types cannot inflate public statistics.
const publicFlags={sample:{$ne:true},deleted:{$ne:true},internal:{$ne:true},interview:{$ne:true}};
const publicScalar=(field:string)=>({$in:[{$ifNull:['$'+field,'']},['','public']]});
export function publicHubInsightFilter(moduleId?:string){
 const eligible=kinds.filter(k=>!k.private&&(!moduleId||k.module===moduleId));
 return {status:'approved',...publicFlags,'fields.internal':{$ne:true},'fields.interview':{$ne:true},
  $or:[{kind:{$in:eligible.filter(k=>!k.restricted).map(k=>k.id)}},{kind:{$in:eligible.filter(k=>k.restricted).map(k=>k.id)},'fields.visibility':'public'}],
  $expr:{$and:[{$eq:[{$type:'$fields'},'object']},publicScalar('fields.visibility')]}};
}
export function publicCmsInsightFilter(section?:string){
 return {status:'published',...publicFlags,section:{$in:section?(cmsSections.includes(section)?[section]:[]):cmsSections},
  'data.internal':{$ne:true},'data.interview':{$ne:true},
  $expr:{$and:[{$eq:[{$type:'$data'},'object']},publicScalar('data.access'),publicScalar('data.accessLevel'),{$or:[{$ne:['$section','heritageItems']},{$eq:['$data.access','public']}]}]}};
}

export function buildPublicationInsights(hub:Count[],cms:Count[]):PublicationInsights{
 const count=(n:unknown)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0?n:0;
 const hubCounts=new Map(hub.map(row=>[row._id,count(row.count)])),cmsCounts=new Map(cms.map(row=>[row._id,count(row.count)]));
 const hubBreakdown=hubModules.map(m=>({id:m.id,label:m.id==='festival'?'Events, Festivals & Ticketing':m.title,href:m.id==='festival'?'/hub/ticketing':'/hub/'+m.id,count:kinds.filter(k=>k.module===m.id&&!k.private).reduce((sum,k)=>sum+(hubCounts.get(k.id)||0),0)}));
 const cmsBreakdown=cmsSections.map(id=>({id,label:sectionLabels[id]||id,href:sectionRoutes[id]||'/content',count:cmsCounts.get(id)||0}));
 const hubTotal=hubBreakdown.reduce((n,m)=>n+m.count,0),cmsTotal=cmsBreakdown.reduce((n,m)=>n+m.count,0);
 return {total:hubTotal+cmsTotal,hubTotal,cmsTotal,hubModules:hubBreakdown,cmsSections:cmsBreakdown};
}
export async function publicationInsights(db:DB){
 const [listingCounts,cmsCounts]=await Promise.all([
  db.collection('hub_records').aggregate<Count>([{$match:publicHubInsightFilter()},{$group:{_id:'$kind',count:{$sum:1}}}]).toArray(),
  db.collection('site_cms_items').aggregate<Count>([{$match:publicCmsInsightFilter()},{$group:{_id:'$section',count:{$sum:1}}}]).toArray()
 ]);
 return {listingCounts,cmsCounts,publication:buildPublicationInsights(listingCounts,cmsCounts)};
}

export async function insightDetail(db:DB,params:URLSearchParams):Promise<InsightDetail>{
 const source=params.get('source'),id=params.get('module')||'';
 if(source!=='hub'&&source!=='cms')throw new HttpError(400,'Choose a valid content source.');
 const hub=source==='hub'?hubModules.find(m=>m.id===id):undefined;
 if(source==='hub'&&!hub||source==='cms'&&!own(contentTemplates,id))throw new HttpError(400,'Choose a valid public module.');
 const filter=source==='hub'?publicHubInsightFilter(id):publicCmsInsightFilter(id);
 const col=db.collection(source==='hub'?'hub_records':'site_cms_items');
 const total=await col.countDocuments(filter),pages=Math.max(1,Math.ceil(total/LIMIT));
 const raw=Number(params.get('page')),page=Math.min(pages,Math.max(1,Number.isSafeInteger(raw)?raw:1));
 // Only projected titles, types, dates and links leave the database. No private
 // fields, owners, evidence, media, drafts, or member-only content are returned.
 const projection=source==='hub'?{_id:0,id:1,kind:1,title:1,createdAt:1,updatedAt:1}:{_id:0,id:1,slug:1,section:1,publishedAt:1,'data.title':1,'data.name':1,'data.businessName':1,'data.id':1};
 const rows=await col.find(filter,{projection}).sort(source==='hub'?{createdAt:-1,id:1}:{publishedAt:-1,id:1}).skip((page-1)*LIMIT).limit(LIMIT).toArray();
 const module:InsightModule={id,label:id==='festival'?'Events, Festivals & Ticketing':hub?.title||sectionLabels[id],href:hub?(id==='festival'?'/hub/ticketing':'/hub/'+id):sectionRoutes[id]||'/content',count:total};
 const records=rows.map(row=>source==='hub'?{id:String(row.id),title:String(row.title||'Untitled'),category:getKind(row.kind)?.label||module.label,href:module.href+'?record='+encodeURIComponent(String(row.id)),publishedAt:row.updatedAt||row.createdAt}:{id:String(row.id),title:itemTitle(row.data||{}),category:module.label,href:typeof row.slug==='string'&&row.slug?cmsUrl(row.slug):module.href,publishedAt:row.publishedAt});
 return {source,module,records,page,pages,total};
}

export async function insightsDatabase(){
 // Use the canonical CMS initialization and due-publication path so newly
 // published and migrated real content appears on the dashboard automatically.
 const db=await cmsDatabase();await publishDue(db);return db;
}
