'use client';
import Link from 'next/link';
import {FeaturedNewsMedia} from '@/components/cms-content-view';
import {sections} from '@/lib/content';
import {cmsUrl,itemTitle,itemDescription,safeMediaUrl,sectionLabels} from '@/lib/cms';
import {useLanguage} from '@/components/language-provider';
export function CmsFeatured(){
 const {language}=useLanguage();
 const items=Object.entries(sections).flatMap(([section,rows])=>rows.filter(r=>r.cmsFeatured&&r.cmsSlug&&(!r.access||r.access==='public')&&(!r.accessLevel||r.accessLevel==='public')).map(row=>({section,row}))).sort((a,b)=>(a.row.cmsHomepageOrder??9999)-(b.row.cmsHomepageOrder??9999)).slice(0,6);
 if(!items.length)return null;
 return <section className="bg-background py-12"><div className="container px-5"><div className="flex flex-wrap items-baseline justify-between gap-3 mb-6"><h2 className="text-3xl font-bold text-primary">{language==='yo'?'Àwọn àkóónú pàtàkì':'Featured community content'}</h2><Link href="/content" className="font-semibold text-primary underline">{language==='yo'?'Wo gbogbo':'Browse all content'}</Link></div><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map(({section,row})=><Link key={row.cmsSlug} href={cmsUrl(row.cmsSlug)} data-ife-reveal className="ife-lift-card rounded-xl border bg-card overflow-hidden hover:border-primary">{section==='newsItems'?<FeaturedNewsMedia data={row} media={row.cmsMedia} className="h-44 w-full object-cover"/>:safeMediaUrl(row.image||row.src)&&<img src={safeMediaUrl(row.image||row.src)} alt="" className="h-44 w-full object-cover" loading="lazy"/>}<div className="p-4 space-y-2"><p className="text-xs font-medium text-primary">{sectionLabels[section]}</p><h3 className="font-semibold text-xl">{itemTitle(row,language)}</h3><p className="text-sm text-muted-foreground line-clamp-3">{itemDescription(row,language)}</p></div></Link>)}</div></div></section>;
}
