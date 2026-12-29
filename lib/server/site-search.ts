import {publicHubHref,hideLinkedReference} from '@/lib/commerce-routes';
import {database} from './db';
import {publicCmsContent} from './cms';
import {getKind,kinds,type HubRecord} from '@/lib/hub/catalog';
import {publishedHubRecord} from './hub';
import {cmsUrl,itemTitle,itemDescription,sectionLabels,asText,normalizeRoyalHonorific} from '@/lib/cms';
import {rankSearch,searchPages,type SearchResult} from '@/lib/site-search';
import {isTicketSaleOpen} from '@/lib/hub/ticketing';
import {storefronts} from './storefronts';
export async function publicSiteSearch(query:string,limit=40){
 const db=await database();
 // No signed-in actor is passed to either publication filter: member-only, drafts and private records cannot leak.
 const [cms,hub,stores]=await Promise.all([publicCmsContent(),db.collection<HubRecord>('hub_records').find({status:'approved',kind:{$in:kinds.filter(k=>!k.private).map(k=>k.id)}}).sort({createdAt:-1}).limit(2000).toArray(),storefronts().catch(()=>[])]);
 const visibleIds=new Set(hub.filter(r=>{const k=getKind(r.kind);return k&&publishedHubRecord(r,null,k);}).map(r=>r.id));
 const content=Object.entries(cms).flatMap(([section,rows])=>rows.filter(r=>r.cmsSlug&&(section==='landmarks'||!hideLinkedReference(r,visibleIds))).map(r=>({id:'cms:'+r.id,title:itemTitle(r),description:(section==='palaceDepartments'?[asText(r.head),asText(r.supportingStaff)].filter(Boolean).join(' · '):itemDescription(r)).slice(0,280),category:sectionLabels[section]||'Content',href:section==='eventItems'?'/hub/ticketing?event='+encodeURIComponent('cms:'+r.id):cmsUrl(r.cmsSlug),keywords:[itemTitle(r,'yo'),itemDescription(r,'yo'),asText(r.body),asText(r.body,'yo'),asText(r.category),asText(r.quarter),asText(r.address),asText(r.head),asText(r.supportingStaff),asText(r.supportingStaff,'yo')].join(' ')})));
 const live:SearchResult[]=hub.flatMap(r=>{const k=getKind(r.kind);if(!k||!publishedHubRecord(r,null,k)||r.kind==='festival-event'&&r.fields.eventRef)return [];const href=r.kind==='festival-event'?'/hub/ticketing?event='+encodeURIComponent(String(r.fields.eventRef||r.id)):publicHubHref(r.kind,k.module,r.id);return [{id:'hub:'+r.id,title:normalizeRoyalHonorific(r.title),description:normalizeRoyalHonorific(r.description).slice(0,280),category:k.label,href,keywords:[r.titleYo,r.descriptionYo,r.fields.location,r.fields.category].filter(Boolean).join(' ')}];});
 return rankSearch([...searchPages,...content,...live,...stores.map(s=>({id:'store:'+s.id,title:s.name,description:s.description||'Browse approved products.',category:'Vendor storefront',href:'/marketplace/vendors/'+s.id,keywords:s.category}))],query,limit);
}
