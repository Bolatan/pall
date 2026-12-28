export type CalendarEvent={id:string;title:string;date:string;endDate?:string;venue?:string;time?:string;href:string;kind:'ticketed'|'community';description?:string;programme?:string;image?:string;imageCaption?:string;imageCredit?:string;imageSourceUrl?:string;imageLicenseUrl?:string;organizer?:string;admissionNote?:string;sourceUrl?:string;sourceLabel?:string;provisional?:boolean;registrationOpen?:boolean};
export const dateKey=(d:Date)=>d.toISOString().slice(0,10);
export function isCalendarDate(s:unknown):s is string{
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
 const d=new Date(s+'T00:00:00Z');return Number.isFinite(+d)&&dateKey(d)===s;
}
// End dates are inclusive for human display and calendar filtering.
export function eventEndDate(e:{date?:string;endDate?:string}){return isCalendarDate(e.endDate)&&isCalendarDate(e.date)&&e.endDate>=e.date?e.endDate:e.date||'';}
export function eventOnDate(e:{date?:string;endDate?:string},day:string){return isCalendarDate(e.date)&&e.date<=day&&eventEndDate(e)>=day;}
export function upcomingCalendarEvents(events:CalendarEvent[],today:string){return events.filter(e=>isCalendarDate(e.date)&&eventEndDate(e)>=today).sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title));}
export function eventDateRange(e:{date?:string;endDate?:string},locale='en-NG'){
 if(!isCalendarDate(e.date))return 'Date to be confirmed';
 const end=eventEndDate(e),format=(d:string)=>new Date(d+'T00:00:00Z').toLocaleDateString(locale,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 return end!==e.date?format(e.date)+' – '+format(end):format(e.date);
}
export function monthCells(year:number,month:number,events:CalendarEvent[]){
 const first=new Date(Date.UTC(year,month,1)),start=new Date(Date.UTC(year,month,1-first.getUTCDay()));
 return Array.from({length:42},(_,i)=>{const day=new Date(start);day.setUTCDate(day.getUTCDate()+i);const key=dateKey(day);return {date:key,day:day.getUTCDate(),inMonth:day.getUTCMonth()===month,events:events.filter(e=>eventOnDate(e,key))};});
}
