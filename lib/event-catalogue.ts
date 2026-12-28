import {asText,itemTitle,itemDescription,cmsUrl,safeMediaUrl} from './cms';
import {eventHref} from './event-routes';
import {eventEndDate,isCalendarDate,type CalendarEvent} from './event-calendar';
import {isTicketSaleOpen,ticketCategory,lagosDate} from './hub/ticketing';
import type {HubRecord} from './hub/catalog';

const normalized=(value:unknown)=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const identity=(title:string,date:string,venue:string)=>isCalendarDate(date)&&normalized(title)&&normalized(venue)?[normalized(title),date,normalized(venue)].join('|'):'';
const imageFor=(row:HubRecord)=>{const image=row.attachments?.find(a=>!a.private&&a.mime.startsWith('image/'));return image?'/api/hub/media/'+encodeURIComponent(image.id):safeMediaUrl(row.fields.image);};
const categoryFor=(row:HubRecord)=>String(row.fields.eventType||(row.kind==='festival-event'?'Festival':row.kind==='townhall'?'Meeting':'Community'));
export type CatalogueEvent=CalendarEvent&{
 recordId?:string;recordKind?:string;aliases:string[];category:string;admission:'tickets'|'registration'|'information';
 salesOpen:boolean;categories:{id:string;category:string;priceMinor:number;available:number}[];
 available?:number;references:{href:string;title:string}[];
};

export function buildEventCatalogue(cms:Record<string,any>[],publicRows:HubRecord[],today=lagosDate()):CatalogueEvent[]{
 const roots=publicRows.filter(r=>['festival-event','community-event','townhall'].includes(r.kind)&&!r.fields.eventRef);
 const events:CatalogueEvent[]=roots.map(r=>{
  const paid=r.kind==='festival-event',date=isCalendarDate(r.fields.date)?r.fields.date:'',endDate=eventEndDate({date,endDate:String(r.fields.eventEndDate||'')});
  const tiers=paid?publicRows.filter(x=>x.kind==='festival-event'&&(x.id===r.id||x.fields.eventRef===r.id)):[];
  const saleOpen=paid&&isTicketSaleOpen(r.fields,today);
  return {id:'hub:'+r.id,recordId:r.id,recordKind:r.kind,aliases:[r.id,...tiers.map(x=>x.id)],title:r.title,description:r.description,date,endDate,venue:String(r.fields.location||''),time:String(r.fields.time||''),programme:String(r.fields.programme||''),organizer:String(r.fields.organizer||''),image:imageFor(r),sourceUrl:safeMediaUrl(r.fields.source),href:eventHref(r.id),kind:paid?'ticketed':'community',category:categoryFor(r),admission:paid?'tickets':'registration',salesOpen:saleOpen,categories:tiers.filter(x=>saleOpen&&isTicketSaleOpen(x.fields.eventRef?{endDate:x.fields.endDate}:x.fields,today)).map(x=>({id:x.id,category:ticketCategory(x.fields.ticketCategory),priceMinor:Math.round(Number(x.fields.price)*100),available:Math.max(0,Number(x.fields.capacity||0)-Number(x.unitsCommitted||0)-Number(x.actionSlots||0))})),available:!paid&&typeof r.fields.capacity==='number'?Math.max(0,r.fields.capacity-Number(r.actionSlots||0)):undefined,references:[],registrationOpen:!paid&&(!date||endDate>=today)&&(!r.fields.endDate||String(r.fields.endDate)>=today)};
 });
 for(const row of cms){
  if(!row.cmsSlug)continue;
  const id='cms:'+row.id,title=itemTitle(row),date=isCalendarDate(row.date)?row.date:'',venue=asText(row.location),key=identity(title,date,venue);
  // A manually linked live root is authoritative. Automatic matches require an
  // unambiguous exact title/date/venue, never fuzzy names or date alone.
  const matches=row.liveRecordId?events.filter(e=>e.recordId===row.liveRecordId):key?events.filter(e=>e.recordId&&identity(e.title,e.date,e.venue||'')===key):[];
  const linked=matches.length===1?matches[0]:undefined,article=cmsUrl(row.cmsSlug);
  if(linked){
   linked.aliases.push(id,String(row.id),row.cmsSlug);
   linked.references.push({href:article,title});
   if(!linked.image){linked.image=safeMediaUrl(row.image);linked.imageCredit=asText(row.imageCredit);linked.imageCaption=asText(row.imageCaption);linked.imageSourceUrl=safeMediaUrl(row.imageSourceUrl);linked.imageLicenseUrl=safeMediaUrl(row.imageLicenseUrl);}
   if(!linked.description)linked.description=itemDescription(row);
   if(!linked.programme)linked.programme=asText(row.programme);
   if(!linked.organizer)linked.organizer=asText(row.organizer);
   if(row.categoryKey==='festival')linked.category='Festival';
   continue;
  }
  events.push({id,aliases:[id,String(row.id),row.cmsSlug],title,date,endDate:eventEndDate({date,endDate:row.endDate}),venue,time:asText(row.time),href:eventHref(id),kind:'community',category:row.categoryKey==='festival'?'Festival':({meeting:'Meeting',ceremony:'Ceremony',funeral:'Ceremony'} as Record<string,string>)[row.categoryKey]||'Community',admission:'information',salesOpen:false,categories:[],references:[{href:article,title}],description:itemDescription(row),programme:asText(row.programme),image:safeMediaUrl(row.image),imageCredit:asText(row.imageCredit),imageCaption:asText(row.imageCaption),imageSourceUrl:safeMediaUrl(row.imageSourceUrl),imageLicenseUrl:safeMediaUrl(row.imageLicenseUrl),organizer:asText(row.organizer),admissionNote:asText(row.admissionNote)||(row.free===true?'Free event — confirm entry arrangements with the organiser.':''),sourceUrl:safeMediaUrl(row.sourceUrl),sourceLabel:asText(row.sourceLabel),provisional:row.provisional===true});
 }
 return events.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||a.title.localeCompare(b.title));
}
export const catalogueMatch=(event:CatalogueEvent,id:string)=>event.id===id||event.aliases.includes(id);
export const isPastEvent=(event:CalendarEvent,today:string)=>isCalendarDate(event.date)&&eventEndDate(event)<today;
export function selectCatalogue(events:CatalogueEvent[],tab:string,query:string,today:string,focused=''){
 const search=normalized(query);
 return events.filter(e=>focused?catalogueMatch(e,focused):(tab==='past'?isPastEvent(e,today):!isPastEvent(e,today))&&(tab!=='festivals'||e.category==='Festival')&&(tab!=='community'||e.category!=='Festival')&&(tab!=='registrations'||e.admission==='registration')&&(!search||normalized([e.title,e.venue,e.organizer,e.category,e.description].join(' ')).includes(search)));
}
