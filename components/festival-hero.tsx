'use client';
import {useEffect,useRef,useState} from 'react';
import {Button} from '@/components/ui/button';
import {HeroBackdrop} from '@/components/hero-backdrop';
import {safeHeroVideo} from '@/lib/royal-experience';
import {useExperience} from '@/components/royal-experience';
import {Play} from '@/components/icons';
export function FestivalHero({src,alt,video}:{src:string;alt:string;video?:string}){
 const [imageFailed,setImageFailed]=useState(false);const [playing,setPlaying]=useState(false),[failed,setFailed]=useState(false),ref=useRef<HTMLVideoElement>(null),url=safeHeroVideo(video),experience=useExperience();
 useEffect(()=>{setPlaying(false);setFailed(false);},[url]);useEffect(()=>setImageFailed(false),[src]);
 useEffect(()=>{if(experience?.prefs.motion===false)setPlaying(false);},[experience?.prefs.motion]);
 return <><HeroBackdrop key={src} src={imageFailed?"/ife/olojo.webp":src} alt={imageFailed?"Olojo Festival archive photograph":alt} onImageError={()=>setImageFailed(true)}/>{url&&!failed&&<><div className="absolute inset-0 pointer-events-none" aria-hidden="true">{playing&&<video ref={ref} src={url} autoPlay muted loop playsInline preload="none" onError={()=>{setFailed(true);setPlaying(false);}} className="absolute inset-0 w-full h-full object-cover"/>}{playing&&<div className="hero-overlay"/>}</div><Button className="absolute z-20 bottom-4 right-4 bg-black/70 text-white hover:bg-black" size="sm" onClick={()=>setPlaying(p=>!p)} aria-pressed={playing}><Play className="mr-1 h-4 w-4"/>{playing?'Stop background film':'Play background film'}</Button></>}</>;
}
