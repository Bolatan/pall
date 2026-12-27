'use client';
import {ContentLoading} from '@/components/content-loading';
import {PublicEventCard} from '@/components/public-event-listings';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {useLanguage} from '@/components/language-provider';
import {upcomingCalendarEvents,type CalendarEvent} from '@/lib/event-calendar';
import {lagosDate} from '@/lib/hub/ticketing';
export function UpcomingEvents(){
 const {language}=useLanguage(),[events,setEvents]=useState<CalendarEvent[]>(),[loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;fetch('/api/event-calendar',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(active)setEvents(Array.isArray(j?.events)?j.events:undefined);}).catch(()=>{}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[]);
 if(loading)return <section className="container mx-auto px-4 py-6"><ContentLoading label="Loading upcoming events…"/></section>;
 if(!events)return <section className="container mx-auto px-4 py-6"><Link className="font-medium text-primary underline" href="/hub/ticketing?tab=calendar">Explore the event calendar</Link></section>;
 const en=language==='en',upcoming=upcomingCalendarEvents(events,lagosDate());
 return <section className="container mx-auto px-4 pt-12 lg:px-8"><div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-display text-2xl font-bold text-primary">{en?'Upcoming events':'Àwọn ayẹyẹ tó ń bọ̀'}</h2><div className="flex flex-wrap gap-3"><Link href="/hub/ticketing?tab=calendar" className="text-sm font-medium underline">Calendar</Link><Link href="/hub/ticketing" className="text-sm font-medium underline">{en?'All events and tickets':'Gbogbo ayẹyẹ'}</Link></div></div>
 {upcoming.length?<div className="grid gap-4 md:grid-cols-3">{upcoming.slice(0,3).map(e=><PublicEventCard key={e.id} event={e} compact/>)}</div>:<p className="rounded-xl border bg-card p-5 text-sm">{en?'No upcoming events are listed yet.':'Kò sí ayẹyẹ tí a ti ṣètò.'} <Link href="/community" className="underline">{en?'Community news':'Ìròyìn'}</Link></p>}</section>;
}
