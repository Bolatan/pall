import Link from 'next/link';
import {notFound} from 'next/navigation';
import {headers} from 'next/headers';
import type {Metadata} from 'next';
import {actorFor} from '@/lib/server/auth';
import {publicCmsArticle,cmsPublicData} from '@/lib/server/cms';
import {accessLevel,sectionLabels,sectionRoutes,itemTitle,itemDescription,cmsUrl} from '@/lib/cms';
import {EventShare} from '@/components/event-share';
import {asText,plainText} from '@/lib/cms';
import {SavePlace,RememberPlace} from '@/components/royal-experience';
import {readMinutes} from '@/lib/royal-experience';
import {database} from '@/lib/server/db';
import {publishedHubRecord} from '@/lib/server/hub';
import {getKind,type HubRecord} from '@/lib/hub/catalog';
import {linkedCmsKinds,publicHubHref} from '@/lib/commerce-routes';
import {CmsPreview} from '@/components/cms-content-view';
import {SponsoredSidebar} from '@/components/sponsored-sidebar';
import {hasSponsoredSidebar} from '@/lib/server/sponsored-listings';
export const dynamic='force-dynamic';
export async function generateMetadata({params}:{params:{slug:string}}):Promise<Metadata>{
 const item=await publicCmsArticle(params.slug);
 if(!item)return {title:'Community content',robots:{index:false,follow:false}};
 const title=item.seoTitle||itemTitle(item.data),description=(item.seoDescription||itemDescription(item.data)).slice(0,320);
 return {title,description,alternates:{canonical:cmsUrl(item.slug)},openGraph:{title,description},...(item.sample?{robots:{index:false,follow:true}}:{})};
}
export default async function ContentArticle({params}:{params:{slug:string}}){
 const actor=await actorFor(new Request('http://localhost/content',{headers:{cookie:headers().get('cookie')||''}}),false),item=await publicCmsArticle(params.slug,actor);
 if(!item)notFound();
 const data=cmsPublicData(item);
 const linkedKind=linkedCmsKinds[item.section];let liveHref='';
 if(item.section==='eventItems')liveHref='/hub/ticketing?event='+encodeURIComponent('cms:'+data.id);
 if(linkedKind&&typeof data.liveRecordId==='string'&&data.liveRecordId){const row=await (await database()).collection<HubRecord>('hub_records').findOne({id:data.liveRecordId,kind:linkedKind,status:'approved'}),kind=getKind(linkedKind);if(row&&kind&&publishedHubRecord(row,null,kind))liveHref=publicHubHref(linkedKind,kind.module,row.id);}
 const publicItem=accessLevel(data)==='public';const saved={href:cmsUrl(item.slug),title:itemTitle(data),kind:(item.section==='eventItems'?'event':item.section==='landmarks'?'landmark':item.section==='heritageItems'?'heritage':'article') as import('@/lib/royal-experience').SavedPlace['kind']};
 const showAds=publicItem&&hasSponsoredSidebar(item.section);
 const minutes=readMinutes(Object.keys(item.richText||{}).filter(k=>k.endsWith('.en')).map(k=>plainText(item.richText[k])).join(' ')||[itemDescription(data),asText(data.body),asText(data.textContent)].join(' '));
 return <main><section className="relative overflow-hidden bg-primary text-white"><div className="absolute inset-0 bg-[url('/ife/palace.webp')] bg-cover bg-center opacity-25"/><div className="container relative px-5 py-9"><Link className="underline" href="/content">Community content</Link><span className="ml-3 text-sm">/ {sectionLabels[item.section]}</span></div></section><div className={showAds?"container grid gap-8 px-5 py-8 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_320px]":"container max-w-4xl px-5 py-8"}><article data-ife-reading className="min-w-0 space-y-5"><p className="text-sm text-muted-foreground">Published by {data.cmsAuthor} · {item.publishedAt?new Date(item.publishedAt).toLocaleDateString('en-NG',{timeZone:'Africa/Lagos'}):'Community archive'}{accessLevel(data)!=='public'?' · Members only':''}</p><div className="flex items-center justify-between gap-3 flex-wrap"><span className="text-sm text-muted-foreground">{minutes} min read</span>{publicItem&&<><RememberPlace item={saved}/><SavePlace item={saved}/></>}</div><CmsPreview section={item.section} data={data} richText={item.richText} media={item.media}/>{liveHref&&<Link href={liveHref} className="inline-flex rounded-lg bg-primary px-4 py-2 text-primary-foreground font-semibold">{item.section==='eventItems'?'View event, tickets & registration':'Open current live listing'}</Link>}{item.section==='eventItems'&&accessLevel(data)==='public'&&<EventShare event={{title:itemTitle(data),date:asText(data.date),endDate:asText(data.endDate),provisional:data.provisional===true,venue:asText(data.location),time:asText(data.time),href:cmsUrl(item.slug)}}/>}{(data.body?.yo||data.description?.yo||data.textContent?.yo)&&<details className="rounded-xl border p-4"><summary className="font-semibold cursor-pointer">Ka ní Yorùbá</summary><div className="mt-4"><CmsPreview section={item.section} data={data} richText={item.richText} media={[]} language="yo" showMedia={false}/></div></details>}<Link className="inline-block text-primary underline" href={sectionRoutes[item.section]||'/content'}>Explore {sectionLabels[item.section]}</Link></article>{showAds&&<SponsoredSidebar excludeId={typeof data.liveRecordId==='string'?data.liveRecordId:''}/>}</div></main>;
}
