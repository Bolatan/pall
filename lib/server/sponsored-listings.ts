import {database} from './db';
import {publishedHubRecord} from './hub';
import {getKind,type HubRecord} from '@/lib/hub/catalog';
import {publicHubHref} from '@/lib/commerce-routes';
import {safeMediaUrl} from '@/lib/cms';

export const sponsoredKinds=['product','classified','service','guide','tour'] as const;
export const hasSponsoredSidebar=(section:string)=>['galleryItems','businesses','royalLineage','ooniNews'].includes(section);
export type SponsoredListing={id:string;title:string;description:string;image:string;href:string};

// Paid featured listings are the public advertising inventory. Never display
// private advertising enquiries, expired promotions or unpublished records.
export function selectSponsoredListings(rows:HubRecord[],excludeId='',now=Date.now()):SponsoredListing[]{
 const ads:SponsoredListing[]=[];
 for(const row of rows){
  if(row.id===excludeId||!sponsoredKinds.some(kind=>kind===row.kind)||!row.featuredUntil||!(Date.parse(row.featuredUntil)>now))continue;
  const kind=getKind(row.kind);
  if(!kind||!publishedHubRecord(row,null,kind))continue;
  const photo=row.attachments?.find(a=>!a.private&&a.mime.startsWith('image/')&&a.id);
  ads.push({id:row.id,title:row.title,description:row.description.slice(0,180),image:photo?'/api/hub/media/'+encodeURIComponent(photo.id):safeMediaUrl(row.fields.image),href:publicHubHref(row.kind,kind.module,row.id)});
  if(ads.length===3)break;
 }
 return ads;
}

export async function activeSponsoredListings(excludeId=''){
 const now=Date.now();
 try {
  const rows=await (await database()).collection<HubRecord>('hub_records').find({
   kind:{$in:[...sponsoredKinds]},status:'approved',featuredUntil:{$gt:new Date(now).toISOString()},
   ...(excludeId?{id:{$ne:excludeId}}:{}),
   sample:{$ne:true},deleted:{$ne:true},internal:{$ne:true},interview:{$ne:true},
   'fields.internal':{$ne:true},'fields.interview':{$ne:true},
  }).sort({featuredUntil:1,id:1}).limit(60).toArray();
  return selectSponsoredListings(rows,excludeId,now);
 }catch(error){
  // The article remains available even if the advertising inventory is
  // temporarily unreachable; show the standard promotions link instead.
  console.error('Sponsored listings unavailable',error instanceof Error?error.name:'Unknown error');
  return [];
 }
}
