import type {Db,Document,Filter} from 'mongodb';
import {asText,cmsUrl,cmsVisible,sectionLabels,plainText} from '@/lib/cms';
import {translations,type TranslationKey} from '@/lib/i18n';
import {modules} from '@/lib/hub/catalog';
import {ifeMapQuery} from '@/lib/ife-theme';
import {type AiSource,type AiLanguage,rankSources} from '@/lib/hub/ai-assistant';

// Only editorial fields that are intended for the public site. Do not retrieve
// raw CMS documents, author IDs, contacts of vendors, consent evidence, payment
// records, applications, draft rich text, private media or publication history.
const fields:Record<string,{titles:string[];text:string[];details:string[]}>={
 newsItems:{titles:['title'],text:['excerpt','body'],details:['category','date']},
 eventItems:{titles:['title'],text:['description'],details:['date','endDate','time','location','category','organizer','admissionNote','sourceUrl','provisional']},
 chiefs:{titles:['name','title'],text:['bio','responsibilities'],details:['quarter']},
 palaceStatements:{titles:['title'],text:['excerpt','body'],details:['category','issuedBy','date','refNumber']},
 heritageItems:{titles:['title'],text:['description','textContent'],details:['type','categoryKey','language','clan','date','tags','sourceUrl','sourceLabel','additionalSourceUrl']},
 royalLineage:{titles:['name'],text:['note'],details:['reign','dynasty','isCurrent']},
 quarters:{titles:['name'],text:['description'],details:['chief','landmark']},
 galleryItems:{titles:['title'],text:['description','alt'],details:['eventName','date']},
 campaigns:{titles:['title'],text:['description'],details:['targetAmount','currency','deadline','category','status']},
 developmentProjects:{titles:['title'],text:['description'],details:['budget','location','startDate','status']},
 scholarshipRecords:{titles:['title'],text:['description'],details:['fieldOfStudy','amountPerAward','deadline','status']},
 products:{titles:['title'],text:['description'],details:['vendorName','price','currency','category']},
 tours:{titles:['title'],text:['description'],details:['duration','pricePerPerson','currency','meetingPoint','availableDates']},
 businesses:{titles:['name'],text:['description'],details:['category','quarter','address','hours']},
 landmarks:{titles:['name'],text:['description'],details:['quarter','category']},
 vendors:{titles:['businessName'],text:[],details:['quarter','category']},
};
const allFields=Array.from(new Set(Object.values(fields).flatMap(x=>[...x.titles,...x.text,...x.details])));
export const applicationSourceFilter:Filter<Document>={
 status:'published',sample:{$ne:true},deleted:{$ne:true},
 'data.access':{$in:[null,'','public']},'data.accessLevel':{$in:[null,'','public']},'data.visibility':{$in:[null,'','public']},
 $or:[
  {section:{$in:Object.keys(fields).filter(k=>!['heritageItems','businesses','vendors'].includes(k))}},
  {section:'heritageItems','data.access':'public'},
  {section:{$in:['businesses','vendors']},'data.approved':true}
 ]
};
const projection:Record<string,number>={_id:0,id:1,slug:1,section:1,status:1,sample:1,deleted:1,publishedAt:1,'data.access':1,'data.accessLevel':1,'data.visibility':1,'data.approved':1};
for(const key of allFields)projection['data.'+key]=1;
const searchable=allFields.flatMap(f=>['data.'+f,'data.'+f+'.en','data.'+f+'.yo']);
const clean=(v:unknown,max:number)=>typeof v==='string'?plainText(v).trim().slice(0,max):'';
function visible(row:Document){
 return !!row.data&&Object.prototype.hasOwnProperty.call(fields,row.section)&&cmsVisible(row as any)
 && (!row.data.visibility||row.data.visibility==='public')
 && (row.section!=='heritageItems'||row.data.access==='public')
 && (!['vendors','businesses'].includes(row.section)||row.data.approved===true);
}
function dataValue(value:unknown,language:AiLanguage):string|number|boolean|undefined{
 if(typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value))return value;
 if(Array.isArray(value))return value.filter(x=>typeof x==='string').slice(0,16).map(x=>clean(x,100)).filter(Boolean).join(', ').slice(0,800)||undefined;
 return clean(asText(value,language),800)||undefined;
}
export function applicationSource(row:Document,language:AiLanguage):AiSource|null{
 if(!visible(row)||typeof row.id!=='string'||typeof row.slug!=='string'||!row.slug)return null;
 const cfg=fields[row.section],data=row.data;
 const title=cfg.titles.map(k=>clean(asText(data[k],language),240)).filter(Boolean).join(' — ').slice(0,240);
 if(!title)return null;
 const description=cfg.text.map(k=>clean(asText(data[k],language),3200)).filter(Boolean).join('\n\n').slice(0,4200);
 const details:AiSource['details']={section:sectionLabels[row.section]};
 for(const key of cfg.details){
  const v=dataValue(data[key],language);if(v!==undefined)details[key]=v;
 }
 if(typeof row.publishedAt==='string')details.publishedAt=row.publishedAt.slice(0,10);
 return {id:'cms:'+row.id,kind:row.section,origin:'application',title,description,details,url:cmsUrl(row.slug)};
}
// Curated, already-public non-CMS page text, not the bundled sample records.
const page=(id:string,url:string,title:TranslationKey,body:TranslationKey[],language:AiLanguage,details:AiSource['details']={}):AiSource=>({
 id:'page:'+id,kind:'page',origin:'application',url,title:translations[language][title],
 description:body.map(k=>translations[language][k]).join('\n'),details
});
export function publicPageSources(language:AiLanguage):AiSource[]{
 const t=translations[language];
 const contact:AiSource['details']={location:ifeMapQuery};
 for(const [key,value] of Object.entries({phone:process.env.NEXT_PUBLIC_PALACE_PHONE,email:process.env.NEXT_PUBLIC_PALACE_EMAIL,secretaryEmail:process.env.NEXT_PUBLIC_PALACE_SECRETARY_EMAIL,whatsapp:process.env.NEXT_PUBLIC_PALACE_WHATSAPP})){
  if(value?.trim())contact[key]=value.trim().slice(0,180);
 }
 return [
  page('about','/','home.about.title',['home.about.body'],language),
  page('ooni','/palace','palace.oni.title',['palace.oni.role','palace.oni.bio'],language,{dynasty:t['palace.oni.dynastyValue'],reign:t['palace.oni.reignValue']}),
  page('founding','/palace','palace.founding.title',['palace.founding.body1','palace.founding.body2'],language),
  page('history','/palace','palace.history.title',['palace.history.body1','palace.history.body2'],language),
  page('contact','/contact','contact.title',['contact.subtitle'],language,contact),
  page('heritage','/heritage','heritage.title',['heritage.subtitle'],language),
  page('marketplace','/marketplace','mkt.title',['mkt.subtitle'],language),
  page('development','/development','dev.title',['dev.subtitle'],language),
  page('community','/community','community.title',['community.subtitle'],language),
  ...modules.filter(m=>m.id!=='festival').map(m=>({id:'page:module:'+m.id,kind:'page',origin:'application' as const,title:language==='yo'?m.yo:m.title,description:m.description,url:'/hub/'+m.id,details:{}}))
 ];
}
export async function retrieveApplication(db:Db,query:string,expanded:string[],language:AiLanguage,official:boolean,regex:RegExp[]){
 const collection=db.collection('site_cms_items');
 const [targeted,recent]=await Promise.allSettled([
  collection.find({$and:[applicationSourceFilter,{$or:searchable.map(key=>({[key]:{$in:regex}}))}]},{projection,maxTimeMS:2500}).limit(250).toArray(),
  collection.find(applicationSourceFilter,{projection,maxTimeMS:2500}).sort({publishedAt:-1}).limit(350).toArray()
 ]);
 if(targeted.status==='rejected'&&recent.status==='rejected')console.warn('Community assistant: CMS search unavailable; using public pages');
 const pairs=new Map<string,{localized:AiSource;searchable:AiSource}>();
 const add=(en:AiSource,yo:AiSource)=>pairs.set(en.id,{localized:language==='yo'?yo:en,searchable:{...en,title:en.title+' '+yo.title,description:en.description+' '+yo.description,details:{...en.details,...Object.fromEntries(Object.entries(yo.details).map(([k,v])=>[k+'Yo',v]))}}});
 for(const row of [...(targeted.status==='fulfilled'?targeted.value:[]),...(recent.status==='fulfilled'?recent.value:[])]){
  const en=applicationSource(row,'en'),yo=applicationSource(row,'yo');if(en&&yo)add(en,yo);
 }
 const en=publicPageSources('en'),yo=publicPageSources('yo');en.forEach((s,i)=>add(s,yo[i]));
 return rankSources(Array.from(pairs.values(),p=>p.searchable),query,expanded,official).map(r=>({...r,source:pairs.get(r.source.id)!.localized}));
}
