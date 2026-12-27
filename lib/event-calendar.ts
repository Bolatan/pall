export type CalendarEvent={id:string;title:string;date:string;venue?:string;time?:string;href:string;kind:'ticketed'|'community'};
export const dateKey=(d:Date)=>d.toISOString().slice(0,10);
export function monthCells(year:number,month:number,events:CalendarEvent[]){
 const first=new Date(Date.UTC(year,month,1)),start=new Date(Date.UTC(year,month,1-first.getUTCDay()));
 return Array.from({length:42},(_,i)=>{const day=new Date(start);day.setUTCDate(day.getUTCDate()+i);const key=dateKey(day);return {date:key,day:day.getUTCDate(),inMonth:day.getUTCMonth()===month,events:events.filter(e=>e.date===key)};});
}
export function isCalendarDate(s:unknown):s is string{
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
 const d=new Date(s+'T00:00:00Z');return Number.isFinite(+d)&&dateKey(d)===s;
}
