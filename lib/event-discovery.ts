// Conservative discovery from search snippets and bounded public-page evidence. Never infer a date.
import {isCalendarDate} from './event-calendar';
export type EventSource={title:string;description:string;url?:string;details?:Record<string,unknown>;pageEvidence?:string;structuredDate?:{start:string;end?:string};structuredLocation?:string;structuredOrganizer?:string;structuredCancelled?:boolean};
export const normalizeEventTitle=(v:unknown)=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\b20\d{2}\b/g,'').replace(/[^a-z0-9]/g,'');
export function canonicalEventSource(value:unknown){
 try{const url=new URL(String(value));if(url.protocol!=='https:'||url.username||url.password||url.port||!url.hostname.includes('.')||/[\[\]:]/.test(url.hostname)||/^\d+\.\d+\.\d+\.\d+$/.test(url.hostname)||/\.(?:local|internal|localhost)\.?$/i.test(url.hostname))return '';url.hash='';for(const key of Array.from(url.searchParams.keys()))if(/^(utm_|fbclid$|gclid$|ref$)/i.test(key))url.searchParams.delete(key);url.searchParams.sort();return url.href.replace(/\/$/,'');}catch{return '';}
}
const months='Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?';
const monthNames=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const day='(\\d{1,2})(?:st|nd|rd|th)?';
const year='(20\\d{2})';
const m='('+months+')';
const sep='\\s*(?:–|—|-|to|through|until)\\s*';
const gap='(?:\\s+of)?\\s+';
const format=(y:string,mo:string,d:string)=>y+'-'+String(monthNames.indexOf(mo.slice(0,3).toLowerCase())+1).padStart(2,'0')+'-'+d.padStart(2,'0');
const numeric=(y:string,m:string,d:string)=>y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0');
type DateEvidence={date:string;endDate:string;phrase:string};
type DateAssessment={date:DateEvidence|null;reason:string};
export const eventDiscoveryReasons:Record<string,string>={
 invalid_source:'Source is not a valid public HTTPS link',not_event:'No identifiable named event',generic_listing:'General event directory or calendar',non_local:'No Ile-Ife venue or local connection established',cancelled_or_online:'Cancelled, postponed indefinitely or online-only',past_date:'Only past event dates found',outside_horizon:'Event is more than 366 days away',missing_date:'No explicit complete future date found',ambiguous_date:'Multiple or ambiguous dates; confirm the actual event date',invalid_date:'Invalid calendar date; confirm with organiser',location_unconfirmed:'Local affiliation found, but venue is not confirmed',location_date_unconfirmed:'Local affiliation found; confirm venue and exact event date',conflicting_date:'Source page and search excerpt give conflicting dates',duplicate:'Already exists or was previously dismissed',dated:'Explicit future date and local evidence found'
};
export const discoveryReasonLabel=(reason:string)=>eventDiscoveryReasons[reason]||reason;
function dateAssessment(evidence:string,today:string):DateAssessment{
 const latest=new Date(today+'T00:00:00Z');latest.setUTCDate(latest.getUTCDate()+366);const max=latest.toISOString().slice(0,10);
 const ranges:DateEvidence[]=[],occupied:{start:number;end:number}[]=[];
 let past=false,invalid=false,outside=false,ambiguous=false;
 function add(match:RegExpMatchArray,date:string,endDate='',uncertain=false){
  const start=match.index!,end=start+match[0].length;
  if(occupied.some(r=>start<r.end&&end>r.start))return;
  occupied.push({start,end});
  const before=evidence.slice(Math.max(0,start-75),start);
  // Do not treat publication, application or registration deadlines as event dates.
  if(/(?:deadline|registration\s+(?:closes|ends|deadline)|posted|published|updated|apply by|register by|submission\s+(?:closes|deadline)|closing date)\s*(?:on|is|:|[-–—])?\s*$/i.test(before))return;
  if(uncertain){ambiguous=true;return;}
  if(!isCalendarDate(date)||endDate&&(!isCalendarDate(endDate)||endDate<date)){invalid=true;return;}
  if(date<today){past=true;return;}
  if(date>max||endDate&&endDate>max){outside=true;return;}
  ranges.push({date,endDate,phrase:match[0]});
 }
 function scan(pattern:string,parse:(r:RegExpMatchArray)=>[string,string?,boolean?]){for(const r of Array.from(evidence.matchAll(new RegExp(pattern,'gi')))){const [a,b,uncertain]=parse(r);add(r,a,b||'',uncertain);}}
 // Ranges first, so a shorter date cannot mask an invalid or conflicting range.
 scan('\\b'+m+'\\.?\\s+'+day+sep+m+'\\.?\\s+'+day+',?\\s+'+year,r=>[format(r[5],r[1],r[2]),format(r[5],r[3],r[4])]);
 scan('\\b'+m+'\\.?\\s+'+day+sep+day+',?\\s+'+year,r=>[format(r[4],r[1],r[2]),format(r[4],r[1],r[3])]);
 scan('\\b'+day+gap+m+'\\.?'+sep+day+gap+m+'\\.?,?\\s+'+year,r=>[format(r[5],r[2],r[1]),format(r[5],r[4],r[3])]);
 scan('\\b'+day+sep+day+gap+m+'\\.?,?\\s+'+year,r=>[format(r[4],r[3],r[1]),format(r[4],r[3],r[2])]);
 scan('\\b(20\\d{2}-\\d{2}-\\d{2})'+sep+'(20\\d{2}-\\d{2}-\\d{2})\\b',r=>[r[1],r[2]]);
 scan('\\b(20\\d{2}-\\d{2}-\\d{2})(?=\\b|T)',r=>[r[1]]);
 scan('\\b'+m+'\\.?\\s+'+day+',?\\s+'+year,r=>[format(r[3],r[1],r[2])]);
 scan('\\b'+day+gap+m+'\\.?,?\\s+'+year,r=>[format(r[3],r[2],r[1])]);
 // Numeric dates are accepted only when the order is unambiguous. No guessed year.
 scan('\\b(\\d{1,2})[/.\\-](\\d{1,2})[/.\\-](20\\d{2})\\b',r=>{
  const a=Number(r[1]),b=Number(r[2]);return a<=12&&b<=12&&a!==b?['','',true]:a>12?[numeric(r[3],r[2],r[1])]:[numeric(r[3],r[1],r[2])];
 });
 const unique=Array.from(new Map(ranges.map(r=>[r.date+'|'+r.endDate,r])).values());
 // A repeated start/end elsewhere in the same announcement is not a second event.
 const meaningful=unique.filter(r=>r.endDate||!unique.some(other=>other.endDate&&(r.date===other.date||r.date===other.endDate)));
 if(ambiguous||meaningful.length>1)return {date:null,reason:'ambiguous_date'};
 if(meaningful.length===1)return {date:meaningful[0],reason:'dated'};
 return {date:null,reason:invalid?'invalid_date':past?'past_date':outside?'outside_horizon':'missing_date'};
}
export function discoveryDate(evidence:string,today:string){return dateAssessment(evidence,today).date;}
const fold=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const localPattern=/\bile[\s\-–—]*ife\b|\bife,\s*osun\b|\bobafemi awolowo university(?:\s+campus)?\s*,?\s*(?:ile[\s\-–—]*ife|ife)\b/i;
const eventPattern=/(festival|conference|workshop|lecture|seminar|summit|concert|expo|competition|exhibition|\bjam\b|retreat|\bfair\b|meeting|convention|ceremony|showcase|launch|tournament|\bquiz\b|symposium|carnival|celebration|forum|colloquium|\bwebinar\b|\bconcert\b|homecoming)/i;
const cleanTitle=(v:string)=>v.replace(/\s*[|–]\s*(?:Eventbrite|AllEvents|Facebook|LinkedIn|Tickets).*/i,'').trim().slice(0,240);
export function mayEnrichEvent(source:EventSource){
 return !!canonicalEventSource(source.url)&&(eventPattern.test(source.title)||localPattern.test(fold(source.title+' '+source.description))||/\boauife\.edu\.ng\b/i.test(source.url||''));
}
export function assessEvent(source:EventSource,today:string){
 const url=canonicalEventSource(source.url),title=cleanTitle(source.title),evidence=(title+'. '+source.description+(source.pageEvidence?' · '+source.pageEvidence:'')).slice(0,10000);
 const plain=fold(evidence+' '+(source.structuredLocation||''));
 const reject=(reason:string)=>({outcome:'rejected' as const,reason,data:null});
 if(!url)return reject('invalid_source');
 if(!title||!eventPattern.test(title)&&!(source.structuredDate&&source.structuredDate.start))return reject('not_event');
 if(/^(?:things to do|upcoming events|events in|best events|event listings|calendar of events|all events|events calendar|events near)\b/i.test(title))return reject('generic_listing');
 if(source.structuredCancelled||/\b(?:online only|virtual only|webinar only|cancelled|canceled|postponed indefinitely)\b/i.test(plain))return reject('cancelled_or_online');
 const host=new URL(url).hostname,local=localPattern.test(plain)&&(!source.structuredLocation||localPattern.test(fold(source.structuredLocation)));
 const affiliation=/(?:^|\.)oauife\.edu\.ng$/i.test(host)||/\bobafemi awolowo university\b/i.test(plain);
 if(!local&&!affiliation)return reject('non_local');
 let assessment=dateAssessment(evidence,today);
 if(source.structuredDate){
  const start=source.structuredDate.start,end=source.structuredDate.end||'';
  const structured=dateAssessment(start+(end&&end!==start?' to '+end:''),today);
  if(structured.date){
   // Conflicts remain review-only; never silently choose between two explicit dates.
   const snippet=dateAssessment(title+'. '+source.description,today);
   const s=structured.date,d=snippet.date;
   assessment=d&&(d.date!==s.date||d.endDate&&d.endDate!==s.endDate)?{date:null,reason:'conflicting_date'}:structured;
  }else if(structured.reason==='past_date'||structured.reason==='outside_horizon')return reject(structured.reason);
 }
 if(!assessment.date&&['past_date','outside_horizon'].includes(assessment.reason))return reject(assessment.reason);
 if(!assessment.date&&/\b(?:was held|took place|concluded|was celebrated|previous edition|last year's)\b/i.test(plain)&&!/\b(?:upcoming|will (?:hold|take place|be held)|next edition|save the date)\b/i.test(plain))return reject('past_date');
 const needsVerification=!assessment.date||!local;
 const reason=!local?(assessment.date?'location_unconfirmed':'location_date_unconfirmed'):assessment.reason;
 const date=needsVerification&&!assessment.date?null:assessment.date;
 const festival=/festival|carnival/i.test(title),meeting=/conference|summit|seminar|meeting|lecture|symposium|colloquium|forum/i.test(title);
 const categoryKey=festival?'festival':meeting?'meeting':'community';
 const location=source.structuredLocation?.trim().slice(0,300)|| (local?'Ilé-Ifẹ̀, Osun State — venue to confirm':'Venue / Ilé-Ifẹ̀ location to confirm');
 const data={title:{en:title,yo:title},date:date?.date||'',endDate:date?.endDate||'',location:{en:location,yo:local?'Ilé-Ifẹ̀, Ìpínlẹ̀ Ọ̀ṣun — a ṣì ń dúró de ìmúdájú ibi':'A ṣì ń dúró de ìmúdájú ibi'},time:{en:'Time to confirm',yo:'A ṣì ń dúró de ìmúdájú àkókò'},categoryKey,category:{en:festival?'Festival':meeting?'Meeting / conference':'Community event',yo:festival?'Àjọyọ̀':meeting?'Ìpàdé':'Ayẹyẹ àwùjọ'},description:{en:'Potential event identified from public search evidence. Confirm the organiser, date, precise venue, programme and admission arrangements before publication.',yo:'Ìṣẹ̀lẹ̀ tí a rí nínú ìkéde gbangba; a gbọ́dọ̀ ṣàyẹ̀wò gbogbo àlàyé kí a tó tẹ̀ ẹ́ jáde.'},image:'',attending:0,capacity:0,free:false,rsvpEnabled:false,organizer:source.structuredOrganizer?.slice(0,240)||'',admissionNote:'Admission and booking arrangements to confirm with the organiser.',sourceUrl:url,sourceLabel:host,sourceCheckedAt:today,sourceEvidence:((date?'Explicit date evidence: '+date.phrase+' · ':'')+evidence).slice(0,3000),sourceVerified:false,discoveryImported:true,discoveryNeedsVerification:needsVerification,discoveryReason:reason,provisional:true};
 return {outcome:needsVerification?'needs_verification' as const:'eligible' as const,reason,data};
}
export function discoverEvent(source:EventSource,today:string){const assessment=assessEvent(source,today);return assessment.outcome==='eligible'?assessment.data:null;}
export function sameDiscoveredEvent(candidate:{title:any;date:string;endDate?:string;sourceUrl:string},row:{title?:string;data?:Record<string,any>;fields?:Record<string,any>}){
 const d=row.data||row.fields||{},a=canonicalEventSource(candidate.sourceUrl),b=canonicalEventSource(d.sourceUrl);
 // Keep deleted records in this comparison, so a dismissed candidate stays dismissed.
 if(a&&a===b)return true;
 const title=d.title||row.title,keys=[typeof title==='string'?title:title?.en,title?.yo].map(normalizeEventTitle).filter(Boolean);
 const key=normalizeEventTitle(candidate.title.en),date=String(d.date||'');
 return !!key&&keys.includes(key)&&(!date||!candidate.date||date<=(candidate.endDate||candidate.date)&&(d.endDate||date)>=candidate.date);
}
