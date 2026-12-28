'use client';
import {useState,useEffect} from 'react';
import Link from 'next/link';
import {Button} from '@/components/ui/button';
import {MapPin,Search,ChevronLeft,ChevronRight,BookOpen} from '@/components/icons';
import {itemTitle,asText,safeMediaUrl,cmsUrl} from '@/lib/cms';
import {imageHotspots} from '@/lib/royal-experience';
import type {CultureRecord} from '@/lib/culture';
export function HistoricalComparison({before,after,title}:{before:string;after:string;title:string}){
 const [split,setSplit]=useState(50),[failed,setFailed]=useState(false);
 if(!before||!after||failed)return <div className="grid gap-3 sm:grid-cols-2">{[[before,'Before'],[after,'After']].map(([src,label])=>src&&<figure key={label}><img src={src} alt={title+' — '+label} loading="lazy" className="w-full aspect-video object-contain bg-muted"/><figcaption className="text-sm">{label}</figcaption></figure>)}</div>;
 return <figure className="culture-panel overflow-hidden"><div className="relative aspect-video bg-muted overflow-hidden"><img src={before} alt={title+' — earlier photograph'} loading="lazy" className="absolute inset-0 h-full w-full object-cover" onError={()=>setFailed(true)}/><img src={after} alt={title+' — later photograph'} loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{clipPath:'inset(0 0 0 '+split+'%)'}} onError={()=>setFailed(true)}/><div className="absolute inset-y-0 w-[3px] bg-white shadow" style={{left:split+'%'}}/><span className="absolute left-2 top-2 rounded bg-black/70 text-white px-2 py-1 text-xs">Before</span><span className="absolute right-2 top-2 rounded bg-black/70 text-white px-2 py-1 text-xs">After</span></div><figcaption className="p-3 space-y-1"><label className="block text-sm font-medium">Compare photographs<input type="range" min={0} max={100} value={split} onChange={e=>setSplit(+e.target.value)} className="block w-full accent-primary" aria-valuetext={split+'% earlier photograph'}/></label><p className="text-xs text-muted-foreground">Compare the published photographs; perspectives may differ.</p></figcaption></figure>;
}
export function ImageHotspots({image,title,hotspots}:{image:string;title:string;hotspots:unknown}){
 const points=imageHotspots(hotspots),[selected,setSelected]=useState<number|null>(null),[failed,setFailed]=useState(false);const active=points.find(p=>p.id===selected);
 if(!safeMediaUrl(image)||!points.length||failed)return null;
 return <figure className="culture-panel overflow-hidden"><div className="relative"><img src={image} alt={title+' annotated panoramic view'} loading="lazy" onError={()=>setFailed(true)} className="w-full h-auto"/>{points.map(p=><button type="button" key={p.id} aria-label={p.title} aria-pressed={selected===p.id} onClick={()=>setSelected(p.id)} className="royal-map-marker absolute -translate-x-1/2 -translate-y-1/2 rounded-full text-white bg-primary border-2 border-white shadow-lg p-1.5" style={{left:p.x+'%',top:p.y+'%'}}><MapPin className="h-5 w-5" weight="fill"/></button>)}</div><figcaption className="p-3 grid gap-2"><p className="text-sm font-medium">Explore points of interest</p><div className="flex flex-wrap gap-2">{points.map(p=><Button key={p.id} size="sm" variant={selected===p.id?'default':'outline'} onClick={()=>setSelected(p.id)}>{p.title}</Button>)}</div>{active&&<div className="royal-tab-enter text-sm border-t pt-3" key={active.id} aria-live="polite"><strong>{active.title}</strong><p>{active.description}</p></div>}</figcaption></figure>;
}
