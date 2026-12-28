'use client';
import Link from 'next/link';
import {SavePlace} from '@/components/royal-experience';
import {Calendar,MapPin,Clock} from '@/components/icons';
import {EventCountdown} from '@/components/cultural-media';
import {EventShare} from '@/components/event-share';
import {eventDateRange,type CalendarEvent} from '@/lib/event-calendar';
import {RoyalImageCredit} from '@/components/royal-portrait';
import {safeMediaUrl} from '@/lib/cms';
import type {CatalogueEvent} from '@/lib/event-catalogue';

export function PublicEventCard({event,compact=false,detail=false}:{event:CalendarEvent;compact?:boolean;detail?:boolean}){
 const catalogue=event as Partial<CatalogueEvent>;
 const image=safeMediaUrl(event.image),source=event.sourceUrl?.startsWith('https://')&&safeMediaUrl(event.sourceUrl);
 return <article className="culture-editorial-card flex h-full flex-col overflow-hidden">
  {image?<img src={image} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-40 w-full object-cover"/>:<div className="flex gap-2 items-center bg-primary/5 border-b border-gold/20 px-4 py-3 text-primary"><Calendar className="h-5 w-5"/><span className="text-sm font-medium">{event.kind==='ticketed'?'Ticketed event':'Community event'}</span></div>}
  <div className="flex flex-1 flex-col gap-3 p-4">{image&&<RoyalImageCredit row={event}/>}
   {catalogue.category&&<span className="text-xs font-semibold text-primary">{catalogue.category} · {catalogue.admission==='tickets'?(catalogue.salesOpen?'Ticketed':'Ticket sales closed'):catalogue.admission==='registration'?'Free registration':'Event information'}</span>}{event.provisional&&<span className="self-start rounded-full bg-gold/15 border border-gold/30 text-sm px-2 py-1 font-medium">Provisional programme</span>}
   <h3 className="text-lg font-semibold text-primary leading-snug">{detail?event.title:<Link href={event.href} className="hover:underline">{event.title}</Link>}</h3>
   <p className="flex gap-2 items-start text-sm"><Calendar className="h-4 w-4 shrink-0 mt-0.5 text-primary"/>{eventDateRange(event)}</p>
   {event.venue&&<p className="flex gap-2 items-start text-sm"><MapPin className="h-4 w-4 shrink-0 mt-0.5 text-primary"/>{event.venue}</p>}
   {event.time&&!compact&&<p className="flex gap-2 items-start text-sm"><Clock className="h-4 w-4 shrink-0 mt-0.5 text-primary"/>{event.time}</p>}
   {!compact&&event.description&&<p className="text-sm leading-relaxed text-muted-foreground">{event.description}</p>}
   {compact&&!event.provisional&&<EventCountdown date={event.date}/>}
   {!compact&&event.programme&&<details className="rounded-lg border p-3"><summary className="cursor-pointer font-medium text-sm">Festival programme</summary><p className="whitespace-pre-line text-sm mt-2">{event.programme}</p></details>}{event.organizer&&<p className="text-xs text-muted-foreground">Organiser: {event.organizer}</p>}
   {event.admissionNote&&<p className="text-xs text-muted-foreground">{event.admissionNote}</p>}
   <div className="mt-auto flex flex-wrap items-center gap-3">
    {!detail&&<Link href={event.href} className="text-sm font-semibold text-primary underline">{catalogue.admission==='registration'?'View & register':event.kind==='ticketed'&&catalogue.salesOpen!==false?'View event & tickets':'View event details'}</Link>}{detail&&catalogue.references?.map(r=><Link key={r.href} href={r.href} className="text-sm font-semibold text-primary underline">Read published announcement</Link>)}
    {source&&<a href={source} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">{event.sourceLabel||'Organiser announcement'}</a>}
    <SavePlace item={{href:event.href,title:event.title,kind:"event"}}/><EventShare event={event}/>
   </div>
  </div>
 </article>;
}
