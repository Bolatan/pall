'use client';
import {EventCountdown} from '@/components/cultural-media';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {safeMediaUrl} from '@/lib/cms';
import {useLanguage} from '@/components/language-provider';
export function UpcomingEvents(){
 const {language}=useLanguage(),[events,setEvents]=useState<any[]>();
 useEffect(()=>{fetch('/api/hub/ticketing?view=events',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>setEvents(j?.events)).catch(()=>{});},[]);
 if(!events)return <section className="container mx-auto px-4 py-6"><Link className="font-medium text-primary underline" href="/hub/ticketing?tab=calendar">Explore the event calendar</Link></section>;
 const en=language==='en';
 return <section className="container mx-auto px-4 pt-12 lg:px-8"><div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-display text-2xl font-bold text-primary">{en?'Upcoming events':'Àwọn ayẹyẹ tó ń bọ̀'}</h2><div className="flex flex-wrap gap-3"><Link href="/hub/ticketing?tab=calendar" className="text-sm font-medium underline">Calendar</Link><Link href="/hub/ticketing" className="text-sm font-medium underline">{en?'All events and tickets':'Gbogbo ayẹyẹ'}</Link></div></div>
  {events.length?<div className="grid gap-4 md:grid-cols-3">{events.slice(0,3).map(e=><Link key={e.id} href={'/hub/ticketing?event='+encodeURIComponent(e.id)} className="culture-editorial-card block"><img src={safeMediaUrl(e.image)||'/ife/olojo.webp'} alt="" loading="lazy" className="h-44 w-full object-cover"/><div className="p-4"><h3 className="font-semibold">{e.title}</h3><p className="text-sm text-muted-foreground">{e.date||'Date to be confirmed'} · {e.venue||'Venue to be confirmed'}</p><div className="mt-3"><EventCountdown date={e.date}/></div><span className="mt-3 inline-block text-sm font-semibold text-primary">View event & tickets →</span></div></Link>)}</div>
  :<p className="rounded-xl border bg-card p-5 text-sm">{en?'No ticketed events are scheduled yet. See community news for announcements.':'Kò sí ayẹyẹ tí a ti ṣètò.'} <Link href="/community" className="underline">{en?'Community news':'Ìròyìn'}</Link></p>}</section>;
}
