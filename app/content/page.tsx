import Link from 'next/link';
import {publicCmsContent} from '@/lib/server/cms';
import {sectionLabels,itemTitle,itemDescription,cmsUrl,safeMediaUrl} from '@/lib/cms';
export const dynamic='force-dynamic';
export const metadata={title:'Published community content',description:'Browse the Ilé-Ifẹ̀ community website’s published articles and heritage resources.'};
export default async function PublicContent(){
 const sections=await publicCmsContent(),items=Object.entries(sections).flatMap(([section,rows])=>rows.map(r=>({section,row:r})));
 return <main><section className="bg-primary text-white px-5 py-12"><div className="container"><Link href="/" className="underline text-sm">Home</Link><h1 className="mt-3 text-4xl font-bold">Community content</h1></div></section><div className="container px-5 py-8 space-y-8">{Object.entries(sectionLabels).map(([key,label])=>{const list=items.filter(x=>x.section===key);return list.length?<section key={key} className="space-y-4"><h2 className="text-2xl font-semibold text-primary">{label}</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map(({row})=><Link className="rounded-xl border bg-card overflow-hidden hover:border-primary" key={row.id} href={cmsUrl(row.cmsSlug)}>{safeMediaUrl(row.image||row.src)&&<img src={safeMediaUrl(row.image||row.src)} alt="" loading="lazy" className="w-full h-40 object-cover"/>}<div className="p-4 space-y-2">{row.cmsSample&&<span className="text-xs text-amber-800 bg-amber-100 rounded px-2 py-1">Sample / reference</span>}<h3 className="font-semibold text-lg">{itemTitle(row)}</h3><p className="text-sm text-muted-foreground line-clamp-3">{itemDescription(row)}</p></div></Link>)}</div></section>:null;})}{!items.length&&<p>No published content yet.</p>}</div></main>;
}
