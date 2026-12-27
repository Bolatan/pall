'use client';
import {SphericalTour} from '@/components/spherical-tour';
import {useState,useEffect,useRef} from 'react';
import {ChevronLeft,ChevronRight,Play,MapPin} from '@/components/icons';
import {Button} from '@/components/ui/button';
import {safeMediaUrl} from '@/lib/cms';
import {culturalMedia,countdownParts,type CultureRecord} from '@/lib/culture';
import {GalleryLightbox,type GalleryAsset} from '@/components/gallery-lightbox';

export function Panorama({src,title}:{src:string;title:string}){
 const [position,setPosition]=useState(50),[failed,setFailed]=useState(false);
 const start=useRef<{x:number;value:number}|null>(null);
 const url=safeMediaUrl(src);
 if(!url||failed)return null;
 const move=(n:number)=>setPosition(p=>Math.max(0,Math.min(100,p+n)));
 return <figure className="culture-panel overflow-hidden"><div tabIndex={0} aria-label={'Panorama of '+title+'. Use left and right arrow keys to look around.'} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-10:10);}}} onPointerDown={e=>{start.current={x:e.clientX,value:position};e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{if(start.current)setPosition(Math.max(0,Math.min(100,start.current.value-(e.clientX-start.current.x)/3)));}} onPointerUp={()=>{start.current=null;}} onPointerCancel={()=>{start.current=null;}} className="relative aspect-[4/3] sm:aspect-[16/10] overflow-hidden cursor-grab active:cursor-grabbing touch-pan-y bg-muted"><img src={url} alt={title} draggable={false} onError={()=>setFailed(true)} className="h-full w-full object-cover object-center pointer-events-none select-none" style={{objectPosition:position+'% 50%'}}/></div><figcaption className="flex flex-wrap items-center gap-2 p-3"><span className="mr-auto text-sm font-medium">Panoramic view · drag to explore</span><Button type="button" size="icon" variant="outline" aria-label="Look left" onClick={()=>move(-15)}><ChevronLeft className="h-5 w-5"/></Button><Button type="button" size="icon" variant="outline" aria-label="Look right" onClick={()=>move(15)}><ChevronRight className="h-5 w-5"/></Button><Button type="button" size="sm" variant="outline" onClick={()=>setPosition(50)}>Centre</Button></figcaption></figure>;
}
export function CulturalMedia({data,title}:{data:CultureRecord;title:string}){
 const {audio,documentary,panorama,tour,before,after}=culturalMedia(data);
 const primaryAudio=safeMediaUrl(data.audioUrl),englishAudio=safeMediaUrl(data.pronunciationAudioUrl);
 const [selected,setSelected]=useState<string|null>(null);
 const assets:GalleryAsset[]=documentary?[{id:'documentary',title,url:documentary,type:'video',poster:safeMediaUrl(data.image||data.src)}]:[];
 return <>{primaryAudio&&<div className="culture-panel p-4 space-y-2"><h3 className="font-semibold">Listen to the recording</h3><audio className="w-full" controls preload="none" src={primaryAudio}/></div>}{englishAudio&&<div className="culture-panel p-4 space-y-2"><h3 className="font-semibold">Listen in English</h3>{data.pronunciationText&&<p lang="en" className="text-sm">{data.pronunciationText}</p>}<audio className="w-full" controls preload="none" src={englishAudio}/></div>}{documentary&&<div className="culture-panel p-4 flex flex-wrap gap-3 justify-between items-center"><span className="font-semibold">Watch {data.documentaryUrl?'the documentary':'the recording'}</span><Button onClick={()=>setSelected('documentary')}><Play className="mr-2 h-4 w-4" weight="fill"/>Play video</Button><GalleryLightbox items={assets} selected={selected} onChange={setSelected}/></div>}{panorama&&(data.panoramaIs360?<SphericalTour src={panorama} title={title} fallback={<Panorama src={panorama} title={title}/>}/>:<Panorama src={panorama} title={title}/>)}
 {safeMediaUrl(data.pronunciationAudioUrlYo)&&<div className="culture-panel p-4 space-y-2"><h3 className="font-semibold">Listen in Yorùbá</h3>{data.pronunciationTextYo&&<p lang="yo" className="text-sm">{data.pronunciationTextYo}</p>}<audio controls className="w-full" preload="none" src={safeMediaUrl(data.pronunciationAudioUrlYo)}/></div>}
 {tour&&<a className="culture-link inline-flex items-center gap-2" href={tour} target="_blank" rel="noopener noreferrer"><MapPin className="h-5 w-5"/>Open virtual tour</a>}
 {(before||after)&&<div className="grid gap-3 sm:grid-cols-2">{[[before,'Before'],[after,'After']].map(([src,label])=>src&&<figure className="culture-panel overflow-hidden" key={label}><img src={src} alt={title+' — '+label} className="w-full aspect-video object-cover" loading="lazy"/><figcaption className="p-3 font-semibold">{label}</figcaption></figure>)}</div>}</>;
}
export function EventCountdown({date}:{date?:string}){
 const [now,setNow]=useState<number|null>(null);
 useEffect(()=>{setNow(Date.now());const timer=setInterval(()=>setNow(Date.now()),30000);return()=>clearInterval(timer);},[]);
 const remaining=now===null?null:countdownParts(date||'',now);
 if(!remaining)return null;
 return <div className="flex gap-2 flex-wrap" aria-label="Time until event date in Lagos">{Object.entries(remaining).map(([label,value])=><span key={label} className="culture-countdown"><strong className="ife-countdown-value" key={label+":"+value}>{String(value).padStart(2,'0')}</strong><small>{label}</small></span>)}</div>;
}
