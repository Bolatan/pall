'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {SavePlace} from '@/components/royal-experience';
import {ArrowRight,BookOpen,ChevronLeft,ChevronRight,Compass,MapPin,Maximize,Minimize} from '@/components/icons';
import {Button} from '@/components/ui/button';
import {Dialog,DialogTrigger,DialogContent,DialogHeader,DialogTitle,DialogDescription,DialogClose} from '@/components/ui/dialog';
import {CulturalMedia} from '@/components/cultural-media';
import {RoyalImageCredit} from '@/components/royal-portrait';
import {itemTitle,itemDescription,asText,safeMediaUrl,cmsUrl} from '@/lib/cms';
import {validCoordinates} from '@/lib/explore-map';
import type {CultureRecord} from '@/lib/culture';

export function LandmarkPhoto({data,language='en',large=false,expanded=false}:{data:CultureRecord;language?:string;large?:boolean;expanded?:boolean}){
 const image=safeMediaUrl(data.image),[failed,setFailed]=useState('');
 return <div className={large?'relative overflow-hidden rounded-lg bg-muted':'relative overflow-hidden bg-muted'}>
  {image&&failed!==image?<img src={image} alt={data.imageCaption||itemTitle(data,language)} className={expanded?'w-full max-h-[62dvh] object-contain':large?'w-full max-h-72 object-contain':'w-full aspect-[16/10] object-cover'} loading="lazy" referrerPolicy="no-referrer" onError={()=>setFailed(image)}/>:<div className="grid place-content-center justify-items-center gap-2 aspect-[16/10] bg-primary/5 text-primary/60"><Compass className="h-12 w-12" weight="thin"/><span className="text-xs">{image?'Photograph temporarily unavailable':'Photograph not yet available'}</span></div>}
 </div>;
}
export function LandmarkDetails({data,language='en'}:{data:CultureRecord;language?:string}){
 const coordinates=validCoordinates(data.coordinates?.lat,data.coordinates?.lng);
 const query=coordinates?coordinates.latitude+','+coordinates.longitude:asText(data.mapQuery);
 const address=asText(data.address,language)||asText(data.quarter,language);
 const note=asText(data.visitNote,language);
 const sources=[{url:data.descriptionSource,label:'Historical reference'},{url:data.additionalSourceUrl,label:data.additionalSourceLabel||'Additional reference'},{url:data.mapReferenceSource,label:'Map reference'}].filter((s,i,a)=>s.url&&safeMediaUrl(s.url)&&a.findIndex(x=>x.url===s.url)===i);
 return <div className="space-y-3 text-sm">
  {address&&<p className="flex items-start gap-2 text-muted-foreground"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary"/>{address}</p>}
  {query&&<a className="culture-link text-sm" href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query.replace(/\+/g,' '))} target="_blank" rel="noopener noreferrer">{coordinates?'View map location':'Search for location'}<MapPin className="h-4 w-4"/></a>}
  {data.referenceNote&&<p className="text-xs text-muted-foreground">{data.referenceNote}</p>}
  {note&&<p className="rounded-md border border-gold/30 bg-muted/50 p-3 text-xs leading-relaxed">{note}</p>}
  {sources.length>0&&<div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">{sources.map(s=><a key={s.url} className="underline underline-offset-2 text-primary" href={safeMediaUrl(s.url)} target="_blank" rel="noopener noreferrer">{s.label}</a>)}</div>}
 </div>;
}
export function LandmarkCard({data,language='en'}:{data:CultureRecord;language?:string}){
 const title=itemTitle(data,language);
 return <article className="culture-editorial-card flex flex-col">
  <LandmarkPhoto data={data} language={language}/>
  <div className="flex flex-1 flex-col gap-3 p-5">
   <span className="text-xs font-semibold text-primary">{asText(data.category,language)}</span>
   <h3 className="text-lg font-semibold leading-snug">{title}</h3>
   <RoyalImageCredit row={data}/>
   <p className="text-sm leading-relaxed text-muted-foreground">{itemDescription(data,language)}</p>
   <LandmarkDetails data={data} language={language}/>
   <CulturalMedia data={data} title={title}/>
   {data.cmsSlug&&<div className="mt-auto flex flex-wrap items-center gap-2"><Link href={cmsUrl(data.cmsSlug)} className="culture-link text-sm">Read full profile<ArrowRight className="h-4 w-4"/></Link><SavePlace item={{href:cmsUrl(data.cmsSlug),title,kind:"landmark"}}/></div>}
  </div>
 </article>;
}
export function LandmarkGuide({rows,language='en'}:{rows:CultureRecord[];language?:string}){
 const [index,setIndex]=useState(0),[expanded,setExpanded]=useState(false);
 const dialogRef=useRef<HTMLDivElement>(null),scrollRef=useRef<HTMLDivElement>(null),nativeActive=useRef(false);
 const current=Math.min(index,Math.max(0,rows.length-1));
 // If Escape exits browser fullscreen, return to the normal tour without
 // losing the current stop or closing the dialog.
 useEffect(()=>{
  function changed(){
   if(document.fullscreenElement===dialogRef.current&&dialogRef.current){nativeActive.current=true;setExpanded(true);}
   else if(nativeActive.current){nativeActive.current=false;setExpanded(false);}
  }
  document.addEventListener('fullscreenchange',changed);
  return ()=>document.removeEventListener('fullscreenchange',changed);
 },[]);
 useEffect(()=>{if(scrollRef.current)scrollRef.current.scrollTop=0;},[current]);
 function exitFullscreen(){
  setExpanded(false);
  if(dialogRef.current&&document.fullscreenElement===dialogRef.current&&document.exitFullscreen){
   nativeActive.current=false;
   try{void document.exitFullscreen().catch(()=>{});}catch{}
  }
 }
 function enterFullscreen(){
  // Always expand to the viewport, including Safari/iOS and browsers which
  // reject the native Fullscreen API. Request native fullscreen only from
  // this explicit button click, never automatically when opening the tour.
  setExpanded(true);
  const element=dialogRef.current;
  if(element&&document.fullscreenEnabled&&element.requestFullscreen){
   try{void element.requestFullscreen().catch(()=>{});}catch{}
  }
 }
 if(!rows.length)return null;
 const row=rows[current],title=itemTitle(row,language);
 return <div className="culture-panel flex flex-wrap items-center justify-between gap-4 mb-6 p-5">
  <div className="flex items-start gap-3"><Compass className="h-9 w-9 shrink-0 text-primary"/><div><h3 className="font-semibold text-lg">Digital heritage tour</h3><p className="text-sm text-muted-foreground">Explore {rows.length} published places through photographs, stories and maps at your own pace.</p></div></div>
  <Dialog onOpenChange={open=>{if(open){setIndex(0);setExpanded(false);}else exitFullscreen();}}>
   <DialogTrigger asChild><Button><BookOpen className="mr-2 h-4 w-4"/>Start digital tour</Button></DialogTrigger>
   <DialogContent ref={dialogRef} onEscapeKeyDown={event=>{if(expanded){event.preventDefault();exitFullscreen();}}}
    className={'flex min-h-0 flex-col gap-3 overflow-hidden '+(expanded?'!left-0 !top-0 !h-[100dvh] !w-screen !max-h-[100dvh] !max-w-none !translate-x-0 !translate-y-0 !rounded-none !border-0 p-4 sm:p-6':'max-w-2xl')}>
    <DialogHeader className="shrink-0 pr-8">
     <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="space-y-1.5"><DialogTitle className={expanded?'text-xl sm:text-2xl':undefined}>Digital heritage tour</DialogTitle><DialogDescription>Self-guided online exploration · not a live or 360° site visit</DialogDescription></div>
      <Button type="button" variant="outline" size="sm" aria-pressed={expanded} onClick={expanded?exitFullscreen:enterFullscreen}>{expanded?<><Minimize className="mr-2 h-4 w-4"/>Exit full screen</>:<><Maximize className="mr-2 h-4 w-4"/>Full screen</>}</Button>
     </div>
    </DialogHeader>
    <div className="flex items-center justify-between gap-3 shrink-0"><p className="text-sm font-medium text-primary" aria-live="polite">Stop {current+1} of {rows.length}</p><progress value={current+1} max={rows.length} className="w-28 accent-primary" aria-label="Tour progress"/></div>
    <label className="block shrink-0 text-sm font-medium">Choose a landmark<select className="mt-1 block w-full rounded-md border bg-background p-2" value={current} onChange={e=>setIndex(Number(e.target.value))}>{rows.map((r,i)=><option key={r.id||i} value={i}>{itemTitle(r,language)}</option>)}</select></label>
    <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto pr-1">
     <div className={expanded?'grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-start':'space-y-3'}>
      <div className="min-w-0 space-y-3">
       <h3 className={expanded?'text-xl font-semibold sm:text-2xl':'text-xl font-semibold'}>{title}</h3>
       <LandmarkPhoto key={row.id} data={row} language={language} large expanded={expanded}/>
       <RoyalImageCredit row={row}/>
      </div>
      <div className="min-w-0 space-y-3">
       <p className="text-sm leading-relaxed">{itemDescription(row,language)}</p>
       <LandmarkDetails data={row} language={language}/>
       <CulturalMedia key={row.id} data={row} title={title}/>
       {row.cmsSlug&&<Link href={cmsUrl(row.cmsSlug)} className="culture-link text-sm">Read full profile<ArrowRight className="h-4 w-4"/></Link>}
      </div>
     </div>
    </div>
    <div className="flex shrink-0 gap-2 justify-between border-t pt-3">
     <Button variant="outline" disabled={current===0} onClick={()=>setIndex(current-1)}><ChevronLeft className="mr-1 h-4 w-4"/>Previous</Button>
     {current<rows.length-1?<Button onClick={()=>setIndex(current+1)}>Next<ChevronRight className="ml-1 h-4 w-4"/></Button>:<DialogClose asChild><Button>Finish tour</Button></DialogClose>}
    </div>
   </DialogContent>
  </Dialog>
 </div>;
}
