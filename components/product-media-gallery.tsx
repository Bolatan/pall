'use client';
import {useEffect,useState} from 'react';
import {ShoppingBag,Video} from '@/components/icons';
import {attachmentUrl,type Attachment} from '@/lib/hub/media';
import {safeMediaUrl} from '@/lib/cms';
import {publicProductMedia} from '@/lib/product-media';

export function ProductMediaGallery({attachments=[],featuredMediaId,legacyImage,title,className='h-48'}:{attachments?:Attachment[];featuredMediaId?:unknown;legacyImage?:unknown;title:string;className?:string}){
 const media=publicProductMedia(attachments,featuredMediaId),[selected,setSelected]=useState('');
 const cover=media[0]?.id;
 useEffect(()=>setSelected(''),[cover]);
 const asset=media.find(m=>m.id===selected)||media[0],url=asset?attachmentUrl(asset.id):safeMediaUrl(legacyImage);
 return <div className="min-w-0 overflow-hidden">
  {url?asset?.mime.startsWith('video/')?<video key={asset.id} src={url} controls playsInline preload="metadata" aria-label={title+' video'} className={className+' w-full bg-black object-contain'}/>:<a href={url} target="_blank" rel="noreferrer" aria-label={'Open product image: '+title}><img src={url} alt={title} loading="lazy" referrerPolicy="no-referrer" className={className+' w-full object-cover'}/></a>:<div className={className+' grid place-items-center bg-muted'}><ShoppingBag className="h-10 w-10 text-muted-foreground"/></div>}
  {media.length>1&&<div className="flex gap-2 overflow-x-auto px-2 py-2" aria-label="Product media">{media.map((m,i)=><button type="button" key={m.id} aria-label={(i===0?'Featured ':'')+(m.mime.startsWith('video/')?'video':'image')+' '+(i+1)} aria-pressed={asset?.id===m.id} title={m.name} onClick={()=>setSelected(m.id)} className={'h-14 w-16 shrink-0 overflow-hidden rounded-md border-2 '+(asset?.id===m.id?'border-primary':'border-transparent hover:border-gold')} >{m.mime.startsWith('video/')?<span className="grid h-full place-items-center bg-muted text-primary"><Video className="h-6 w-6"/></span>:<img src={attachmentUrl(m.id)} alt="" className="h-full w-full object-cover" loading="lazy"/>}</button>)}</div>}
 </div>;
}
