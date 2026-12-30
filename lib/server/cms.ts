import {linkedCmsKinds} from '@/lib/commerce-routes';
import {traditionalQuarters} from '@/lib/hub/catalog';
import {CMS_BULK_LIMIT,bulkCategoryField,bulkDateField,bulkUrgentField,bulkCategoryLabel,enumFields,type CmsBulkChanges,type CmsBulkResult} from '@/lib/cms';
import {randomUUID} from 'node:crypto';
import type {UserPublic} from '@/lib/auth/types';
import {database,HttpError} from './db';
import {contentSeeds} from '@/lib/content';
import {type CmsItem,type CmsStatus,type CmsMedia,cmsStatuses,contentTemplates,sectionLabels,itemTitle,itemDescription,slugify,legacyStatus,publicationStatusSections,accessLevel,cmsVisible,sanitizeRichText,plainText,safeMediaUrl,cmsUrl,normalizeRoyalHonorific,normalizeCmsEditorial,asText} from '@/lib/cms';
import {listBusinessCategories} from "./business-categories";
import {featuredNewsMedia} from "@/lib/cms";
import {quarterReferences,findQuarterReference,locationText,matchesReferenceCoordinates} from '@/lib/quarter-locations';
import {royalReferences,referenceMatches,royalReferenceData,untouchedRoyalSeed,compareRoyalProfiles} from '@/lib/royal-lineage-references';
import {landmarkReferences,landmarkReferenceData,landmarkReferenceMatches,untouchedLandmarkSeed} from '@/lib/landmark-references';
import {validCoordinates} from '@/lib/explore-map';
import {eventReferences,eventReferenceData,eventReferenceMatches} from '@/lib/event-references';
import {sameDiscoveredEvent} from '@/lib/event-discovery';
import {eventReferencePhotos} from '@/lib/reference-photos';
import {heritageReferences,heritageReferenceData,heritageReferenceMatches} from '@/lib/heritage-references';
import {isCalendarDate} from '@/lib/event-calendar';
import {imageHotspots,safeHeroVideo} from '@/lib/royal-experience';
import {marketplaceReferences,marketplaceReferenceMatches} from '@/lib/marketplace-references';
import {chiefReferences,chiefReferenceData,chiefReferenceMatches,chiefPhotoForExistingRecord} from '@/lib/chief-references';
import {palaceStatementReferences,palaceStatementReferenceMatches} from '@/lib/palace-statement-references';
import {ifeShowcaseReferences,ifeShowcaseMatches} from '@/lib/ife-showcase-references';
import {palaceEditorialSections,canManageCmsSection,canPublishCmsSection,canEditCmsRecord,hasCmsAdminAccess,hasCmsAccess,newsAuthorSections} from '@/lib/cms';
import {palaceDepartmentReferences,palaceDepartmentMatches} from '@/lib/palace-departments';
import {oauthcRelease,oauthcReleaseSlug,seedOauthcReleaseMedia} from './ooni-oauthc-release';
type DB=Awaited<ReturnType<typeof database>>;
type Stored=CmsItem&{searchText:string};
const collection=(db:DB)=>db.collection<Stored>('site_cms_items');
const validSection=(section:string)=>Object.prototype.hasOwnProperty.call(contentTemplates,section);
const searchText=(d:Record<string,any>,seoTitle='',seoDescription='')=>[itemTitle(d),itemTitle(d,'yo'),itemDescription(d),itemDescription(d,'yo'),asText(d.head),asText(d.supportingStaff),asText(d.supportingStaff,'yo'),seoTitle,seoDescription].join(' ').slice(0,20000);
const text=(v:unknown,n:number)=>typeof v==='string'?v.trim().slice(0,n):'';
const escapeRegex=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function normalSeed(section:string,raw:any,archived:boolean,origin:string,authorId:string,originalDate:string):Stored{
 const data={...raw,id:String(raw.id||'lineage-'+raw.order)},id=section+':'+data.id;
 const sample=origin==='Bundled sample'||contentSeeds[section].some(x=>String(x.id)===data.id)||/demo:|sample |illustrative|àpẹẹrẹ/i.test(itemTitle(data));
 let status=archived?'archived':legacyStatus(section,data);
 if(status==='published'&&sample)status='pending_review';
 const now=new Date().toISOString();
 return {id,section,data,status,slug:slugify(itemTitle(data)).slice(0,64)+'-'+slugify(id).slice(-35),seoTitle:'',seoDescription:'',featured:false,sample,media:[],richText:{},createdAt:originalDate||now,updatedAt:originalDate||now,authorId:authorId||'system',authorName:origin,revision:1,history:[{at:now,by:authorId||'system',name:origin,action:archived?'imported archived sample':'imported',status}],publishedAt:status==='published'?originalDate||now:undefined,notify:false,searchText:searchText(data)};
}
let synced:Promise<void>|undefined;
export async function syncCms(db:DB){
 // Repeated starts and concurrent invocations are safe; old site_content is preserved as a backup.
 if(!synced)synced=(async()=>{
  const marker=db.collection('site_cms_control');
  if(await marker.findOne({key:'initial-content-v2',complete:true}))return;
  const legacy=await db.collection('site_content').find({}).toArray(),byKey=new Map(legacy.map(d=>[d.key,d]));
  for(const [section,seeds] of Object.entries(contentSeeds)){
   const doc=byKey.get(section);
   const existing=Array.isArray(doc?.items)?doc!.items.filter((x:any)=>x&&typeof x==='object'):[];
   const rows=new Map<string,Stored>();
   const date=doc?.updatedAt?new Date(doc.updatedAt).toISOString():'';
   for(const raw of existing){const item=normalSeed(section,raw,false,doc?.updatedBy?'Legacy edited content':'Imported website content',doc?.updatedBy||'',date);rows.set(item.id,item);}
   for(const raw of seeds){const item=normalSeed(section,raw,!!doc?.updatedBy,'Bundled sample','','');if(!rows.has(item.id)&&!(section==='quarters'&&findQuarterReference(item.data)&&Array.from(rows.values()).some(r=>findQuarterReference(r.data)?.id===findQuarterReference(item.data)?.id)))rows.set(item.id,item);}
   if(rows.size)await collection(db).bulkWrite(Array.from(rows.values()).map(item=>({updateOne:{filter:{id:item.id},update:{$setOnInsert:item},upsert:true}})),{ordered:false});
  }
  // Existing v1 installations may have published unreviewed dummy records.
  // Use revision-based updates and preserve every administrator edit/deletion.
  const unreviewed=await collection(db).find({sample:true,deleted:{$ne:true},status:{$in:['published','scheduled']}}).toArray();
  for(const row of unreviewed){
   await moveSampleToReview(db,row);
  }
  await marker.updateOne({key:'initial-content-v2'},{$set:{complete:true,completedAt:new Date()}},{upsert:true});
 })().catch(e=>{synced=undefined;throw e;});
 await synced;
}
async function moveSampleToReview(db:DB,row:Stored){
 const now=new Date().toISOString();
 await collection(db).updateOne({id:row.id,revision:row.revision,status:row.status,sample:true,deleted:{$ne:true}},{$set:{status:'pending_review',updatedAt:now,notify:false},$unset:{scheduledAt:'',notifyState:'',notifyCursor:'',publishedAt:'',publication:''},$inc:{revision:1},$push:{history:{$each:[{at:now,by:'system',name:'Content migration',action:'sample requires review before publication',status:'pending_review'}],$slice:-50}}});
}
// Separate migration so already-initialised MongoDB installations receive the six profiles.
let quarterSync:Promise<void>|undefined;
export async function syncQuarterLocations(db:DB){
 if(!quarterSync)quarterSync=(async()=>{
  const col=collection(db),marker=db.collection('site_cms_control'),key='quarter-location-descriptions-v1';
  if(await marker.findOne({key,complete:true}))return;
  const existing=await col.find({section:'quarters'}).toArray();
  for(const ref of quarterReferences){
   const matches=existing.filter(row=>findQuarterReference(row.data)?.id===ref.id||row.id==='quarters:'+ref.id);
   // A deletion or archive is intentional. Do not recreate or publish it.
   if(!matches.length){
    const seed=contentSeeds.quarters.find(r=>r.id===ref.id);
    const item=normalSeed('quarters',{...seed,id:ref.id,name:ref.name,description:ref.description,address:ref.address,coordinates:ref.coordinates,mapQuery:ref.address.en,descriptionSource:ref.descriptionSource,mapReferenceSource:ref.mapReferenceSource},false,'Sourced quarter reference','','');
    item.status='pending_review';item.sample=false;delete item.publishedAt;
    item.history[0]={...item.history[0],action:'added sourced quarter profile for review',status:'pending_review'};
    try{await col.updateOne({id:item.id},{$setOnInsert:item},{upsert:true});}catch(e:any){if(e.code!==11000)throw e;if(!await col.findOne({id:item.id}))throw e;}
    continue;
   }
   for(const row of matches){
    if(row.deleted||row.status==='archived')continue;
    const old=row.data,next={...old},richText={...(row.richText||{})};
    const seed=contentSeeds.quarters.find(r=>r.id===ref.id);
    const coordinates=validCoordinates(old.coordinates?.lat,old.coordinates?.lng);
    const useReference=!coordinates||matchesReferenceCoordinates(ref,coordinates);
    if(!coordinates)next.coordinates={...ref.coordinates};
    const address=useReference?ref.address:{en:ref.name.en+', Ilé-Ifẹ̀, Osun State, Nigeria',yo:ref.name.yo+', Ilé-Ifẹ̀, Ìpínlẹ̀ Ọ̀ṣun, Nàìjíríà'};
    const oldAddress=typeof old.address==='string'?{en:old.address,yo:''}:old.address||{};
    next.address={...oldAddress,en:locationText(oldAddress,'en')||address.en,yo:typeof oldAddress.yo==='string'&&oldAddress.yo.trim()?oldAddress.yo:address.yo};
    if(!locationText(old.mapQuery))next.mapQuery=next.address.en;
    if(useReference&&!locationText(old.mapReferenceSource))next.mapReferenceSource=ref.mapReferenceSource;
    const oldDescription=typeof old.description==='string'?{en:old.description,yo:''}:old.description||{};
    const description={...oldDescription};
    let addedDescription=false;
    for(const lang of ['en','yo'] as const){
     const value=typeof description[lang]==='string'?description[lang].trim():'';
     // Only replace empty or exact legacy seed text, never authored rich text.
     const authored=plainText(richText['description.'+lang]||'').trim();
     if(authored&&authored!==seed?.description?.[lang])continue;
     if(!value||value===seed?.description?.[lang]){
      description[lang]=ref.description[lang];delete richText['description.'+lang];addedDescription=true;
     }
    }
    if(addedDescription){next.description=description;if(!locationText(old.descriptionSource))next.descriptionSource=ref.descriptionSource;}
    if(JSON.stringify(next)===JSON.stringify(old)&&JSON.stringify(richText)===JSON.stringify(row.richText||{}))continue;
    const now=new Date().toISOString();
    const result=await col.updateOne({id:row.id,revision:row.revision,status:row.status,deleted:{$ne:true}},{$set:{data:next,richText,updatedAt:now,searchText:searchText(next,row.seoTitle,row.seoDescription)},$inc:{revision:1},$push:{history:{$each:[{at:now,by:'system',name:'Quarter reference migration',action:'filled missing sourced descriptions and location details',status:row.status}],$slice:-50}}});
    if(!result.modifiedCount)throw new Error('Quarter profile changed during migration; retry on next CMS request.');
   }
  }
  await marker.updateOne({key},{$set:{complete:true,completedAt:new Date()}},{upsert:true});
 })().catch(e=>{quarterSync=undefined;throw e;});
 await quarterSync;
}
// Sourced historical profiles are deliberately published on the user's request; other
// imported samples and all administrator-authored or archived records stay untouched.
let royalSync:Promise<void>|undefined;
export async function syncRoyalLineage(db:DB){
 if(!royalSync)royalSync=(async()=>{
  const col=collection(db),marker=db.collection('site_cms_control'),key='sourced-royal-lineage-v2';
  if(await marker.findOne({key,complete:true}))return;
  const existing=await col.find({section:'royalLineage'}).toArray();
  for(const ref of royalReferences){
   const matches=existing.filter(row=>referenceMatches(ref,row));
   const seed=contentSeeds.royalLineage.find(d=>d.id===ref.id);
   const pending=matches.filter(row=>untouchedRoyalSeed(row,seed));
   const data=royalReferenceData(ref),now=new Date().toISOString(),name='Sourced historical reference';
   // On already-populated v1 installations, preserve content and status, including
   // editor-authored profiles. The user explicitly requested the new succession order.
   if(matches.some(row=>!pending.includes(row))){
    for(const row of matches.filter(r=>!pending.includes(r))){
     if(row.deleted||row.status==='archived')continue;
     const next:Record<string,any>={...row.data,order:data.order,successionNumber:data.successionNumber};
     const untouched= row.authorId==='system'&&row.authorName===name&&!Object.keys(row.richText||{}).length&&!row.media?.length&&row.history.every(h=>h.by==='system');
     if(untouched){
      // Only fill missing media/credit on system-authored profiles; never replace user uploads.
      if(!next.image&&data.image){next.image=data.image;next.imageCaption=data.imageCaption;next.imageCredit=data.imageCredit;next.imageSourceUrl=data.imageSourceUrl;next.imageLicenseUrl=data.imageLicenseUrl;}
      else if(next.image===data.image){for(const field of ['imageCaption','imageCredit','imageSourceUrl','imageLicenseUrl'] as const)if(!next[field]&&data[field])next[field]=data[field];}
     }
     if(JSON.stringify(next)===JSON.stringify(row.data))continue;
     const result=await col.updateOne({id:row.id,revision:row.revision,status:row.status,deleted:{$ne:true}},{$set:{data:next,updatedAt:now,searchText:searchText(next,row.seoTitle,row.seoDescription)},$inc:{revision:1},$push:{history:{$each:[{at:now,by:'system',name,action:'updated succession order and missing sourced image metadata',status:row.status}],$slice:-50}}});
     if(!result.modifiedCount)throw new Error('Royal heritage record changed during migration; retry on next CMS request.');
    }
    continue;
   }
   if(pending.length){
    const row=pending[0];
    const result=await col.updateOne({id:row.id,revision:row.revision,status:'pending_review',sample:true,deleted:{$ne:true}},{$set:{data:{...data,id:row.data.id},status:'published',sample:false,authorName:name,updatedAt:now,publishedAt:now,notify:false,searchText:searchText(data,row.seoTitle,row.seoDescription)},$unset:{scheduledAt:'',notifyState:'',notifyCursor:'',publication:''},$inc:{revision:1},$push:{history:{$each:[{at:now,by:'system',name,action:'upgraded untouched sample to sourced historical profile',status:'published'}],$slice:-50}}});
    if(!result.modifiedCount)throw new Error('Royal heritage record changed during migration; retry on next CMS request.');
   }else{
    const item=normalSeed('royalLineage',data,false,name,'','');
    item.sample=false;item.status='published';item.publishedAt=now;item.history[0]={...item.history[0],action:'published sourced historical profile',status:'published'};
    try{await col.updateOne({id:item.id},{$setOnInsert:item},{upsert:true});}catch(e:any){if(e.code!==11000||!await col.findOne({id:item.id}))throw e;}
   }
  }
  await marker.updateOne({key},{$set:{complete:true,completedAt:new Date()}},{upsert:true});
 })().catch(e=>{royalSync=undefined;throw e;});
 await royalSync;
}
// Populate public historical landmark profiles without changing editorial records,
 // deleted/archived records, or existing bookings. The marker is written only on success.
