'use client';

import {useEffect,useState} from 'react';
import {Calendar,Share2,Link2,WhatsApp,Download} from '@/components/icons';
import {Button} from '@/components/ui/button';
import {DropdownMenu,DropdownMenuTrigger,DropdownMenuContent,DropdownMenuItem,DropdownMenuLabel,DropdownMenuSeparator} from '@/components/ui/dropdown-menu';
import {buildEventShare,eventCalendarFile,type ShareableEvent} from '@/lib/event-sharing';

export function EventShare({event}:{event:ShareableEvent}){
 const [origin,setOrigin]=useState(''),[status,setStatus]=useState(''),[manual,setManual]=useState(false);
 useEffect(()=>{setOrigin(window.location.origin);},[]);
 const links=origin?buildEventShare(event,origin):null;
 if(!links)return null;
 const calendar=links.calendar;
 async function copy(){
  try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(links!.link);setStatus('Event link copied.');setManual(false);}
  catch{setStatus('Select and copy the event link below.');setManual(true);}
 }
 function download(){
  const contents=eventCalendarFile(event,origin);if(!contents)return;
  const href=URL.createObjectURL(new Blob([contents],{type:'text/calendar;charset=utf-8'}));
  const a=document.createElement('a');a.href=href;a.download='ile-ife-event.ics';a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);
 }
 return <div className="min-w-0">
  <DropdownMenu><DropdownMenuTrigger asChild><Button type="button" size="sm" variant="outline" className="gap-2" aria-label={'Share event: '+event.title}><Share2 className="h-4 w-4"/>Share event</Button></DropdownMenuTrigger>
   <DropdownMenuContent align="start" className="w-64 max-w-[calc(100vw-2rem)]">
    <DropdownMenuLabel>Add to calendar</DropdownMenuLabel>
    {calendar?<><DropdownMenuItem asChild><a className="gap-2" href={calendar.google} target="_blank" rel="noopener noreferrer"><Calendar className="h-4 w-4"/>Google Calendar</a></DropdownMenuItem>
    <DropdownMenuItem asChild><a className="gap-2" href={calendar.microsoft} target="_blank" rel="noopener noreferrer"><Calendar className="h-4 w-4"/>Microsoft 365 Calendar</a></DropdownMenuItem>
    <DropdownMenuItem asChild><a className="gap-2" href={calendar.outlook} target="_blank" rel="noopener noreferrer"><Calendar className="h-4 w-4"/>Outlook.com Calendar</a></DropdownMenuItem>
    <DropdownMenuItem onSelect={download} className="gap-2"><Download className="h-4 w-4"/>Download calendar (.ics)</DropdownMenuItem>
    <p className="px-2 py-1 text-xs text-muted-foreground">{event.provisional?'Provisional dates: confirm with the organiser. Saved as an all-day calendar entry.':'Saved as an all-day event; check the published time in the event details.'}</p></>:<p className="px-2 py-1 text-xs text-muted-foreground">Calendar options require a confirmed event date.</p>}
    <DropdownMenuSeparator/><DropdownMenuLabel>Share with others</DropdownMenuLabel>
    <DropdownMenuItem asChild><a className="gap-2" href={links.whatsapp} target="_blank" rel="noopener noreferrer"><WhatsApp className="h-4 w-4"/>WhatsApp</a></DropdownMenuItem>
    <DropdownMenuItem onSelect={()=>void copy()} className="gap-2"><Link2 className="h-4 w-4"/>Copy web link</DropdownMenuItem>
   </DropdownMenuContent></DropdownMenu>
   <p role="status" className={status?'mt-1 text-xs text-muted-foreground':'sr-only'}>{status}</p>
   {manual&&<input aria-label="Event web link" className="mt-1 w-full max-w-full rounded border bg-background p-2 text-xs" readOnly value={links.link} onFocus={e=>e.currentTarget.select()}/>}
 </div>;
}
