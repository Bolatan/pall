import Link from 'next/link';
import {notFound} from 'next/navigation';
import {headers} from 'next/headers';
import type {Metadata} from 'next';
import {actorFor} from '@/lib/server/auth';
import {publicCmsArticle,cmsPublicData} from '@/lib/server/cms';
import {accessLevel,sectionLabels,sectionRoutes,itemTitle,itemDescription,cmsUrl} from '@/lib/cms';
import {EventShare} from '@/components/event-share';
import {asText} from '@/lib/cms';
import {CmsPreview} from '@/components/cms-content-view';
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
 return <main><section className="relative overflow-hidden bg-primary text-white"><div className="absolute inset-0 bg-[url('/ife/palace.webp')] bg-cover bg-center opacity-25"/><div className="container relative px-5 py-9"><Link className="underline" href="/content">Community content</Link><span className="ml-3 text-sm">/ {sectionLabels[item.section]}</span></div></section><article className="container max-w-4xl px-5 py-8 space-y-5"><p className="text-sm text-muted-foreground">Published by {data.cmsAuthor} · {item.publishedAt?new Date(item.publishedAt).toLocaleDateString('en-NG',{timeZone:'Africa/Lagos'}):'Community archive'}{accessLevel(data)!=='public'?' · Members only':''}</p><CmsPreview data={data} richText={item.richText} media={item.media}/>{item.section==='eventItems'&&accessLevel(data)==='public'&&<EventShare event={{title:itemTitle(data),date:asText(data.date),endDate:asText(data.endDate),provisional:data.provisional===true,venue:asText(data.location),time:asText(data.time),href:cmsUrl(item.slug)}}/>}{(data.body?.yo||data.description?.yo||data.textContent?.yo)&&<details className="rounded-xl border p-4"><summary className="font-semibold cursor-pointer">Ka ní Yorùbá</summary><div className="mt-4"><CmsPreview data={data} richText={item.richText} media={[]} language="yo" showMedia={false}/></div></details>}<Link className="inline-block text-primary underline" href={sectionRoutes[item.section]||'/content'}>Explore {sectionLabels[item.section]}</Link></article></main>;
}
