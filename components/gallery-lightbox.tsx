'use client';
import {useEffect,useRef,useState} from 'react';
import {Dialog,DialogContent,DialogDescription,DialogTitle} from '@/components/ui/dialog';
import {Button} from '@/components/ui/button';
import {ChevronLeft,ChevronRight,Image as ImageIcon,Play} from '@/components/icons';
import {safeMediaUrl,type CmsMedia} from '@/lib/cms';
export type GalleryAsset={id:string;title:string;description?:string;url:string;type:'image'|'video';poster?:string;mime?:string};
function embedVideo(url:string){
 try{const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password)return '';if(['www.youtube.com','www.youtube-nocookie.com','youtube.com','youtu.be'].includes(u.hostname)){const id=u.hostname==='youtu.be'?u.pathname.slice(1):u.pathname.startsWith('/embed/')?u.pathname.slice(7):u.pathname==='/watch'?u.searchParams.get('v'):'';if(id&&/^[\w-]{11}$/.test(id))return 'https://www.youtube-nocookie.com/embed/'+id;}if(u.hostname==='player.vimeo.com'&&/^\/video\/\d+$/.test(u.pathname))return u.origin+u.pathname;}catch{}return '';
}
function MediaPlayer({asset}:{asset:GalleryAsset}){
 const src=safeMediaUrl(asset.url),embed=asset.type==='video'?embedVideo(src):'';
 if(!src)return <div className="grid min-h-[200px] place-items-center text-muted-foreground">Media unavailable</div>;
 if(asset.type==='image')return <img key={src} src={src} alt={asset.title} className="mx-auto max-h-[65dvh] w-full object-contain"/>;
 if(embed)return <iframe key={src} src={embed} title={asset.title} className="aspect-video w-full" allow="fullscreen; encrypted-media; picture-in-picture" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin"/>;
 return <video key={src} controls playsInline preload="metadata" poster={safeMediaUrl(asset.poster)||undefined} src={src} className="mx-auto max-h-[65dvh] w-full bg-black"/>;
}
export function GalleryLightbox({items,selected,onChange}:{items:GalleryAsset[];selected:string|null;onChange:(id:string|null)=>void}){
 const index=items.findIndex(i=>i.id===selected),asset=items[index],lastFocus=useRef<HTMLElement|null>(null);
 function move(amount:number){if(items.length>1&&index>=0)onChange(items[(index+amount+items.length)%items.length].id);}
 useEffect(()=>{if(selected&&index<0)onChange(null);},[index,selected,onChange]);
 return <Dialog open={!!asset} onOpenChange={open=>{if(!open)onChange(null);}}><DialogContent className="max-w-5xl w-[calc(100%_-_1.5rem)] max-h-[92dvh] overflow-y-auto rounded-xl p-3 sm:p-5" onOpenAutoFocus={()=>{lastFocus.current=document.activeElement as HTMLElement;}} onCloseAutoFocus={e=>{if(lastFocus.current?.isConnected){e.preventDefault();lastFocus.current.focus();}}} onKeyDown={e=>{if((e.target as HTMLElement).closest('video,iframe,input,textarea'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}}}>{asset&&<><div className="pr-8"><DialogTitle>{asset.title}</DialogTitle><DialogDescription>{asset.description||('Media '+(index+1)+' of '+items.length)}</DialogDescription></div><div className="rounded-lg overflow-hidden bg-muted"><MediaPlayer asset={asset}/></div><div className="flex justify-between items-center gap-2"><Button variant="outline" size="sm" disabled={items.length<2} onClick={()=>move(-1)}><ChevronLeft className="h-4 w-4 mr-1"/>Previous</Button><span className="text-sm text-muted-foreground" role="status">{index+1} of {items.length}</span><Button variant="outline" size="sm" disabled={items.length<2} onClick={()=>move(1)}>Next<ChevronRight className="h-4 w-4 ml-1"/></Button></div>{items.length>1&&<div className="flex gap-2 overflow-x-auto py-1" aria-label="Media thumbnails">{items.map(i=><button key={i.id} type="button" title={i.title} aria-label={'Open '+i.title} aria-pressed={i.id===asset.id} onClick={()=>onChange(i.id)} className={'w-20 h-14 shrink-0 rounded border overflow-hidden bg-muted grid place-items-center '+(i.id===asset.id?'border-primary ring-2 ring-primary':'')}>{i.type==='image'?<img src={safeMediaUrl(i.url)} alt="" loading="lazy" className="h-full w-full object-cover"/>:safeMediaUrl(i.poster)?<img src={safeMediaUrl(i.poster)} alt="" className="h-full w-full object-cover"/>:<Play className="h-6 w-6"/>}</button>)}</div>}</>}</DialogContent></Dialog>;
}
export function MediaGallery({media}:{media?:CmsMedia[]}){
 const [selected,setSelected]=useState<string|null>(null);
 const audio=(media||[]).filter(m=>m.mime.startsWith('audio/')&&safeMediaUrl(m.url));
 const items=(media||[]).filter(m=>!m.mime.startsWith('audio/')&&safeMediaUrl(m.url)).map<GalleryAsset>(m=>({id:m.id,title:m.name,url:m.url,type:m.mime.startsWith('video/')?'video':'image',mime:m.mime}));
 if(!items.length&&!audio.length)return null;
 return <>{audio.map(m=><div key={m.id} className="culture-panel p-3 space-y-2"><p className="font-medium text-sm">{m.name}</p><audio controls preload="none" src={m.url} className="w-full"/></div>)}<div className="grid gap-4 sm:grid-cols-2" aria-label="Article media gallery">{items.map(m=><button type="button" onClick={()=>setSelected(m.id)} key={m.id} className="text-left rounded-xl border overflow-hidden bg-card hover:border-primary group min-w-0"><div className="relative h-44 sm:h-56 bg-muted">{m.type==='video'?<><video muted playsInline preload="metadata" src={m.url} className="h-full w-full object-cover pointer-events-none"/><span className="absolute inset-0 grid place-items-center"><span className="rounded-full bg-black/70 text-white p-3"><Play className="h-6 w-6" weight="fill"/></span></span></>:<img src={m.url} alt={m.title} loading="lazy" className="h-full w-full object-cover group-hover:opacity-90"/>}</div><span className="flex items-center justify-between gap-2 p-3 text-sm"><span className="truncate">{m.title}</span><span className="text-primary text-xs shrink-0">{m.type==='video'?'Play':'View photo'}</span></span></button>)}</div><GalleryLightbox items={items} selected={selected} onChange={setSelected}/></>;
}
