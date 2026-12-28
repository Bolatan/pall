import {createHash} from 'node:crypto';
import {database} from './db';
import type {HubRecord} from '@/lib/hub/catalog';
import {safeMediaUrl} from '@/lib/cms';
import {attachmentUrl,type Attachment} from '@/lib/hub/media';
import {publicProductMedia} from '@/lib/product-media';
// A public store handle is not the private account identifier.
export const storefrontId=(ownerId:string)=>createHash('sha256').update('ife-storefront:'+ownerId).digest('hex').slice(0,24);
export type StoreProduct={id:string;title:string;description:string;image:string;media:Attachment[];featuredMediaId?:string;quarter?:string;priceMinor:number;available:number};
export type Storefront={id:string;name:string;description:string;category:string;location:string;products:StoreProduct[]};
export function buildStorefronts(products:HubRecord[],profiles:HubRecord[]):Storefront[]{
 const groups=new Map<string,Storefront>();
 const publishedProfiles=new Map<string,HubRecord>();
 for(const p of profiles){
  const flags=p as HubRecord&{sample?:boolean;deleted?:boolean;internal?:boolean;interview?:boolean};
  if(p.ownerId&&p.kind==='vendor'&&p.status==='approved'&&!flags.sample&&!flags.deleted&&!flags.internal&&!flags.interview&&p.fields?.internal!==true&&p.fields?.interview!==true&&(!p.fields?.visibility||p.fields.visibility==='public')&&p.fields?.storefrontPublic===true&&typeof p.fields.storefrontName==='string'&&p.fields.storefrontName.trim()&&!publishedProfiles.has(p.ownerId))publishedProfiles.set(p.ownerId,p);
 }
 for(const p of products){
  if(!p.ownerId||p.kind!=='product'||p.status!=='approved'||(p as any).sample===true||(p as any).deleted===true||(p as any).internal===true||(p as any).interview===true||p.fields.internal===true||p.fields.interview===true||p.fields.visibility&&!['public',''].includes(String(p.fields.visibility)))continue;
  const id=storefrontId(p.ownerId),profile=publishedProfiles.get(p.ownerId);
  let store=groups.get(id);
  if(!store){store={id,name:profile?String(profile.fields.storefrontName).trim():'Local vendor · '+id.slice(0,6).toUpperCase(),description:profile?String(profile.fields.storefrontDescription||''):'',category:profile?String(profile.fields.storefrontCategory||''):'',location:profile?String(profile.fields.storefrontLocation||''):'',products:[]};groups.set(id,store);}
  const media=publicProductMedia(p.attachments,p.fields.featuredMediaId),asset=media.find(a=>a.mime.startsWith('image/'));
  store.products.push({id:p.id,title:p.title,description:p.description,image:asset?attachmentUrl(asset.id):safeMediaUrl(p.fields.image),media,featuredMediaId:media[0]?.id,quarter:typeof p.fields.quarter==='string'?p.fields.quarter:undefined,priceMinor:Math.round(Number(p.fields.price)*100),available:Math.max(0,Number(p.fields.stock||0)-Number(p.unitsCommitted||0)-Number(p.actionSlots||0))});
 }
 return Array.from(groups.values()).sort((a,b)=>a.name.localeCompare(b.name));
}
export async function storefronts(id?:string){
 const db=await database(),records=db.collection<HubRecord>('hub_records');
 let owners:string[]|undefined;
 if(id){if(!/^[a-f0-9]{24}$/.test(id))return [];owners=(await records.distinct('ownerId',{kind:'product',status:'approved'})).filter((owner):owner is string=>typeof owner==='string'&&storefrontId(owner)===id);if(!owners.length)return [];}
 const products=await records.find({kind:'product',status:'approved',ownerId:owners?{$in:owners}:{$exists:true}}).sort({createdAt:-1}).limit(id?500:2000).toArray();
 const ownerIds=Array.from(new Set(products.map(p=>p.ownerId).filter((v):v is string=>!!v)));
 if(!ownerIds.length)return [];
 const profiles=await records.find({kind:'vendor',status:'approved','fields.storefrontPublic':true,ownerId:{$in:ownerIds}},{projection:{ownerId:1,kind:1,status:1,'fields.storefrontPublic':1,sample:1,deleted:1,internal:1,interview:1,'fields.internal':1,'fields.interview':1,'fields.visibility':1,'fields.storefrontName':1,'fields.storefrontDescription':1,'fields.storefrontLocation':1,'fields.storefrontCategory':1}}).sort({updatedAt:-1,createdAt:-1}).toArray();
 return buildStorefronts(products,profiles);
}
