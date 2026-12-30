'use client';
import {useState} from 'react';
import {RoyalImageCredit} from '@/components/royal-portrait';
import {ooniNewsFilePhoto,ooniNewsImage} from '@/lib/ooni-news-photo';
import {type CmsMedia,itemTitle} from '@/lib/cms';
export function OoniNewsPhoto({data,media=[],language='en',thumbnail=false}:{data:Record<string,any>;media?:CmsMedia[];language?:string;thumbnail?:boolean}){
 const selected=ooniNewsImage(data,media,language),[failed,setFailed]=useState<string[]>([]);
 const image=failed.includes(selected.url)&&!selected.filePhoto?ooniNewsFilePhoto(language):selected;
 const unavailable=failed.includes(image.url);
 return <figure className={thumbnail?'space-y-1':'w-full max-w-md space-y-2'}>
  <div className={thumbnail?'aspect-[16/10] overflow-hidden bg-muted':'overflow-hidden rounded-xl border bg-muted'}>
   {unavailable?<div role="img" aria-label="Photo unavailable" className="grid min-h-32 place-items-center text-sm text-muted-foreground">Photo unavailable</div>:<img src={image.url} alt={image.filePhoto?(language==='yo'?'Àwòrán àtijọ́ Ọọ̀ni':'File photo of the Ooni'):image.imageCaption||itemTitle(data,language)} referrerPolicy="no-referrer" loading="lazy" onError={()=>setFailed(prev=>prev.includes(image.url)?prev:[...prev,image.url])} className={thumbnail?'h-full w-full object-cover object-top':'max-h-80 w-full object-contain'}/>}
  </div>
  {!unavailable&&(image.imageCaption||image.imageCredit||image.imageSourceUrl)&&<figcaption className={thumbnail?'px-4 pt-1':''}><RoyalImageCredit row={image}/></figcaption>}
 </figure>;
}