let landmarkSync:Promise<void>|undefined;
export async function syncSacredLandmarks(db:DB){
 if(!landmarkSync)landmarkSync=(async()=>{
  const col=collection(db),marker=db.collection('site_cms_control'),key='sourced-sacred-landmarks-v2';
  if(await marker.findOne({key,complete:true}))return;
  const existing=await col.find({section:'landmarks'}).toArray();
  for(const ref of landmarkReferences){
   const matches=existing.filter(row=>landmarkReferenceMatches(ref,row));
   const seed=contentSeeds.landmarks.find(d=>d.id===ref.id);
   const pending=matches.filter(row=>untouchedLandmarkSeed(row,seed));
   const data=landmarkReferenceData(ref),now=new Date().toISOString(),name='Sourced landmark reference';
   // Upgrade already-published v1 references in place. Never revive drafts,
   // tombstones or restricted records, or replace editorial media/map details.
   if(matches.some(row=>!pending.includes(row))){
    for(const row of matches.filter(r=>!pending.includes(r))){
     if(row.deleted||row.sample||row.status!=='published'||accessLevel(row.data)!=='public')continue;
     const old=row.data,next={...old};
     const untouched=row.authorId==='system'&&row.authorName===name&&row.history?.length>0&&row.history.every(h=>h.by==='system');
     if(untouched){
      if(!text(old.image,4096)&&!row.media?.length&&!old.imageSourceUrl&&data.image){
       for(const field of ['image','imageCaption','imageCredit','imageSourceUrl','imageLicenseUrl'] as const)next[field]=data[field];
      }
      if(!validCoordinates(old.coordinates?.lat,old.coordinates?.lng)&&!old.mapReferenceSource){
       if(validCoordinates(data.coordinates.lat,data.coordinates.lng)){
        next.coordinates=data.coordinates;next.mapReferenceSource=data.mapReferenceSource;next.referenceNote=data.referenceNote;
        // v1 supplied a generic city address for landmarks without a known location.
        const address=typeof old.address==='string'?{en:old.address,yo:''}:old.address||{};
        next.address={...address};
        for(const lang of ['en','yo'] as const)if(!text(address[lang],1000)||address[lang]=== (lang==='en'?'Ilé-Ifẹ̀, Osun State, Nigeria':'Ilé-Ifẹ̀, Ìpínlẹ̀ Ọ̀ṣun, Nàìjíríà'))next.address[lang]=data.address[lang];
        if(!text(old.mapQuery,1000))next.mapQuery=data.mapQuery;
       }else if(!old.referenceNote||old.referenceNote==='Exact map pin not yet confirmed.')next.referenceNote=data.referenceNote;
      }
     }
     // Explicit spelling correction: only replace the old default title(s),
     // never a custom title, rich text, slug or publication state.
     if(ref.id==='ife-lmk-1'){
      const oldEnglish=['Ooni’s Palace (Ilé Odùduwà)','Ooni’s Palace (Ile Oduduwa)'];
      const oldYoruba='Ààfin Ọọ̀ni (Ilé Odùduwà)';
      if(typeof old.name==='string'&&oldEnglish.includes(old.name)&&!row.richText?.name)next.name=data.name.en;
      else if(old.name&&typeof old.name==='object'){
       next.name={...old.name};
       if(oldEnglish.includes(old.name.en)&&!row.richText?.['name.en'])next.name.en=data.name.en;
       if(old.name.yo===oldYoruba&&!row.richText?.['name.yo'])next.name.yo=data.name.yo;
      }
      if(oldEnglish.some(title=>old.mapQuery===title+', Ilé-Ifẹ̀, Osun State, Nigeria'))next.mapQuery=data.mapQuery;
     }
     if(JSON.stringify(next)===JSON.stringify(old))continue;
     const result=await col.updateOne({id:row.id,revision:row.revision,status:row.status,deleted:{$ne:true}},{$set:{data:next,updatedAt:now,searchText:searchText(next,row.seoTitle,row.seoDescription)},$inc:{revision:1},$push:{history:{$each:[{at:now,by:'system',name,action:'updated landmark spelling and missing sourced photographs or map reference',status:row.status}],$slice:-50}}});
     if(!result.modifiedCount)throw new Error('Landmark changed during migration; retry on next CMS request.');
    }
    continue;
   }
   if(pending.length){
    const row=pending[0];
    const result=await col.updateOne({id:row.id,revision:row.revision,status:'pending_review',sample:true,deleted:{$ne:true}},{$set:{data:{...data,id:row.data.id},status:'published',sample:false,authorName:name,updatedAt:now,publishedAt:now,notify:false,searchText:searchText(data,row.seoTitle,row.seoDescription)},$unset:{scheduledAt:'',notifyState:'',notifyCursor:'',publication:''},$inc:{revision:1},$push:{history:{$each:[{at:now,by:'system',name,action:'published sourced landmark profile',status:'published'}],$slice:-50}}});
    if(!result.modifiedCount)throw new Error('Landmark changed during migration; retry on next CMS request.');
   }else{
    const item=normalSeed('landmarks',data,false,name,'','');
    item.sample=false;item.status='published';item.publishedAt=now;item.history[0]={...item.history[0],action:'published sourced landmark profile',status:'published'};
    try{await col.updateOne({id:item.id},{$setOnInsert:item},{upsert:true});}catch(e:any){if(e.code!==11000||!await col.findOne({id:item.id}))throw e;}
   }
  }
  await marker.updateOne({key},{$set:{complete:true,completedAt:new Date()}},{upsert:true});
 })().catch(e=>{landmarkSync=undefined;throw e;});
 await landmarkSync;
}
// Import sourced event announcements once. Existing CMS/Hub events (including
// drafts and tombstones) win; no ticket inventory, RSVPs or payment records are created.
let eventSync:Promise<void>|undefined;
export async function syncEventReferences(db:DB){
 if(!eventSync)eventSync=(async()=>{
  const col=collection(db),marker=db.collection('site_cms_control'),key='sourced-ife-events-2027-v1';
  if(await marker.findOne({key,complete:true}))return;
  const [existing,hub]=await Promise.all([col.find({section:'eventItems'}).toArray(),db.collection('hub_records').find({kind:{$in:['community-event','festival-event','townhall']}}).toArray()]);
  for(const ref of eventReferences){
   if(existing.some(r=>eventReferenceMatches(ref,r))||hub.some(r=>eventReferenceMatches(ref,{id:r.id,title:r.title,fields:r.fields})))continue;
   const data=eventReferenceData(ref),name='Sourced event announcement',item=normalSeed('eventItems',data,false,name,'','');
   item.sample=false;item.status=ref.reviewOnly?'pending_review':'published';
   if(ref.reviewOnly)delete item.publishedAt;else item.publishedAt=item.createdAt;
   item.history[0]={...item.history[0],status:item.status,action:ref.reviewOnly?'added recurring event for date verification':'imported sourced external event announcement'};
   try{await col.updateOne({id:item.id},{$setOnInsert:item},{upsert:true});}catch(e:any){if(e.code!==11000||!await col.findOne({id:item.id}))throw e;}
  }
  await marker.updateOne({key},{$set:{complete:true,completedAt:new Date()}},{upsert:true});
 })().catch(e=>{eventSync=undefined;throw e;});
 await eventSync;
}
// Fill only untouched system-imported records with missing reference photos.
let eventPhotoSync:Promise<void>|undefined;
export async function syncEventPhotos(db:DB){
 if(!eventPhotoSync)eventPhotoSync=(async()=>{
  const col=collection(db),marker=db.collection('site_cms_control'),key='sourced-event-photos-v1';
  if(await marker.findOne({key,complete:true}))return;
  const rows=await col.find({section:'eventItems'}).toArray();
  for(const row of rows){
   const photo=eventReferencePhotos[row.data.id];
   if(!photo||row.deleted||row.sample||!['published','pending_review'].includes(row.status)||accessLevel(row.data)!=='public'||row.authorId!=='system'||row.authorName!=='Sourced event announcement'||!row.history?.length||row.history.some(h=>h.by!=='system')||row.data.image||row.data.imageSourceUrl||row.media?.length)continue;
   const data={...row.data,...photo},now=new Date().toISOString();
   const result=await col.updateOne({id:row.id,revision:row.revision,status:row.status,deleted:{$ne:true}},{$set:{data,updatedAt:now,searchText:searchText(data,row.seoTitle,row.seoDescription)},$inc:{revision:1},$push:{history:{$each:[{at:now,by:'system',name:row.authorName,action:'added licensed contextual photograph',status:row.status}],$slice:-50}}});
   if(!result.modifiedCount)throw new Error('Event changed during photo migration; retry on next CMS request.');
  }
  await marker.updateOne({key},{$set:{complete:true,completedAt:new Date()}},{upsert:true});
 })().catch(e=>{eventPhotoSync=undefined;throw e;});
 await eventPhotoSync;
}
let heritageSync:Promise<void>|undefined;
export async function syncHeritageReferences(db:DB){
 if(!heritageSync)heritageSync=(async()=>{
  const col=collection(db),marker=db.collection('site_cms_control'),key='sourced-heritage-archive-v1';
  if(await marker.findOne({key,complete:true}))return;
  const rows=await col.find({section:'heritageItems'}).toArray(),name='Sourced cultural reference';
  for(const ref of heritageReferences){
   const matches=rows.filter(row=>heritageReferenceMatches(ref,row)),seed=contentSeeds.heritageItems.find(d=>d.id===ref.id);
   const untouched=matches.filter(row=>untouchedLandmarkSeed(row,seed));
   if(matches.some(row=>!untouched.includes(row)))continue;
   const data=heritageReferenceData(ref),now=new Date().toISOString();
   if(untouched.length){
    const row=untouched[0];
    const result=await col.updateOne({id:row.id,revision:row.revision,status:'pending_review',sample:true,deleted:{$ne:true}},{$set:{data:{...data,id:row.data.id},status:'published',sample:false,authorName:name,updatedAt:now,publishedAt:now,notify:false,searchText:searchText(data,row.seoTitle,row.seoDescription)},$unset:{scheduledAt:'',notifyState:'',notifyCursor:'',publication:''},$inc:{revision:1},$push:{history:{$each:[{at:now,by:'system',name,action:'published public-source cultural reference',status:'published'}],$slice:-50}}});
    if(!result.modifiedCount)throw new Error('Heritage item changed during migration; retry on next CMS request.');
   }else{
    const item=normalSeed('heritageItems',data,false,name,'','');
    item.sample=false;item.status='published';item.publishedAt=now;item.history[0]={...item.history[0],action:'published public-source cultural reference',status:'published'};
    try{await col.updateOne({id:item.id},{$setOnInsert:item},{upsert:true});}catch(e:any){if(e.code!==11000||!await col.findOne({id:item.id}))throw e;}
   }
  }
  await marker.updateOne({key},{$set:{complete:true,completedAt:new Date()}},{upsert:true});
 })().catch(e=>{heritageSync=undefined;throw e;});
 await heritageSync;
}
export async function insertDiscoveredEvent(db:DB,data:Record<string,any>){
 const name='Automated event discovery',item=normalSeed('eventItems',data,false,name,'','');
 item.sample=false;item.status='pending_review';delete item.publishedAt;
 item.history[0]={...item.history[0],status:'pending_review',action:'discovered event for moderator review'};
 try{const result=await collection(db).updateOne({id:item.id},{$setOnInsert:item},{upsert:true});return result.upsertedCount===1;}catch(e:any){if(e.code===11000&&await collection(db).findOne({id:item.id}))return false;throw e;}
}
// A newly dated announcement may resolve an untouched recurring-festival reminder.
export async function refreshDiscoveredEventReview(db:DB,id:string,candidate:Record<string,any>){
 const col=collection(db),row=await col.findOne({id,section:'eventItems',status:'pending_review',deleted:{$ne:true}});
 if(!row||row.sample||row.authorId!=='system'||!row.history?.length||row.history.some(h=>h.by!=='system')||row.data.sourceVerified||accessLevel(row.data)!=='public'||!isCalendarDate(candidate.date)||candidate.discoveryNeedsVerification===true)return false;
 const recurring=row.authorName==='Sourced event announcement'&&!row.data.date&&!row.data.discoveryImported&&eventReferences.some(ref=>ref.reviewOnly&&eventReferenceMatches(ref,row)&&eventReferenceMatches(ref,{data:candidate}));
 const incomplete=row.authorName==='Automated event discovery'&&row.data.discoveryImported===true&&row.data.discoveryNeedsVerification===true&&sameDiscoveredEvent(candidate as {title:any;date:string;endDate?:string;sourceUrl:string},row);
 if(!recurring&&!incomplete)return false;
 const now=new Date().toISOString(),data={...row.data,date:candidate.date,endDate:candidate.endDate,sourceUrl:candidate.sourceUrl,sourceLabel:candidate.sourceLabel,sourceCheckedAt:candidate.sourceCheckedAt,sourceEvidence:candidate.sourceEvidence,sourceVerified:false,discoveryImported:true,discoveryNeedsVerification:false,discoveryReason:'dated',provisional:true,admissionNote:candidate.admissionNote,...(incomplete?{location:candidate.location,organizer:candidate.organizer}: {})};
 const result=await col.updateOne({id,revision:row.revision,status:'pending_review',deleted:{$ne:true}},{$set:{data,updatedAt:now,searchText:searchText(data,row.seoTitle,row.seoDescription)},$inc:{revision:1},$push:{history:{$each:[{at:now,by:'system',name:'Automated event discovery',action:'found stronger dated evidence for event review',status:'pending_review'}],$slice:-50}}});
 return result.modifiedCount===1;
}
// Public directory and catalogue references are deliberately separate from Hub commerce.
let marketplaceSync:Promise<void>|undefined;
export async function syncMarketplaceReferences(db:DB){
 if(!marketplaceSync)marketplaceSync=(async()=>{
  const col=collection(db),marker=db.collection('site_cms_control'),key='sourced-ife-marketplace-v1',name='Sourced marketplace reference';
  if(await marker.findOne({key,complete:true}))return;
  const existing=await col.find({section:{$in:['products','tours','businesses']}}).toArray();
  for(const ref of marketplaceReferences){
   // Even archived/deleted or manually drafted matches prevent re-insertion.
   if(existing.some(row=>marketplaceReferenceMatches(ref,row)))continue;
   const item=normalSeed(ref.section,ref.data,false,name,'',''),now=new Date().toISOString();
   item.sample=false;item.status='published';item.publishedAt=now;item.notify=false;
   item.history[0]={...item.history[0],action:'published sourced informational marketplace reference',status:'published'};
   try{await col.updateOne({id:item.id},{$setOnInsert:item},{upsert:true});}catch(e:any){if(e.code!==11000||!await col.findOne({id:item.id}))throw e;}
  }
  await marker.updateOne({key},{$set:{complete:true,completedAt:new Date()}},{upsert:true});
 })().catch(e=>{marketplaceSync=undefined;throw e;});
 await marketplaceSync;
}
// One-time sourced directory import. Existing profiles (including archived or
// deleted ones) remain authoritative; administrators control future changes.
let chiefSync:Promise<void>|undefined;
export async function syncChiefReferences(db:DB){
 if(!chiefSync)chiefSync=(async()=>{
  const col=collection(db),marker=db.collection('site_cms_control'),key='sourced-ife-chiefs-v1',name='Sourced traditional council reference';
  if(await marker.findOne({key,complete:true}))return;
  const existing=await col.find({section:'chiefs'}).toArray();
  for(let index=0;index<chiefReferences.length;index++){
   const ref=chiefReferences[index];
   if(existing.some(row=>chiefReferenceMatches(ref,row)))continue;
   const item=normalSeed('chiefs',chiefReferenceData(ref,index),false,name,'',''),now=new Date().toISOString();
   item.sample=false;item.status='published';item.publishedAt=now;item.notify=false;
   item.history[0]={...item.history[0],action:'published dated sourced chief or traditional office reference',status:'published'};
   try{await col.updateOne({id:item.id},{$setOnInsert:item},{upsert:true});}catch(e:any){if(e.code!==11000||!await col.findOne({id:item.id}))throw e;}
  }
  await marker.updateOne({key},{$set:{complete:true,completedAt:new Date()}},{upsert:true});
 })().catch(e=>{chiefSync=undefined;throw e;});
 await chiefSync;
}
// Separate migration for databases that already imported the chief profiles.
// Preserve edited photos, deliberately removed photos, non-public records, and
// existing CMS identity and publication metadata.
let chiefPhotoSync:Promise<void>|undefined;
export async function syncChiefPhotos(db:DB){
 if(!chiefPhotoSync)chiefPhotoSync=(async()=>{
  const col=collection(db),marker=db.collection('site_cms_control'),key='sourced-ife-chief-photos-v1';
  if(await marker.findOne({key,complete:true}))return;
  const existing=await col.find({section:'chiefs'}).toArray();
  for(const row of existing){
   const photo=chiefPhotoForExistingRecord(row);
   if(!photo||accessLevel(row.data)!=='public')continue;
   const data={...row.data,...photo},now=new Date().toISOString();
   const result=await col.updateOne({id:row.id,revision:row.revision,status:'published',deleted:{$ne:true}},{$set:{data,updatedAt:now,searchText:searchText(data,row.seoTitle,row.seoDescription)},$inc:{revision:1},$push:{history:{$each:[{at:now,by:'system',name:'Sourced chief photo reference',action:'added attributed publisher-hosted photograph',status:'published'}],$slice:-50}}});
   if(!result.modifiedCount)throw new Error('Chief profile changed during photo migration; retry on next CMS request.');
  }
  await marker.updateOne({key},{$set:{complete:true,completedAt:new Date()}},{upsert:true});
 })().catch(e=>{chiefPhotoSync=undefined;throw e;});
 await chiefPhotoSync;
}
// Import attributed archival summaries into already-initialised installations.
let palaceStatementSync:Promise<void>|undefined;
export async function syncPalaceStatementReferences(db:DB){
 if(!palaceStatementSync)palaceStatementSync=(async()=>{
  const col=collection(db),marker=db.collection('site_cms_control'),key='sourced-palace-statements-v1',name='Sourced palace statement archive';
  if(await marker.findOne({key,complete:true}))return;
  const existing=await col.find({section:'palaceStatements'}).toArray();
  for(const ref of palaceStatementReferences){
   if(existing.some(row=>palaceStatementReferenceMatches(ref,row)))continue;
   const item=normalSeed('palaceStatements',ref,false,name,'',''),now=new Date().toISOString();
   item.sample=false;item.status='published';item.publishedAt=now;item.notify=false;
   item.history[0]={...item.history[0],action:'published attributed archival summary of publicly reported palace statement',status:'published'};
   try{await col.updateOne({id:item.id},{$setOnInsert:item},{upsert:true});}catch(e:any){if(e.code!==11000||!await col.findOne({id:item.id}))throw e;}
  }
  await marker.updateOne({key},{$set:{complete:true,completedAt:new Date()}},{upsert:true});
 })().catch(e=>{palaceStatementSync=undefined;throw e;});
 await palaceStatementSync;
}
let showcaseSync:Promise<void>|undefined;
export async function syncIfeShowcase(db:DB){
 if(!showcaseSync)showcaseSync=(async()=>{
  const col=collection(db),marker=db.collection('site_cms_control'),key='ife-showcase-v1',name='Sourced Ife showcase';
  if(await marker.findOne({key,complete:true}))return;
  for(const [section,refs] of Object.entries(ifeShowcaseReferences)){
   const existing=await col.find({section}).toArray();
   for(const ref of refs){
    if(existing.some(row=>ifeShowcaseMatches(section,ref,row)))continue;
    const item=normalSeed(section,ref,false,name,'',''),now=new Date().toISOString();
    item.sample=false;item.status='published';item.publishedAt=now;item.notify=false;
    item.history[0]={...item.history[0],action:'published attributed public-source reference',status:'published'};
    try{await col.updateOne({id:item.id},{$setOnInsert:item},{upsert:true});}catch(e:any){if(e.code!==11000||!await col.findOne({id:item.id}))throw e;}
   }
  }
  await marker.updateOne({key},{$set:{complete:true,completedAt:new Date()}},{upsert:true});
 })().catch(e=>{showcaseSync=undefined;throw e;});
 await showcaseSync;
}
// Separate migration for installations where the existing showcase migration is already complete.
let palaceDepartmentSync:Promise<void>|undefined;
export async function syncPalaceDepartments(db:DB){
 if(!palaceDepartmentSync)palaceDepartmentSync=(async()=>{
  const col=collection(db),marker=db.collection('site_cms_control'),key='palace-departments-v1',name='Administrator-supplied palace directory';
  if(await marker.findOne({key,complete:true}))return;
  const existing=await col.find({section:'palaceDepartments'}).toArray();
  for(const ref of palaceDepartmentReferences){
   if(existing.some(row=>palaceDepartmentMatches(ref,row)))continue;
   const item=normalSeed('palaceDepartments',ref,false,name,'',''),now=new Date().toISOString();
   item.sample=false;item.status='published';item.publishedAt=now;item.notify=false;
   item.history[0]={...item.history[0],action:'published supplied department directory entry',status:'published'};
   try{await col.updateOne({id:item.id},{$setOnInsert:item},{upsert:true});}catch(e:any){if(e.code!==11000||!await col.findOne({id:item.id}))throw e;}
  }
  await marker.updateOne({key},{$set:{complete:true,completedAt:new Date()}},{upsert:true});
 })().catch(e=>{palaceDepartmentSync=undefined;throw e;});
 await palaceDepartmentSync;
}
let oauthcReleaseSync:Promise<void>|undefined;
export async function syncOauthcRelease(db:DB){
 if(!oauthcReleaseSync)oauthcReleaseSync=(async()=>{
  const col=collection(db),marker=db.collection('site_cms_control'),key='ooni-oauthc-release-2026-12-29-v1',id='ooniNews:'+oauthcRelease.id;
  if(await marker.findOne({key,complete:true}))return;
  // Include archived/deleted entries to preserve administrator decisions.
  const existing=await col.find({section:'ooniNews'}).toArray();
  if(!existing.some(row=>row.id===id||row.slug===oauthcReleaseSlug||slugify(itemTitle(row.data))===slugify(itemTitle(oauthcRelease)))){
   const media=await seedOauthcReleaseMedia(db,id);
   const item=normalSeed('ooniNews',{...oauthcRelease,image:media[0].url},false,'Supplied Palace press release','','2026-12-29T00:00:00.000Z');
   item.slug=oauthcReleaseSlug;item.status='published';item.sample=false;item.notify=false;item.publishedAt='2026-12-29T00:00:00.000Z';item.media=media;
   item.history[0]={...item.history[0],action:'published administrator-supplied signed statement',status:'published'};
   try{await col.updateOne({id},{$setOnInsert:item},{upsert:true});}catch(e:any){if(e.code!==11000||!await col.findOne({id}))throw e;}
  }
  await marker.updateOne({key},{$set:{complete:true,completedAt:new Date()}},{upsert:true});
 })().catch(e=>{oauthcReleaseSync=undefined;throw e;});
 await oauthcReleaseSync;
}
export async function cmsDatabase(){const db=await database();await syncCms(db);await syncQuarterLocations(db);await syncRoyalLineage(db);await syncSacredLandmarks(db);await syncEventReferences(db);await syncEventPhotos(db);await syncHeritageReferences(db);await syncMarketplaceReferences(db);await syncChiefReferences(db);await syncChiefPhotos(db);await syncPalaceStatementReferences(db);await syncIfeShowcase(db);await syncPalaceDepartments(db);await syncOauthcRelease(db);return db;}
export async function publishDue(db:DB){
 const now=new Date().toISOString(),due=await collection(db).find({status:'scheduled',deleted:{$ne:true},scheduledAt:{$lte:now}}).sort({scheduledAt:1}).limit(100).toArray();let published=0;
 for(const row of due){
  if(row.sample){await moveSampleToReview(db,row);continue;}
  const canNotify=row.notify&&!row.sample&&accessLevel(row.data)==='public'&&['newsItems','palaceStatements'].includes(row.section);
  const result=await collection(db).updateOne({id:row.id,revision:row.revision,status:'scheduled'},{$set:{status:'published',publishedAt:now,updatedAt:now,publication:randomUUID(),notifyState:canNotify?'pending':undefined,notifyCursor:''},$inc:{revision:1},$push:{history:{$each:[{at:now,by:'system',name:'Scheduler',action:'scheduled publication',status:'published'}],$slice:-50}},$unset:{scheduledAt:''}});
  published+=result.modifiedCount;
 }
 return published;
}
export function canReadCms(row:CmsItem,actor?:UserPublic|null){return (row.section!=='heritageItems'||['public','members','restricted'].includes(row.data.access))&&cmsVisible(row,actor?.membershipStatus==='APPROVED');}
function normalizeCmsItem<T extends CmsItem>(row:T):T{
 return {...row,data:normalizeCmsEditorial(row.data),seoTitle:normalizeRoyalHonorific(row.seoTitle||''),seoDescription:normalizeRoyalHonorific(row.seoDescription||''),richText:Object.fromEntries(Object.entries(row.richText||{}).map(([key,html])=>[key,sanitizeRichText(html)]))};
}
export function cmsPublicData(row:CmsItem):Record<string,any>{
 row=normalizeCmsItem(row);
 const data={...row.data};
 if(row.section==='newsItems')data.featuredMediaId=featuredNewsMedia(data,row.media)?.id||'';
 for(const k of ['consentGiver','consentForm','contributorId','rejectionReason','sourceEvidence','discoveryImported','discoveryNeedsVerification','discoveryReason','sourceVerified','rsvps','broadcastLogs','createdBy','ownerName','email'])delete data[k];
 if(publicationStatusSections.includes(row.section))data.status='published';
 if(row.section==='vendors')delete data.phone;
 return {...data,cmsSlug:row.slug,cmsFeatured:row.featured,cmsMedia:row.media||[],cmsRichText:row.richText||{},cmsAuthor:normalizeRoyalHonorific(row.authorId==='system'?(typeof data.author==='string'&&data.author?data.author:'Community archive'):(row.authorName||'')),cmsPublishedAt:row.publishedAt};
}
export async function publicCmsContent(actor?:UserPublic|null){
 const db=await cmsDatabase();await publishDue(db);
 const rows=await collection(db).find({status:'published',sample:{$ne:true},deleted:{$ne:true}}).sort({publishedAt:-1}).toArray();
 const categories=rows.some(r=>r.section==='businesses'&&r.data.categoryId)?await listBusinessCategories():[];
 for(const row of rows)if(row.section==='businesses'){const c=categories.find(c=>c.id===row.data.categoryId);if(c)row.data.category=c.name;}
 const featuredControl=await db.collection('site_cms_control').findOne({key:'homepage_featured_order'});
 const featuredIds=Array.isArray(featuredControl?.ids)?featuredControl!.ids as string[]:[];
 return Object.fromEntries(Object.keys(contentTemplates).map(section=>[section,rows.filter(x=>x.section===section&&canReadCms(x,actor)).sort((a,b)=>section==='royalLineage'?compareRoyalProfiles(a.data,b.data):(section==='chiefs'||section==='palaceDepartments')?Number(a.data.order||0)-Number(b.data.order||0):section==='palaceStatements'?String(b.data.date||'').localeCompare(String(a.data.date||'')):0).map((row):Record<string,any>=>({...cmsPublicData(row),cmsHomepageOrder:featuredIds.includes(row.id)?featuredIds.indexOf(row.id):9999}))]));
}
export async function publicCmsArticle(slug:string,actor?:UserPublic|null){
 const db=await cmsDatabase();await publishDue(db);
 const row=await collection(db).findOne({slug,status:'published',sample:{$ne:true},deleted:{$ne:true}});
 if(row?.section==='businesses'&&row.data.categoryId){const c=(await listBusinessCategories()).find(c=>c.id===row.data.categoryId);if(c)row.data.category=c.name;}
 return row&&canReadCms(row,actor)?normalizeCmsItem(row):null;
}
export async function listCms(params:URLSearchParams,actor?:UserPublic){
 if(actor&&!hasCmsAccess(actor.role,actor.roles))throw new HttpError(403,'Content management access required.');
 const db=await cmsDatabase();await publishDue(db);
 const query:Record<string,any>={deleted:{$ne:true}},section=params.get('section')||'',status=params.get('status')||'',q=text(params.get('q'),120);
 const authorOnly=!!actor&&!hasCmsAdminAccess(actor.role,actor.roles);
 if(authorOnly&&section&&!newsAuthorSections.includes(section))throw new HttpError(403,'This section is not available to news authors.');
 if(section&&validSection(section))query.section=section;else if(authorOnly)query.section={$in:newsAuthorSections};
 // An author-only account sees its own records, not other unpublished editorial material.
 if(authorOnly||actor&&section&&canManageCmsSection(actor.role,section,actor.roles)&&!canPublishCmsSection(actor.role,section,actor.roles))query.authorId=actor!.id;
 if(cmsStatuses.includes(status as CmsStatus))query.status=status;
 if(section==='eventItems'&&status==='needs_verification'){query.status='pending_review';query['data.discoveryImported']=true;query['data.discoveryNeedsVerification']=true;}
 const id=text(params.get('id'),180);if(id)query.id=id;
 if(q)query.searchText={$regex:escapeRegex(q),$options:'i'};
 const page=Math.max(1,Math.min(10000,Math.floor(Number(params.get('page'))||1))),limit=20;
 const [items,total,counts]=await Promise.all([collection(db).find(query,{projection:{_id:0,searchText:0}}).sort({updatedAt:-1,id:1}).skip((page-1)*limit).limit(limit).toArray(),collection(db).countDocuments(query),collection(db).aggregate([{$match:{deleted:{$ne:true},...(authorOnly?{section:{$in:newsAuthorSections},authorId:actor!.id}:{})}},{$group:{_id:'$section',count:{$sum:1}}}]).toArray()]);
 return {items:items.map(normalizeCmsItem),total,page,limit,counts:Object.fromEntries(counts.map(c=>[c._id,c.count])),sections:authorOnly?Object.fromEntries(newsAuthorSections.map(key=>[key,sectionLabels[key]])):sectionLabels};
}
function cleanValue(value:any,depth=0):any{
 if(depth>6)throw new HttpError(400,'Content nesting is too deep.');
 if(typeof value==='string'){if(value.length>30000)throw new HttpError(400,'A text field is too long.');return value;}
 if(typeof value==='number'){if(!Number.isFinite(value))throw new HttpError(400,'Use a valid number.');return value;}
 if(typeof value==='boolean'||value===null)return value;
 if(Array.isArray(value)){if(value.length>100)throw new HttpError(400,'Too many list entries.');return value.map(v=>cleanValue(v,depth+1));}
 if(value&&typeof value==='object'){const out:Record<string,any>={};for(const [k,v] of Object.entries(value)){if(!/^[a-zA-Z][a-zA-Z0-9_]{0,79}$/.test(k)||['constructor','prototype','__proto__'].includes(k))throw new HttpError(400,'Invalid field name.');out[k]=cleanValue(v,depth+1);}return out;}
 throw new HttpError(400,'Invalid content field.');
}
function shape(template:any,value:any,path:string):any{
 if(value===undefined)return structuredClone(template);
 if(template===null||template===undefined)return cleanValue(value);
 if(Array.isArray(template)){
  if(!Array.isArray(value))throw new HttpError(400,'Use a list for '+path);
  return cleanValue(value);
 }
 if(typeof template==='object'){
  if(!value||typeof value!=='object'||Array.isArray(value))throw new HttpError(400,'Invalid field '+path);
  const out:Record<string,any>={};for(const k of Object.keys(template))out[k]=shape(template[k],value[k],path+'.'+k);return out;
 }
 if(typeof template!==typeof value)throw new HttpError(400,'Invalid field '+path);
 if(typeof value==='string'&&/(?:^|\.)(?:image|src|audioUrl|videoUrl|url|thumbnail|cover|beforeImage|afterImage|panoramaUrl|heroVideoUrl|virtualTourUrl|documentaryUrl|pronunciationAudioUrl|pronunciationAudioUrlYo|descriptionSource|mapReferenceSource|sourceUrl|contactUrl|additionalSourceUrl|imageSourceUrl|imageLicenseUrl)$/i.test(path)&&value&&!safeMediaUrl(value))throw new HttpError(400,'Use HTTPS or a local media URL.');
 return cleanValue(value);
}
async function getMedia(db:DB,actor:UserPublic,id:string,raw:any,old?:Stored,newsOnly=false):Promise<CmsMedia[]>{
 if(!Array.isArray(raw)||raw.length>12)throw new HttpError(400,'Attach up to 12 images, audio files or videos.');
 const result:CmsMedia[]=[];
 for(const mid of raw){
  if(typeof mid!=='string'||result.some(m=>m.id===mid))throw new HttpError(400,'Invalid attachment.');
  const owner=await db.collection('hub_media').findOne({id:mid,scope:'cms',state:'ready'});
  if(!owner||owner.recordId&&owner.recordId!=='cms:'+id||owner.ownerId!==actor.id&&!old?.media.some(m=>m.id===mid))throw new HttpError(403,'Attachment unavailable.');
  if(newsOnly&&!/^(image|video)\//.test(owner.mime))throw new HttpError(400,'News attachments must be images or videos.');
  const linked=await db.collection('hub_media').updateOne({id:mid,scope:'cms',$or:[{recordId:{$exists:false}},{recordId:'cms:'+id}]},{$set:{recordId:'cms:'+id}});
  if(!linked.matchedCount)throw new HttpError(409,'Attachment already linked.');
  result.push({id:mid,name:owner.name,mime:owner.mime,size:owner.size,url:'/api/hub/media/'+mid});
 }
 return result;
}
const needsVenueCheck=(data:Record<string,any>)=>['location_unconfirmed','location_date_unconfirmed'].includes(data.discoveryReason);
const verifiedVenue=(data:Record<string,any>)=>{const venue=asText(data.location).trim();return !!venue&&!/to confirm|to be confirmed|unconfirmed|unknown|tbc/i.test(venue);};
function validateOoniGalleryMedia(data:Record<string,any>,media:CmsMedia[]){
  const kind=data.type==='video'?'video/':'image/',url=data.type==='video'?data.videoUrl:data.src;
  if(!safeMediaUrl(url)&&!media.some(m=>m.mime.startsWith(kind)))throw new HttpError(400,'Attach or link an authorised photo or video before publishing.');
  if(url&&/^https:\/\//i.test(url)&&(!data.imageCredit||!/^https:\/\//i.test(data.imageSourceUrl||'')||!/^https:\/\//i.test(data.imageLicenseUrl||'')))throw new HttpError(400,'Provide the media credit, original source and reuse licence for external media.');
 }
function validatePublication(section:string,data:Record<string,any>,sample:boolean,confirmed:boolean){
 if(section==='palaceDepartments'&&(!asText(data.head).trim()||!asText(data.supportingStaff).trim()))throw new HttpError(400,'Enter the department head and supporting staff before publication.');
 if(section==='ooniNews'&&data.sourceType==='palace_release'&&(!asText(data.releaseSignedBy).trim()||!asText(data.sourceLabel).trim()||data.sourceUrl&&(!/^https:\/\//i.test(data.sourceUrl)||!safeMediaUrl(data.sourceUrl))))throw new HttpError(400,'Enter the signatory and source label for the supplied Palace press release; use a public HTTPS URL if available.');
 if(['agboles','prominentPeople','ooniNews','isoroPriests','emese'].includes(section)&&!(section==='ooniNews'&&data.sourceType==='palace_release')&&(!/^https:\/\//i.test(data.sourceUrl||'')||!safeMediaUrl(data.sourceUrl)||!data.sourceLabel))throw new HttpError(400,'Provide a credible public HTTPS source and source label before publication.');
 if(section==='ooniNews'&&(!isCalendarDate(data.date)||!data.publisher))throw new HttpError(400,'Enter the news publication date and publisher.');
 if(section==='ooniGallery'&&data.date&&!isCalendarDate(data.date))throw new HttpError(400,'Enter a valid photograph or video date, or leave it blank if unknown.');
 if(section==='ooniGallery'&&!['photo','video'].includes(data.type))throw new HttpError(400,'Choose photo or video.');
 if(section==='agboles'&&data.quarter&&!(traditionalQuarters as readonly string[]).includes(data.quarter))throw new HttpError(400,'Select a valid quarter or leave it unspecified.');
 if(section==='eventItems'&&data.homepageTheme&&(data.categoryKey!=='festival'||data.provisional||!isCalendarDate(data.date)||data.endDate&&(!isCalendarDate(data.endDate)||data.endDate<data.date)))throw new HttpError(400,'Homepage festival themes require confirmed festival dates.');
 if(section==='eventItems'&&data.heroVideoUrl&&!safeHeroVideo(data.heroVideoUrl))throw new HttpError(400,'Use an uploaded MP4/WebM video or a secure direct video URL.');
 if(section==='galleryItems'&&data.homepageBackground&&(data.type!=='video'||!safeHeroVideo(data.videoUrl||data.src)))throw new HttpError(400,'Choose a published gallery video with an uploaded or direct MP4/WebM source for the homepage film.');
 if(section==='landmarks'&&Array.isArray(data.hotspots)&&data.hotspots.length&&(data.hotspots.length>20||imageHotspots(data.hotspots).length!==data.hotspots.length||!safeMediaUrl(data.panoramaUrl)))throw new HttpError(400,'Add a panorama and up to 20 complete hotspots using coordinates from 0 to 100.');
 if(['products','tours','businesses'].includes(section)&&data.referenceOnly&&(!/^https:\/\//i.test(data.sourceUrl||'')||!data.sourceLabel||data.contactUrl&&!/^https:\/\//i.test(data.contactUrl)))throw new HttpError(400,'Informational marketplace listings need a public HTTPS source and source label.');
 if(sample&&!confirmed)throw new HttpError(400,'Review and correct the imported content, then confirm review before publishing.');
 if(section==='eventItems'&&data.discoveryImported===true&&(!data.sourceVerified||!data.sourceUrl||!/^https:\/\//i.test(data.sourceUrl)||!isCalendarDate(data.date)))throw new HttpError(400,'Verify the discovered event against its source and confirm its exact date before publishing.');
 if(section==='eventItems'&&data.discoveryImported===true&&needsVenueCheck(data)&&!verifiedVenue(data))throw new HttpError(400,'Enter the verified local event venue before publishing.');
 if(section==='heritageItems'&&data.consentStatus==='public_reference'&&(!/^https:\/\//i.test(data.sourceUrl||'')||!data.sourceLabel))throw new HttpError(400,'Provide the public cultural reference URL and source label.');
 if(section==='heritageItems'&&data.consentStatus==='public_reference'&&(['audio','video'].includes(data.mediaType)||data.audioUrl||data.videoUrl||data.pronunciationAudioUrl||data.pronunciationAudioUrlYo||data.documentaryUrl))throw new HttpError(400,'Recordings require documented contributor consent instead of public-reference status.');
 if(section==='eventItems'&&data.sourceCheckedAt&&!isCalendarDate(data.date))throw new HttpError(400,'Confirm the event date before publishing this sourced listing.');
 if(section==='heritageItems'&&!['public','members','restricted'].includes(data.access))throw new HttpError(400,'Choose an access level for heritage content.');
 if(itemTitle({...data,id:''})==='Untitled'||!itemTitle({...data,id:''}).trim())throw new HttpError(400,'Enter a title or name before publication.');
 if(section==='heritageItems'&&(['audio','video'].includes(data.mediaType)||data.audioUrl||data.videoUrl||data.pronunciationAudioUrl||data.pronunciationAudioUrlYo||data.documentaryUrl)&&(!data.consentGiver||!data.consentForm))throw new HttpError(400,'Record contributor consent before publishing recordings.');
}
export async function saveCms(actor:UserPublic,body:any){
 const db=await cmsDatabase(),col=collection(db),now=new Date().toISOString(),section=text(body?.section,50),op=body?.operation;
 if(!validSection(section)||!['create','update','delete'].includes(op))throw new HttpError(400,'Invalid content operation.');
 if(!canManageCmsSection(actor.role,section,actor.roles))throw new HttpError(403,'You do not have permission to edit this content section.');
 const old=op==='create'?undefined:await col.findOne({id:text(body.id,150),section,deleted:{$ne:true}});
 if(op!=='create'&&(!old||old.revision!==body.revision))throw new HttpError(409,'Record changed or no longer exists. Reload before editing.');
 const mayPublish=canPublishCmsSection(actor.role,section,actor.roles);
 if(!mayPublish&&old&&!canEditCmsRecord(actor.role,actor.roles,actor.id,old))throw new HttpError(403,'Only your own unpublished records may be edited or deleted. An administrator must change published content.');
 if(op==='delete'&&old){
  const result=await col.updateOne({id:old.id,revision:old.revision},{$set:{deleted:true,status:'archived',updatedAt:now,notify:false},$unset:{scheduledAt:'',notifyState:''},$inc:{revision:1},$push:{history:{$each:[{at:now,by:actor.id,name:actor.name,action:'deleted',status:'archived'}],$slice:-50}}});
  if(!result.modifiedCount)throw new HttpError(409,'Record changed.');return {ok:true};
 }
 const status=body.status as CmsStatus;
 if(!cmsStatuses.includes(status))throw new HttpError(400,'Invalid publication status.');
 if(!mayPublish&&(!['draft','pending_review'].includes(status)||body.featured===true||body.notify===true||body.scheduledAt))throw new HttpError(403,'News authors may save drafts or submit for administrator approval, not publish, schedule, feature or broadcast.');
 const id=old?.id||randomUUID(),template={...old?.data,...contentTemplates[section]};
 if(!body.data||typeof body.data!=='object'||Array.isArray(body.data))throw new HttpError(400,'Complete the content fields.');
 const data:Record<string,any>={};
 for(const key of Object.keys(template)){
  if(['id','createdBy','rsvps','broadcastLogs','contributorId','rejectionReason','discoveryImported','discoveryNeedsVerification','discoveryReason'].includes(key)){if(old?.data[key]!==undefined)data[key]=old.data[key];continue;}
  if(key==='status'&&publicationStatusSections.includes(section))continue;
  data[key]=shape(template[key],body.data[key],key);
 }
 if(section==='products'){
  if(body.data.quarter===undefined&&old?.data.quarter!==undefined)data.quarter=old.data.quarter;
  if(body.data.location===undefined&&old?.data.location!==undefined)data.location=old.data.location;
  if(data.quarter&&!(traditionalQuarters as readonly string[]).includes(data.quarter))throw new HttpError(400,'Select a valid traditional quarter or leave it unspecified.');
 }
 data.id=old?.data.id||id;
 if((linkedCmsKinds[section]||section==='eventItems')&&body.data.liveRecordId===undefined&&old?.data.liveRecordId)data.liveRecordId=old.data.liveRecordId;
 if((linkedCmsKinds[section]||section==='eventItems')&&data.liveRecordId){
  const linked=await db.collection('hub_records').findOne({id:data.liveRecordId,kind:section==='eventItems'?{$in:['festival-event','community-event','townhall']}:linkedCmsKinds[section],...(section==='eventItems'?{'fields.eventRef':{$exists:false}}:{}),status:'approved',sample:{$ne:true},deleted:{$ne:true},internal:{$ne:true},interview:{$ne:true},'fields.internal':{$ne:true},'fields.interview':{$ne:true},'fields.visibility':{$in:[null,'','public']}});
  // Preserve an existing link if the listing was taken down; do not silently transfer its identity.
  if(!linked&&data.liveRecordId!==old?.data.liveRecordId)throw new HttpError(400,'Select an approved public live listing of the matching kind.');
 }
 if(['businesses','landmarks','quarters'].includes(section)&&data.coordinates){const {lat,lng}=data.coordinates;if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>85.05112878||Math.abs(lng)>180)throw new HttpError(400,'Enter valid map coordinates or leave both at zero.');}
 if(section==='eventItems'&&data.endDate&&(!isCalendarDate(data.date)||!isCalendarDate(data.endDate)||data.endDate<data.date))throw new HttpError(400,'Event end date must be on or after the start date.');
 if(section==='royalLineage'&&(!Number.isInteger(data.successionNumber)||data.successionNumber<0||data.successionNumber>51))throw new HttpError(400,'Enter a succession number between 1 and 51, or 0 if unknown.');
 if(section==='developmentProjects'&&(!Number.isFinite(data.completionPercent)||data.completionPercent<0||data.completionPercent>100))throw new HttpError(400,'Physical completion must be between 0 and 100 percent.');
 if(section==='businesses'){const c=(await listBusinessCategories()).find(c=>c.id===data.categoryId);if(c)data.category=c.name;else if(!old||data.categoryId||!old.data.category?.en)throw new HttpError(400,'Select a local business category.');else data.category=old.data.category;if(status==='published'||status==='scheduled')data.approved=true;}
 const richText:Record<string,string>={};
 for(const [path,value] of Object.entries(body.richText||{})){
  const [field,lang,...extra]=path.split('.');
  if(extra.length||!['body','description','textContent','bio','responsibilities'].includes(field)||!['en','yo'].includes(lang)||!data[field]||typeof data[field][lang]!=='string')continue;
  const html=sanitizeRichText(value);richText[path]=html;data[field][lang]=plainText(html);
 }
 Object.assign(data,normalizeCmsEditorial(data));
 if(section==='eventItems'&&data.discoveryImported&&data.sourceVerified){
  if(!isCalendarDate(data.date)||!data.sourceUrl||!/^https:\/\//i.test(data.sourceUrl)||needsVenueCheck(data)&&!verifiedVenue(data))throw new HttpError(400,'Confirm the source, exact date and required venue before marking this event verified.');
  if(data.discoveryNeedsVerification)data.discoveryNeedsVerification=false;
 }
 if(JSON.stringify({data,richText}).length>300000)throw new HttpError(400,'Content exceeds the size limit.');
 if(status==='published'||status==='scheduled')validatePublication(section,data,old?.sample===true,body.confirmReviewed===true);
 const slug=slugify(text(body.slug,100)||itemTitle(data)+'-'+id.slice(-8));
 if(await col.findOne({slug,id:{$ne:id}}))throw new HttpError(409,'This URL slug is already used.');
 let scheduledAt:string|undefined;
 if(status==='scheduled'){
  const value=new Date(body.scheduledAt);if(!Number.isFinite(+value)||+value<=Date.now())throw new HttpError(400,'Select a future publication time.');scheduledAt=value.toISOString();
 }
 if(section==='newsItems'&&data.featuredMediaId&&(!Array.isArray(body.mediaIds)||!body.mediaIds.includes(data.featuredMediaId)))throw new HttpError(400,'Featured media must be an attached image or video.');
 const media=await getMedia(db,actor,id,body.mediaIds||[],old||undefined,section==='newsItems');
 if(section==='newsItems'){const main=featuredNewsMedia(data,media);data.featuredMediaId=main?.id||'';if(main?.mime.startsWith('image/'))data.image=main.url;else if(main&&media.some(m=>m.url===data.image))data.image='';}
 // Unlinked or non-CMS media routes cannot be introduced through a string field.
 const serialized=JSON.stringify(data);
 for(const match of Array.from(serialized.matchAll(/\/api\/hub\/media\/([a-z0-9-]+)/gi)))if(!media.some(m=>m.id===match[1]))throw new HttpError(400,'Upload or attach referenced media to this item.');
 if(section==='ooniGallery'&&(status==='published'||status==='scheduled'))validateOoniGalleryMedia(data,media);
 const sample=old?.sample===true&&body.confirmReviewed!==true;
 const notify=body.notify===true&&!sample&&accessLevel(data)==='public'&&['newsItems','palaceStatements'].includes(section);
 const freshPublication=status==='published'&&old?.status!=='published';
 const history=[...(old?.history||[]),{at:now,by:actor.id,name:actor.name,action:op==='create'?'created':old?.status===status?'edited':'status changed',status}].slice(-50);
 const item:Stored={id,section,data,status,slug,seoTitle:normalizeRoyalHonorific(text(body.seoTitle,160)).slice(0,160),seoDescription:normalizeRoyalHonorific(text(body.seoDescription,320)).slice(0,320),featured:body.featured===true,sample,richText,media,createdAt:old?.createdAt||now,updatedAt:now,authorId:old?.authorId&&old.authorId!=='system'?old.authorId:actor.id,authorName:old?.authorId&&old.authorId!=='system'?old.authorName:actor.name,revision:(old?.revision||0)+1,history,notify,searchText:searchText(data,normalizeRoyalHonorific(text(body.seoTitle,160)).slice(0,160),normalizeRoyalHonorific(text(body.seoDescription,320)).slice(0,320))};
 if(scheduledAt)item.scheduledAt=scheduledAt;
 if(status==='published'){item.publishedAt=freshPublication?now:old?.publishedAt||now;item.publication=freshPublication?randomUUID():old?.publication||randomUUID();if(freshPublication&&notify){item.notifyState='pending';item.notifyCursor='';}else if(!freshPublication&&notify&&old?.notifyState){item.notifyState=old.notifyState;item.notifyCursor=old.notifyCursor;}}
 try{
  if(old){const result=await col.replaceOne({id,revision:old.revision},item);if(!result.modifiedCount)throw new HttpError(409,'Record changed. Reload before editing.');}
  else await col.insertOne(item);
 }catch(e:any){if(e.code===11000)throw new HttpError(409,'Slug already exists.');throw e;}
 if(item.status==='pending_review'){
  const {notifyApproval}=await import('./approval-alerts');
  await notifyApproval(db,actor,{target:{type:'cms',id,section},label:'Website content — '+sectionLabels[section],roles:palaceEditorialSections.includes(section)?['SUPER_ADMIN','PALACE_ADMIN']:['SUPER_ADMIN','PALACE_ADMIN','UNION_OFFICER'],revision:String(item.revision)});
 }
 return {ok:true,item};
}
// Only the explicitly selected shared fields are patched; existing content, rich text,
// media, author, slug, SEO details and unrelated metadata never round-trip via the client.
export async function bulkEditCms(actor:UserPublic,body:any){
 if(!hasCmsAdminAccess(actor.role,actor.roles))throw new HttpError(403,'You do not have permission.');
 const section=text(body?.section,50);
 if(!validSection(section))throw new HttpError(400,'Select a valid section.');
 if(!canPublishCmsSection(actor.role,section,actor.roles))throw new HttpError(403,'Bulk updates require editorial administrator permission.');
 if(!Array.isArray(body.items)||!body.items.length||body.items.length>CMS_BULK_LIMIT)throw new HttpError(400,'Select 1–'+CMS_BULK_LIMIT+' records.');
 const ids=new Set<string>();
 const items:{id:string;revision:number}[]=body.items.map((item:any)=>{
  if(typeof item?.id!=='string'||!item.id||item.id.length>150||ids.has(item.id)||!Number.isSafeInteger(item.revision)||item.revision<1)throw new HttpError(400,'Invalid or duplicate selected record.');
  ids.add(item.id);return {id:item.id,revision:item.revision};
 });
 const raw=body.changes;
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||!Object.keys(raw).length||Object.keys(raw).some(k=>!['status','scheduledAt','featured','category','date','urgent'].includes(k)))throw new HttpError(400,'Choose valid bulk changes.');
 const changes=raw as CmsBulkChanges;
 const categoryField=bulkCategoryField(section),dateField=bulkDateField(section);
 if(changes.status!==undefined&&!cmsStatuses.includes(changes.status))throw new HttpError(400,'Invalid publication status.');
 if(changes.featured!==undefined&&typeof changes.featured!=='boolean')throw new HttpError(400,'Invalid featured selection.');
 if(changes.urgent!==undefined&&(!bulkUrgentField(section)||typeof changes.urgent!=='boolean'))throw new HttpError(400,'Urgency is not available for this section.');
 let scheduledAt:string|undefined;
 if(changes.status==='scheduled'){
  if(typeof changes.scheduledAt!=='string')throw new HttpError(400,'Select a future publication time.');
  const date=new Date(changes.scheduledAt);if(!Number.isFinite(+date)||+date<=Date.now())throw new HttpError(400,'Select a future publication time.');
  scheduledAt=date.toISOString();
 }else if(changes.scheduledAt!==undefined)throw new HttpError(400,'Choose Scheduled before changing publication time.');
 if(changes.date!==undefined){
  if(!dateField||typeof changes.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(changes.date))throw new HttpError(400,'Select a valid content date.');
  const date=new Date(changes.date+'T00:00:00Z');if(!Number.isFinite(+date)||date.toISOString().slice(0,10)!==changes.date)throw new HttpError(400,'Select a valid content date.');
 }
 let businessCategory:Awaited<ReturnType<typeof listBusinessCategories>>[number]|undefined;
 const businessCategories=section==='businesses'&&(changes.category!==undefined||changes.status==='published'||changes.status==='scheduled')?await listBusinessCategories():[];
 if(changes.category!==undefined){
  if(!categoryField||typeof changes.category!=='string'||!changes.category)throw new HttpError(400,'Category is not available for this section.');
  if(section==='businesses'){
   businessCategory=businessCategories.find(c=>c.id===changes.category);
   if(!businessCategory)throw new HttpError(400,'Select an available business category.');
  }else if(!enumFields[section+'.'+categoryField]?.includes(changes.category))throw new HttpError(400,'Select an available category.');
 }
 const db=await cmsDatabase(),col=collection(db),results:CmsBulkResult[]=[];
 let notifyPending=false;
 for(const target of items){
  let title=target.id;
  try{
   const row=await col.findOne({id:target.id,section,deleted:{$ne:true}});
   if(!row)throw new HttpError(409,'Record is no longer available in this section.');
   title=itemTitle(row.data);
   if(row.revision!==target.revision)throw new HttpError(409,'Record changed. Refresh and select it again.');
   const status=changes.status??row.status,now=new Date().toISOString(),data={...row.data};
   if(changes.category!==undefined&&categoryField){
    data[categoryField]=changes.category;
    if(businessCategory)data.category=businessCategory.name;
    const bilingual=bulkCategoryLabel(section,changes.category);
    if(bilingual&&row.data[categoryField]!==changes.category)data[bilingual.field]=bilingual.name;
   }
   if(section==='eventItems'&&data.discoveryImported&&changes.date!==undefined&&changes.date!==data.date)throw new HttpError(400,'Edit and verify the source and date of a discovered event individually.');
   if(changes.date!==undefined&&dateField)data[dateField]=changes.date;
   if(section==='eventItems'&&data.endDate&&(!isCalendarDate(data.date)||!isCalendarDate(data.endDate)||data.endDate<data.date))throw new HttpError(400,'Event end date must be on or after the start date.');
   if(changes.urgent!==undefined)data.urgent=changes.urgent;
   const publishing=changes.status==='published'||changes.status==='scheduled';
   if(publishing){
    validatePublication(section,data,row.sample===true,body.confirmReviewed===true);
    if(section==='ooniGallery')validateOoniGalleryMedia(data,row.media||[]);
    if(section==='businesses'){
     if(!businessCategory&&!data.categoryId&&!data.category?.en)throw new HttpError(400,'Select a local business category.');
     if(data.categoryId&&!businessCategory&&!businessCategories.some(c=>c.id===data.categoryId))throw new HttpError(400,'Select an available business category.');
     data.approved=true;
    }
   }
   const set:Record<string,any>={},unset:Record<string,''>={};
   if(JSON.stringify(data)!==JSON.stringify(row.data)){set.data=data;set.searchText=searchText(data,row.seoTitle,row.seoDescription);}
   if(changes.featured!==undefined&&changes.featured!==row.featured)set.featured=changes.featured;
   if(changes.status!==undefined){
    if(status!==row.status)set.status=status;
    if(publishing&&row.sample===true&&body.confirmReviewed===true)set.sample=false;
    if(status==='scheduled'&&scheduledAt!==row.scheduledAt)set.scheduledAt=scheduledAt;
    if(status!=='scheduled'&&row.scheduledAt!==undefined)unset.scheduledAt='';
    if(status==='published'&&(row.status!=='published'||row.sample===true)){
     set.publishedAt=now;set.publication=randomUUID();
     const canNotify=row.notify===true&&accessLevel(data)==='public'&&['newsItems','palaceStatements'].includes(section);
     if(canNotify){set.notifyState='pending';set.notifyCursor='';}
     else{unset.notifyState='';unset.notifyCursor='';}
    }else if(status!=='published'){
     for(const key of ['publishedAt','publication','notifyState','notifyCursor'] as const)if(row[key]!==undefined)unset[key]='';
    }
   }
   if(!Object.keys(set).length&&!Object.keys(unset).length){results.push({id:row.id,title,outcome:'unchanged'});continue;}
   const update:any={$set:{...set,updatedAt:now},$inc:{revision:1},$push:{history:{$each:[{at:now,by:actor.id,name:actor.name,action:'bulk edited',status}],$slice:-50}}};
   if(Object.keys(unset).length)update.$unset=unset;
   const result=await col.updateOne({id:row.id,section,revision:target.revision,deleted:{$ne:true}},update);
   if(!result.modifiedCount)throw new HttpError(409,'Record changed. Refresh and select it again.');
   if(row.status!=='pending_review'&&status==='pending_review'){
    const {notifyApproval}=await import('./approval-alerts');
    await notifyApproval(db,actor,{target:{type:'cms',id:row.id,section},label:'Website content — '+sectionLabels[section],roles:palaceEditorialSections.includes(section)?['SUPER_ADMIN','PALACE_ADMIN']:['SUPER_ADMIN','PALACE_ADMIN','UNION_OFFICER'],revision:String(row.revision+1)});
   }
   if(set.notifyState==='pending')notifyPending=true;
   results.push({id:row.id,title,outcome:'updated'});
  }catch(e){
   if(!(e instanceof HttpError))console.error('CMS bulk record update failed',target.id,e);
   results.push({id:target.id,title,outcome:'failed',error:e instanceof HttpError?e.message:'The record could not be updated. Please retry.'});
  }
 }
 return {ok:results.every(r=>r.outcome!=='failed'),results,updated:results.filter(r=>r.outcome==='updated').length,unchanged:results.filter(r=>r.outcome==='unchanged').length,failed:results.filter(r=>r.outcome==='failed').length,notifyPending};
}

// Scheduled publications are visible on the first public / CMS request at or after their due time.
// Emails use the existing durable notification queue and membership opt-in.
export async function runCmsMaintenance(){
 const db=await cmsDatabase(),published=await publishDue(db),now=new Date();
 const row=await collection(db).findOne({status:'published',notify:true,notifyState:'pending',sample:false,deleted:{$ne:true}},{sort:{publishedAt:1}});
 if(!row||!row.publication)return {published,queued:0};
 if(!cmsVisible(row)||!['newsItems','palaceStatements'].includes(row.section))return {published,queued:0};
 const recipients=await db.collection('hub_preferences').find({email:true,userId:{$gt:row.notifyCursor||''}}).sort({userId:1}).limit(100).toArray();
 const base=(process.env.APP_BASE_URL||process.env.NEXT_PUBLIC_SITE_URL||'').replace(/\/$/,'');
 let queued=0;for(const p of recipients){
  const key='cms:'+row.publication+':'+p.userId;
  const r=await db.collection('hub_notifications').updateOne({key},{$setOnInsert:{id:randomUUID(),key,recipientId:p.userId,actorId:row.authorId,ref:row.id,cmsPublication:row.publication,channel:'email',subject:itemTitle(row.data),body:itemDescription(row.data).slice(0,4000)+(base?'\n\n'+base+cmsUrl(row.slug):''),state:'queued',createdAt:now,nextAttemptAt:now}},{upsert:true});queued+=r.upsertedCount;
 }
 await collection(db).updateOne({id:row.id,publication:row.publication,notifyState:'pending'},{$set:{notifyCursor:recipients[recipients.length-1]?.userId||row.notifyCursor||'',notifyState:recipients.length<100?'queued':'pending'}});
 return {published,queued};
}
