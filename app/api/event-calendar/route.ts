import {NextResponse} from 'next/server';
import {publishedHubRecord} from '@/lib/server/hub';
import {database,failure} from '@/lib/server/db';
import {publicCmsContent} from '@/lib/server/cms';
import {asText,itemTitle,itemDescription,cmsUrl,safeMediaUrl} from '@/lib/cms';
import {getKind,type HubRecord} from '@/lib/hub/catalog';
import {isCalendarDate,eventEndDate,type CalendarEvent} from '@/lib/event-calendar';
import {attachmentUrl} from '@/lib/hub/media';
import {isTicketSaleOpen} from '@/lib/hub/ticketing';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function GET(){
 try{
 const db=await database(),[cms,records]=await Promise.all([publicCmsContent(),db.collection<HubRecord>('hub_records').find({kind:{$in:['festival-event','community-event','townhall']},status:'approved','fields.eventRef':{$exists:false}}).sort({'fields.date':1}).limit(1000).toArray()]);
 const events:CalendarEvent[]=[...cms.eventItems.filter(r=>isCalendarDate(r.date)).map(r=>({id:'cms:'+r.id,title:itemTitle(r),date:r.date,endDate:eventEndDate(r),venue:asText(r.location),time:asText(r.time),href:cmsUrl(r.cmsSlug),kind:'community' as const,description:itemDescription(r),programme:asText(r.programme),image:safeMediaUrl(r.image),imageCaption:asText(r.imageCaption),imageCredit:asText(r.imageCredit),imageSourceUrl:safeMediaUrl(r.imageSourceUrl),imageLicenseUrl:safeMediaUrl(r.imageLicenseUrl),organizer:asText(r.organizer),admissionNote:asText(r.admissionNote),sourceUrl:typeof r.sourceUrl==='string'&&r.sourceUrl.startsWith('https://')?safeMediaUrl(r.sourceUrl):'',sourceLabel:asText(r.sourceLabel),provisional:r.provisional===true})),...records.filter(r=>{const kind=getKind(r.kind);return !!kind&&publishedHubRecord(r,null,kind)&&isCalendarDate(r.fields.date);}).map(r=>({id:'hub:'+r.id,title:r.title,date:String(r.fields.date),venue:String(r.fields.location||''),description:r.description,programme:String(r.fields.programme||""),image:r.attachments?.find(a=>!a.private&&a.mime.startsWith('image/'))?attachmentUrl(r.attachments.find(a=>!a.private&&a.mime.startsWith('image/'))!.id):safeMediaUrl(r.fields.image),href:r.kind==='festival-event'&&isTicketSaleOpen(r.fields)?'/hub/ticketing?event='+encodeURIComponent(r.id):'/hub/'+(getKind(r.kind)?.module||'festival')+'?record='+encodeURIComponent(r.id),kind:r.kind==='festival-event'&&isTicketSaleOpen(r.fields)?'ticketed' as const:'community' as const}))];
 return NextResponse.json({events},{headers:{'Cache-Control':'no-store'}});
 }catch(e){return failure(e);}
}
