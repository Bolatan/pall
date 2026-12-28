import {isCalendarDate,eventEndDate} from './event-calendar';
import {asText,safeMediaUrl,accessLevel} from './cms';
export type SavedPlace={href:string;title:string;kind:'article'|'landmark'|'event'|'heritage';updatedAt?:string};
export function safeExperienceHref(value:unknown):value is string{
 return typeof value==='string'&&value.length<=350&&(/^\/content\/[a-z0-9-]{1,120}$/i.test(value)||/^\/hub\/(ticketing|community|heritage|palace|marketplace|festival)(?:\?(?:record|event)=(?:(?:cms|hub)%3a)?[a-z0-9_-]{1,120}|#[a-z0-9_-]{1,120})?$/i.test(value));
}
export function readMinutes(text:string){return Math.max(1,Math.ceil(text.trim().split(/\s+/).filter(Boolean).length/220));}
export function featuredFestival(rows:Record<string,any>[],today:string){
 return rows.filter(row=>row.homepageTheme===true&&accessLevel(row)==='public'&&row.categoryKey==='festival'&&!row.provisional&&isCalendarDate(row.date)&&isCalendarDate(today)&&row.date<=today&&eventEndDate(row)>=today).sort((a,b)=>a.date.localeCompare(b.date)||String(a.id).localeCompare(String(b.id)))[0];
}
export function imageHotspots(value:unknown){
 if(!Array.isArray(value))return [];
 return value.slice(0,20).flatMap((h,i)=>h&&typeof h==='object'&&Number.isFinite(h.x)&&Number.isFinite(h.y)&&h.x>=0&&h.x<=100&&h.y>=0&&h.y<=100&&asText(h.title).trim()&&asText(h.title).length<=160&&asText(h.description).trim()&&asText(h.description).length<=2000?[{id:i,x:h.x,y:h.y,title:asText(h.title),description:asText(h.description)}]:[]);
}
export function safeHeroVideo(value:unknown){
 const url=safeMediaUrl(value);
 return url&&(/\.(mp4|webm)(?:\?.*)?$/i.test(url)||/^\/api\/hub\/media\/[a-z0-9-]+$/i.test(url))?url:'';
}

export function publishedBackground(rows:Record<string,any>[]){return rows.find(r=>r.homepageBackground===true&&r.type==='video'&&accessLevel(r)==='public'&&safeHeroVideo(r.videoUrl||r.src));}
