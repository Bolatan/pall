'use client';
import {useState} from 'react';
import {Crown} from '@/components/icons';
import {safeMediaUrl} from '@/lib/cms';
import {ifeImages} from '@/lib/ife-theme';
type Row=Record<string,any>;
export function RoyalPortrait({row,large=false}:{row:Row;large?:boolean}){
 const photo=safeMediaUrl(row.image)||(row.isCurrent?ifeImages.ooni:''),[failed,setFailed]=useState('');
 return <div className={large?'relative mx-auto max-w-sm rounded-xl border border-gold/30 bg-muted overflow-hidden':'relative h-24 w-20 shrink-0 overflow-hidden rounded-t-[2rem] rounded-b-lg border border-gold/40 bg-primary/5'}>
 {photo&&failed!==photo?<img src={photo} alt={row.imageCaption||row.name||'Royal heritage image'} loading="lazy" referrerPolicy="no-referrer" className={large?'w-full max-h-[420px] object-contain':'h-full w-full object-contain'} onError={()=>setFailed(photo)}/>:<div role="img" aria-label={photo?'Image temporarily unavailable':'No verified portrait available'} className={large?'flex h-40 items-center justify-center text-primary/70':'flex h-full items-center justify-center text-primary/60'}><Crown className="h-9 w-9"/></div>}
 </div>;
}
export function RoyalImageCredit({row}:{row:Row}){
 const source=safeMediaUrl(row.imageSourceUrl),license=safeMediaUrl(row.imageLicenseUrl);
 if(!row.imageCaption&&!row.imageCredit&&!source)return null;
 return <p className="text-xs leading-relaxed text-muted-foreground">{row.imageCaption}{row.imageCaption&&row.imageCredit?' · ':''}{source?<a className="underline underline-offset-2" href={source} target="_blank" rel="noopener noreferrer">{row.imageCredit||'Image source'}</a>:row.imageCredit}{license&&<> · <a className="underline underline-offset-2" href={license} target="_blank" rel="noopener noreferrer">License</a></>}</p>;
}
