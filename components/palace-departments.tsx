'use client';
import Link from 'next/link';
import {ArrowRight} from '@/components/icons';
import {useLanguage} from '@/components/language-provider';
import {HeroBackdrop} from '@/components/hero-backdrop';
import {ifeImages} from '@/lib/ife-theme';
import {palaceDepartments} from '@/lib/data';
import {asText,itemTitle,cmsUrl} from '@/lib/cms';
import {Card} from '@/components/ui/card';

export function PalaceDepartments(){
 const {language}=useLanguage(),yo=language==='yo';
 const departments=[...palaceDepartments].sort((a,b)=>Number(a.order||0)-Number(b.order||0)||itemTitle(a,language).localeCompare(itemTitle(b,language)));
 return <main>
  <section className="relative isolate overflow-hidden bg-primary py-14 text-white sm:py-20"><HeroBackdrop src={ifeImages.palace}/><div className="container relative z-10 mx-auto px-4">
   <Link href="/palace" className="mb-3 inline-block text-sm font-medium text-white/90 hover:underline">{yo?'Ààfin':'Palace'}</Link>
   <h1 className="text-3xl font-bold sm:text-4xl">{yo?'Àwọn ẹ̀ka ààfin':'Palace Departments'}</h1>
   <p className="mt-2 max-w-2xl text-white/90">{yo?'Àwọn ẹ̀ka ààfin, àwọn olórí wọn àti àwọn òṣìṣẹ́.':'Explore the departments of the Palace, their heads and supporting staff.'}</p>
  </div></section>
  <section className="container mx-auto px-4 py-10">
   {departments.length?<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{departments.map(row=><Card key={row.id} className="flex flex-col overflow-hidden border-t-4 border-t-primary p-6">
    <h2 className="mb-5 text-xl font-bold text-primary">{itemTitle(row,language)}</h2>
    <dl className="flex-1 space-y-5"><div><dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{yo?'Olórí ẹ̀ka':'Department head'}</dt><dd className="mt-1 text-lg font-semibold break-words">{asText(row.head,language)}</dd></div>
    <div className="border-t pt-4"><dt className="text-sm font-semibold text-muted-foreground">{yo?'Àwọn òṣìṣẹ́ tó ń ṣèrànwọ́':'Supporting staff'}</dt><dd className="mt-1 leading-relaxed break-words">{asText(row.supportingStaff,language)}</dd></div></dl>
    {row.cmsSlug&&<Link href={cmsUrl(row.cmsSlug)} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">{yo?'Wo àlàyé':'View details'}<ArrowRight className="h-4 w-4"/></Link>}
   </Card>)}</div>:<p className="rounded-lg border p-6 text-muted-foreground">{yo?'Kò sí ẹ̀ka tí a tẹ̀ jáde lọ́wọ́lọ́wọ́.':'No departments have been published yet.'}</p>}
  </section>
 </main>;
}
