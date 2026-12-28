import {NextResponse} from 'next/server';
import {publishedHubRecord} from '@/lib/server/hub';
import {database,failure} from '@/lib/server/db';
import {publicCmsContent} from '@/lib/server/cms';
import {getKind,type HubRecord} from '@/lib/hub/catalog';
import {buildEventCatalogue} from '@/lib/event-catalogue';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function GET(){
 try{
  const db=await database(),[cms,records]=await Promise.all([publicCmsContent(),db.collection<HubRecord>('hub_records').find({kind:{$in:['festival-event','community-event','townhall']},status:'approved'}).sort({'fields.date':1,createdAt:1}).toArray()]);
  const published=records.filter(r=>{const k=getKind(r.kind);return !!k&&publishedHubRecord(r,null,k);});
  return NextResponse.json({events:buildEventCatalogue(cms.eventItems||[],published)},{headers:{'Cache-Control':'no-store'}});
 }catch(e){return failure(e);}
}
