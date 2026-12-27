// Conservative discovery from public search-result evidence, never an inferred date.
import {isCalendarDate} from './event-calendar';
export type EventSource={title:string;description:string;url?:string;details?:Record<string,unknown>};
export const normalizeEventTitle=(v:unknown)=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\b20\d{2}\b/g,'').replace(/[^a-z0-9]/g,'');
export function canonicalEventSource(value:unknown){
 try{const url=new URL(String(value));if(url.protocol!=='https:'||url.username||url.password)return '';url.hash='';for(const key of Array.from(url.searchParams.keys()))if(/^(utm_|fbclid$|gclid$|ref$)/i.test(key))url.searchParams.delete(key);url.searchParams.sort();return url.href.replace(/\/$/,'');}catch{return '';}
}
const months='Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?';
const monthNames=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const day='(\\d{1,2})(?:st|nd|rd|th)?';
const year='(20\\d{2})';
const m='('+months+')';
const sep='\\s*(?:–|—|-|to|through)\\s*';
const format=(y:string,mo:string,d:string)=>y+'-'+String(monthNames.indexOf(mo.slice(0,3).toLowerCase())+1).padStart(2,'0')+'-'+d.padStart(2,'0');
export function discoveryDate(evidence:string,today:string){
 const latest=new Date(today+'T00:00:00Z');latest.setUTCDate(latest.getUTCDate()+366);const max=latest.toISOString().slice(0,10);
 const ranges:{date:string;endDate:string;phrase:string;start:number;end:number}[]=[],occupied:{start:number;end:number}[]=[];
 function add(match:RegExpMatchArray,date:string,endDate=''){
  const start=match.index!,end=start+match[0].length;
  if(occupied.some(r=>start<r.end&&end>r.start))return;
  occupied.push({start,end});
  // A date expressly attached to registration / publication is not an event date.
  const before=evidence.slice(Math.max(0,start-42),start);
  if(/(?:deadline|registration (?:closes|ends)|posted|published|apply by|register by)\s*(?:on|is|:)?\s*$/i.test(before))return;
  if(!isCalendarDate(date)||date<today||date>max||endDate&&(!isCalendarDate(endDate)||endDate<date||endDate>max))return;
  ranges.push({date,endDate,phrase:match[0],start,end});
 }
 for(const r of Array.from(evidence.matchAll(new RegExp('\\b'+m+'\\s+'+day+sep+m+'\\s+'+day+',?\\s+'+year,'gi'))))add(r,format(r[5],r[1],r[2]),format(r[5],r[3],r[4]));
 for(const r of Array.from(evidence.matchAll(new RegExp('\\b'+m+'\\s+'+day+sep+day+',?\\s+'+year,'gi'))))add(r,format(r[4],r[1],r[2]),format(r[4],r[1],r[3]));
 for(const r of Array.from(evidence.matchAll(new RegExp('\\b'+day+sep+day+'\\s+'+m+',?\\s+'+year,'gi'))))add(r,format(r[4],r[3],r[1]),format(r[4],r[3],r[2]));
 for(const r of Array.from(evidence.matchAll(/\b(20\d{2}-\d{2}-\d{2})\b/g)))add(r,r[1]);
 for(const r of Array.from(evidence.matchAll(new RegExp('\\b'+m+'\\s+'+day+',?\\s+'+year,'gi'))))add(r,format(r[3],r[1],r[2]));
 for(const r of Array.from(evidence.matchAll(new RegExp('\\b'+day+'\\s+'+m+',?\\s+'+year,'gi'))))add(r,format(r[3],r[2],r[1]));
 const unique=Array.from(new Map(ranges.map(r=>[r.date+'|'+r.endDate,r])).values());
 if(unique.length!==1)return null;
 const {date,endDate,phrase}=unique[0];return {date,endDate,phrase};
}
export function discoverEvent(source:EventSource,today:string){
 const url=canonicalEventSource(source.url),title=source.title.replace(/\s*[|–]\s*(?:Eventbrite|AllEvents|Facebook|LinkedIn|Tickets).*/i,'').trim().slice(0,240),evidence=(title+'. '+source.description).slice(0,1300),plain=evidence.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 if(!url||!title||!/\bile[\s\-–—]+ife\b/i.test(plain)||!/(festival|conference|workshop|lecture|seminar|summit|concert|expo|competition|exhibition|\bjam\b|retreat|\bfair\b|meeting|convention|ceremony|showcase|launch|tournament|\bquiz\b)/i.test(title))return null;
 if(/^(?:things to do|upcoming events|events in|best events|event listings|calendar of events|all events)/i.test(title)||/\b(?:online only|virtual only|webinar only|cancelled|canceled|postponed indefinitely)\b/i.test(plain))return null;
 const date=discoveryDate(evidence,today);if(!date)return null;
 const host=new URL(url).hostname,festival=/festival/i.test(title),meeting=/conference|summit|seminar|meeting|lecture/i.test(title);
 const categoryKey=festival?'festival':meeting?'meeting':'community';
 return {title:{en:title,yo:title},date:date.date,endDate:date.endDate,location:{en:'Ilé-Ifẹ̀, Osun State — venue to confirm',yo:'Ilé-Ifẹ̀, Ìpínlẹ̀ Ọ̀ṣun — a ṣì ń dúró de ìmúdájú ibi'},time:{en:'Time to confirm',yo:'A ṣì ń dúró de ìmúdájú àkókò'},categoryKey,category:{en:festival?'Festival':meeting?'Meeting / conference':'Community event',yo:festival?'Àjọyọ̀':meeting?'Ìpàdé':'Ayẹyẹ àwùjọ'},description:{en:'Potential upcoming event identified from a public search result. Confirm the organiser, precise venue, programme and admission arrangements before publication.',yo:'Ìṣẹ̀lẹ̀ tí a rí nínú ìkéde gbangba; a gbọ́dọ̀ ṣàyẹ̀wò gbogbo àlàyé kí a tó tẹ̀ ẹ́ jáde.'},image:'',attending:0,capacity:0,free:false,rsvpEnabled:false,organizer:'',admissionNote:'Admission and booking arrangements to confirm with the organiser.',sourceUrl:url,sourceLabel:host,sourceCheckedAt:today,sourceEvidence:evidence,sourceVerified:false,discoveryImported:true,provisional:true};
}
export function sameDiscoveredEvent(candidate:{title:any;date:string;endDate?:string;sourceUrl:string},row:{title?:string;data?:Record<string,any>;fields?:Record<string,any>}){
 const d=row.data||row.fields||{},a=canonicalEventSource(candidate.sourceUrl),b=canonicalEventSource(d.sourceUrl);
 // Keep deleted records in this comparison, so a dismissed candidate stays dismissed.
 if(a&&a===b)return true;
 const title=d.title||row.title,keys=[typeof title==='string'?title:title?.en,title?.yo].map(normalizeEventTitle).filter(Boolean);
 const key=normalizeEventTitle(candidate.title.en),date=String(d.date||'');
 return !!key&&keys.includes(key)&&(!date||date<=(candidate.endDate||candidate.date)&&(d.endDate||date)>=candidate.date);
}
