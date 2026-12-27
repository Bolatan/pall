import Link from 'next/link';
import {notFound} from 'next/navigation';
import {headers} from 'next/headers';
import type {Metadata} from 'next';
import {actorFor} from '@/lib/server/auth';
import {publicCmsArticle,cmsPublicData} from '@/lib/server/cms';
import {accessLevel,sectionLabels,sectionRoutes,itemTitle,itemDescription,cmsUrl} from '@/lib/cms';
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
 return <main><section className="relative overflow-hidden bg-primary text-white"><div className="absolute inset-0 bg-[url('/ife/palace.webp')] bg-cover bg-center opacity-25"/><div className="container relative px-5 py-9"><Link className="underline" href="/content">Community content</Link><span className="ml-3 text-sm">/ {sectionLabels[item.section]}</span></div></section><article className="container max-w-4xl px-5 py-8 space-y-5">{item.sample&&<p className="bg-amber-100 text-amber-900 rounded p-3 text-sm">Sample or reference content. Do not treat this as a verified announcement, event, financial record or transaction.</p>}<p className="text-sm text-muted-foreground">Published by {item.authorName} · {item.publishedAt?new Date(item.publishedAt).toLocaleDateString('en-NG',{timeZone:'Africa/Lagos'}):'Community archive'}{accessLevel(data)!=='public'?' · Members only':''}</p><CmsPreview data={data} richText={item.richText} media={item.media}/>{(data.body?.yo||data.description?.yo||data.textContent?.yo)&&<details className="rounded-xl border p-4"><summary className="font-semibold cursor-pointer">Ka ní Yorùbá</summary><div className="mt-4"><CmsPreview data={data} richText={item.richText} media={[]} language="yo"/></div></details>}<Link className="inline-block text-primary underline" href={sectionRoutes[item.section]||'/content'}>Explore {sectionLabels[item.section]}</Link></article></main>;
}
