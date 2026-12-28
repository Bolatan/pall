import {createHash,randomInt} from 'node:crypto';
import {cmsVisible,cmsUrl,itemTitle,itemDescription,plainText,sectionLabels,type CmsItem} from '@/lib/cms';
import {getKind,getModule,type HubRecord} from '@/lib/hub/catalog';
import {newsletterSections,newsletterKinds,newsletterMaxEntries,type Newsletter,type NewsletterEntry} from '@/lib/announcements';
import {HttpError} from './db';

const hash=(value:unknown)=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const oneLine=(s:string)=>s.replace(/[\x00-\x1f\x7f]+/g,' ').replace(/\s+/g,' ').trim();
function excerpt(s:string){
 const text=oneLine(plainText(s));
 if(text.length<=300)return text;
 const end=text.lastIndexOf(' ',297);return text.slice(0,end>220?end:297)+'…';
}
export function cmsNewsletterEntry(row:CmsItem):NewsletterEntry|null{
 if(!row||!(newsletterSections as readonly string[]).includes(row.section)||row.sample!==false||!row.data||!cmsVisible(row)||row.section==='heritageItems'&&row.data.access!=='public'||row.data.internal===true||row.data.interview===true||!/^[-a-z0-9]+$/i.test(row.slug||''))return null;
 const title=oneLine(itemTitle(row.data)).slice(0,180),description=excerpt(itemDescription(row.data));
 if(!title||title==='Untitled'||!description)return null;
 const content={source:'cms' as const,id:row.id,category:sectionLabels[row.section]||'Community',title,excerpt:description,path:cmsUrl(row.slug)};
 return {...content,version:hash([content,row.revision,row.publication,row.updatedAt])};
}
export function hubNewsletterEntry(row:HubRecord&{sample?:boolean;deleted?:boolean}):NewsletterEntry|null{
 if(!row||row.status!=='approved'||row.sample||row.deleted||!(newsletterKinds as readonly string[]).includes(row.kind))return null;
 const kind=getKind(row.kind);
 if(!kind||kind.private||kind.restricted&&row.fields?.visibility!=='public'||row.fields?.visibility&&row.fields.visibility!=='public')return null;
 const title=oneLine(row.title||'').slice(0,180),description=excerpt(row.description||'');if(!title||!description)return null;
 const content={source:'hub' as const,id:row.id,category:getModule(kind.module)?.title||kind.label,title,excerpt:description,path:'/hub/'+kind.module+'?record='+encodeURIComponent(row.id)};
 return {...content,version:hash([content,row.updatedAt])};
}
// Sample only database records, never synthesize facts or use external AI/search.
export async function generateNewsletterEntries(db:any,requested:number):Promise<NewsletterEntry[]>{
 const count=Math.max(1,Math.min(newsletterMaxEntries,Math.floor(requested)||5));
 const [cms,hub]=await Promise.all([
  db.collection('site_cms_items').aggregate([{$match:{section:{$in:newsletterSections},status:'published',sample:false,deleted:{$ne:true},'data.access':{$in:[null,'','public']},'data.accessLevel':{$in:[null,'','public']}}},{$sample:{size:80}}]).toArray(),
  db.collection('hub_records').aggregate([{$match:{kind:{$in:newsletterKinds},status:'approved',sample:{$ne:true},deleted:{$ne:true}}},{$sample:{size:80}}]).toArray()
 ]);
 const pool:NewsletterEntry[]=[...cms.map(cmsNewsletterEntry),...hub.map(hubNewsletterEntry)].filter((x):x is NewsletterEntry=>!!x);
 for(let i=pool.length-1;i>0;i--){const j=randomInt(i+1);[pool[i],pool[j]]=[pool[j],pool[i]];}
 const selected:NewsletterEntry[]=[],titles=new Set<string>(),categories=new Set<string>();
 // Prioritize a varied issue, then fill any remaining slots without duplicate stories.
 for(const diverse of [true,false])for(const entry of pool){
  const key=entry.title.toLowerCase();
  if(selected.length>=count)break;
  if(titles.has(key)||diverse&&categories.has(entry.category))continue;
  selected.push(entry);titles.add(key);categories.add(entry.category);
 }
 if(!selected.length)throw new HttpError(409,'No eligible published content is available. Publish community or cultural content first.');
 return selected;
}
export async function newsletterSourcesCurrent(db:any,entries:NewsletterEntry[]){
 if(!Array.isArray(entries)||!entries.length||entries.length>newsletterMaxEntries)return false;
 const cmsIds=entries.filter(x=>x.source==='cms').map(x=>x.id),hubIds=entries.filter(x=>x.source==='hub').map(x=>x.id);
 const [cms,hub]=await Promise.all([cmsIds.length?db.collection('site_cms_items').find({id:{$in:cmsIds}}).toArray():[],hubIds.length?db.collection('hub_records').find({id:{$in:hubIds}}).toArray():[]]);
 const current=new Map<string,NewsletterEntry>();
 for(const item of [...cms.map(cmsNewsletterEntry),...hub.map(hubNewsletterEntry)])if(item)current.set(item.source+':'+item.id,item);
 return entries.every(e=>{const now=current.get(e.source+':'+e.id);return !!now&&now.version===e.version&&now.title===e.title&&now.excerpt===e.excerpt&&now.path===e.path&&now.category===e.category;});
}
export function siteOrigin(){
 try{const u=new URL(process.env.APP_BASE_URL||process.env.NEXT_PUBLIC_SITE_URL||'');return u.protocol==='https:'&&!u.username&&!u.password?u.origin:'';}catch{return '';}
}
const preferencesFooter=()=>siteOrigin()?'\n\nManage your community email and SMS preferences:\n'+siteOrigin()+'/hub/notifications':'\n\nManage preferences in the Community Hub → Notifications.';
export function newsletterBody(newsletter:Newsletter){
 const site=siteOrigin();
 return [newsletter.intro,...newsletter.entries.map(e=>'## '+e.title+'\n'+e.category+'\n'+e.excerpt+(site?'\n'+site+e.path:'')),'You are receiving this newsletter because you opted in to community email updates.'].join('\n\n')+preferencesFooter();
}
export const noticeFingerprint=(row:any)=>hash([row.updatedAt,row.title,row.description,row.fields]);
export const newsletterFingerprint=(row:Newsletter)=>hash([row.revision,row.title,row.intro,row.entries]);
export type BroadcastSource={id:string;title:string;body:string;version:string;type:'notice'|'newsletter'};
export async function resolveBroadcastSource(db:any,job:{noticeRef:string;sourceType?:string;sourceVersion?:string},withFooter=true):Promise<BroadcastSource|null>{
 let source:BroadcastSource|null=null;
 if(job.sourceType==='newsletter'){
  const row=await db.collection('hub_newsletters').findOne({id:job.noticeRef,status:'approved'}) as Newsletter|null;
  if(!row||!await newsletterSourcesCurrent(db,row.entries))return null;
  source={id:row.id,title:oneLine(row.title),body:newsletterBody(row),version:newsletterFingerprint(row),type:'newsletter'};
 }else if(job.sourceType==null||job.sourceType==='notice'){
  const row=await db.collection('hub_records').findOne({id:job.noticeRef,kind:{$in:['notice','palace-notice']},status:'approved'});
  if(!row||row.sample===true||row.deleted===true)return null;
  source={id:row.id,title:oneLine(row.title),body:String(row.description)+(withFooter?preferencesFooter():''),version:noticeFingerprint(row),type:'notice'};
 }
 return source&&(!job.sourceVersion||source.version===job.sourceVersion)?source:null;
}
