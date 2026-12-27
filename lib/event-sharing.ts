import {dateKey,isCalendarDate,eventEndDate} from './event-calendar';

export type ShareableEvent={title:string;date?:string;endDate?:string;provisional?:boolean;venue?:string;time?:string;href:string};

export function buildEventShare(event:ShareableEvent,origin:string){
 // Only share public, application-relative event links, never the current query string.
 if(!event.href.startsWith('/')||event.href.startsWith('//')||event.href.includes('\\'))return null;
 const url=new URL(event.href,origin);
 if(url.origin!==new URL(origin).origin||!['https:','http:'].includes(url.protocol))return null;
 const link=url.href,title=event.title.trim(),venue=event.venue?.trim()||'',time=event.time?.trim()||'';
 const date=isCalendarDate(event.date)?event.date:'';
 const end=eventEndDate(event);
 const next=date?dateKey(new Date(Date.parse(end+'T00:00:00Z')+86400000)):'';
 const details=[event.provisional?'Provisional programme; confirm dates with the organiser.':'',time?'Published time: '+time+' (Africa/Lagos)':'','Event details: '+link].filter(Boolean).join('\n');
 const message=[title,date&&end!==date?date+' – '+end:date,time,venue,link].filter(Boolean).join('\n');
 const calendar=next&&isCalendarDate(next)?{
  google:'https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:title,dates:date.replace(/-/g,'')+'/'+next.replace(/-/g,''),details,location:venue,ctz:'Africa/Lagos'}),
  microsoft:'https://outlook.office.com/calendar/0/deeplink/compose?'+new URLSearchParams({path:'/calendar/action/compose',rru:'addevent',subject:title,startdt:date+'T00:00:00',enddt:next+'T00:00:00',allday:'true',body:details,location:venue}),
  outlook:'https://outlook.live.com/calendar/0/deeplink/compose?'+new URLSearchParams({path:'/calendar/action/compose',rru:'addevent',subject:title,startdt:date+'T00:00:00',enddt:next+'T00:00:00',allday:'true',body:details,location:venue}),
  date,next,
 }:null;
 return {title,venue,link,details,calendar,whatsapp:'https://wa.me/?'+new URLSearchParams({text:message})};
}
const escapeIcs=(value:string)=>value.replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
function fold(line:string){
 // RFC 5545: fold at 75 octets without splitting Unicode code points.
 let part='',result='',bytes=0;const encoder=new TextEncoder();
 for(const ch of Array.from(line)){const size=encoder.encode(ch).length;if(bytes+size>75){result+=part+'\r\n';part=' ';bytes=1;}part+=ch;bytes+=size;}
 return result+part;
}
export function eventCalendarFile(event:ShareableEvent,origin:string,now=new Date()){
 const share=buildEventShare(event,origin);if(!share?.calendar)return null;
 const stamp=now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
 const {date,next}=share.calendar;
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Ile-Ife Community//Event Calendar//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+escapeIcs(share.link),'DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+date.replace(/-/g,''),'DTEND;VALUE=DATE:'+next.replace(/-/g,''),'SUMMARY:'+escapeIcs(share.title),'DESCRIPTION:'+escapeIcs(share.details),'LOCATION:'+escapeIcs(share.venue),'URL:'+share.link,'END:VEVENT','END:VCALENDAR'].map(fold).join('\r\n')+'\r\n';
}
