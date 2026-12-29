'use client';

import {useMemo,useState} from 'react';
import {quarterChiefPlacement} from '@/lib/chief-placement';
import Link from 'next/link';
import {Crown,MapPin,Search,ArrowRight,FileEdit} from '@/components/icons';
import {HeroBackdrop} from '@/components/hero-backdrop';
import {RoyalPortrait,RoyalImageCredit} from '@/components/royal-portrait';
import {CmsRichText} from '@/components/cms-content-view';
import {SignedIn} from '@/components/signed-in';
import {HubWorkspace} from '@/components/hub-workspace';
import {Badge} from '@/components/ui/badge';
import {Card} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Dialog,DialogContent,DialogHeader,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {useLanguage} from '@/components/language-provider';
import {useAuth} from '@/components/auth-provider';
import {useCommunity} from '@/components/community-provider';
import {ifeImages} from '@/lib/ife-theme';
import {asText,safeMediaUrl} from '@/lib/cms';
import {isContentAdmin} from '@/lib/content';
import type {ChiefExt} from '@/lib/community-store';

const evidenceLabel=(chief:ChiefExt,yo:boolean)=>chief.evidence==='historical'?(yo?'Àkọsílẹ̀ ìtàn':'Historical office'):chief.evidence==='appointment'?(yo?'Ìkéde ìyàn':'Appointment announced'):chief.evidence==='recent'?(yo?'Àkọsílẹ̀ tuntun':'Recently documented'):'';
const safeSource=(v?:string)=>v&&/^https:\/\//i.test(v)?safeMediaUrl(v):'';
function Sources({chief,yo}:{chief:ChiefExt;yo:boolean}){
 const sources=[{url:chief.sourceUrl,label:chief.sourceLabel},{url:chief.additionalSourceUrl,label:chief.additionalSourceLabel}].filter(s=>safeSource(s.url));
 if(!sources.length&&!chief.referenceDate)return null;
 return <div className="rounded-xl border border-gold/25 bg-primary/5 p-4 space-y-2">
  <h3 className="font-semibold text-primary">{yo?'Àwọn orísun':'Published sources'}</h3>
  {chief.referenceDate&&<p className="text-xs text-muted-foreground">{yo?'Ọjọ́ ẹ̀rí':'Evidence date'}: {chief.referenceDate}</p>}
  {sources.map(s=><a key={s.url} href={safeSource(s.url)||undefined} target="_blank" rel="noopener noreferrer" className="block text-sm text-primary underline underline-offset-2 break-words">{s.label||'Read source'}</a>)}
  {chief.sourceCheckedAt&&<p className="text-xs text-muted-foreground">{yo?'Ọjọ́ àyẹ̀wò':'Sources reviewed'}: {chief.sourceCheckedAt}</p>}
 </div>;
}
function ChiefImage({chief,language}:{chief:ChiefExt;language:string}){
 const image=safeMediaUrl(chief.image),source=safeSource(chief.imageSourceUrl),[failed,setFailed]=useState('');
 const show=image&&failed!==image;
 return <figure className="overflow-hidden rounded-xl border border-gold/20 bg-primary/5">
  <div className="relative grid h-44 place-items-center overflow-hidden sm:h-48">
   {show?<img src={image} alt={chief.imageCaption||asText(chief.name,language)} loading="lazy" referrerPolicy="no-referrer" onError={()=>setFailed(image)} className="h-full w-full object-contain"/>:<div className="flex flex-col items-center gap-2 text-primary/60"><Crown className="h-10 w-10" weight="thin"/><span className="text-xs">{image?'Photograph temporarily unavailable':'No verified photograph available'}</span></div>}
  </div>
  {source&&<figcaption className="border-t border-gold/20 px-3 py-2 text-xs text-muted-foreground">{chief.imageCaption&&<span className="block leading-snug">{chief.imageCaption}</span>}<a className="mt-1 inline-block underline underline-offset-2" href={source} target="_blank" rel="noopener noreferrer">{chief.imageCredit||'Photo source'}</a></figcaption>}
 </figure>;
}
export default function ChiefsPage(){
 const {t,language}=useLanguage(),yo=language==='yo';
 const {user}=useAuth(),{publishedChiefs:allChiefs}=useCommunity();
 const publishedChiefs=useMemo(()=>allChiefs.filter(c=>!quarterChiefPlacement(c)),[allChiefs]);
 const [search,setSearch]=useState(''),[quarter,setQuarter]=useState('all'),[selected,setSelected]=useState<ChiefExt|null>(null);
 const quarters=useMemo(()=>Array.from(new Set(publishedChiefs.map(c=>asText(c.quarter)).filter(Boolean))),[publishedChiefs]);
 const filtered=useMemo(()=>publishedChiefs.filter(c=>(quarter==='all'||asText(c.quarter)===quarter)&&[c.name,c.title,c.quarter,c.bio].some(v=>[asText(v,language),asText(v,'en')].some(s=>s.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())))).sort((a,b)=>a.order-b.order),[publishedChiefs,quarter,search,language]);
 return <div>
  <section className="hero-section relative min-h-[25vh] overflow-hidden">
   <HeroBackdrop src={ifeImages.oranmiyan} alt="Opa Oranmiyan at the Oranmiyan grove"/>
   <div className="container relative z-10 mx-auto flex min-h-[25vh] flex-col justify-end px-4 py-8 lg:px-8">
    <div className="flex flex-wrap justify-between gap-3 mb-3"><Badge className="w-fit border-[#d6b86e] bg-[#10382a] text-[#f7e4b3]"><Crown className="mr-1.5 h-3.5 w-3.5"/>{yo?'Ìgbìmọ̀ Àtijọ́':'Traditional Council'}</Badge>
    {isContentAdmin(user?.role)&&<Button asChild size="sm" className="bg-[#e0b65e] text-[#142a20] hover:bg-[#efc97b]"><Link href="/admin/content"><FileEdit className="mr-2 h-4 w-4"/>{yo?'Ṣàtúnṣe àkọsílẹ̀':'Manage chief profiles'}</Link></Button>}</div>
    <h1 className="font-display text-3xl font-bold text-white sm:text-4xl lg:text-5xl">{t('chiefs.title')}</h1>
    <p className="mt-3 max-w-2xl text-white">{yo?'Àwọn ìjòyè, orúkọ oyè àti ìtàn ìgbìmọ̀ ìbílẹ̀ Ilé-Ifẹ̀.':'Discover the traditional offices of Ilé-Ifẹ̀, their documented holders and the six historic quarters.'}</p>
   </div>
  </section>
  <section className="container mx-auto px-4 py-10 lg:px-8">
   <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div><h2 className="font-display text-2xl font-bold text-primary">{yo?'Àwọn ìjòyè àti oyè':'Traditional offices and chiefs'}</h2><p className="mt-1 text-sm text-muted-foreground">{yo?'Àkọsílẹ̀ tí ó ní orísun; kì í ṣe ìtẹ̀síwájú ipò ọba.':'Dated public references, not an official order of royal precedence.'}</p></div>
    <div className="flex w-full flex-wrap gap-3 sm:w-auto">
     <div className="relative flex-1 min-w-[180px]"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/><Input aria-label="Search chiefs" placeholder={t('chiefs.search')} value={search} onChange={e=>setSearch(e.target.value)} className="pl-9"/></div>
     <select aria-label="Filter by quarter" value={quarter} onChange={e=>setQuarter(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="all">{yo?'Gbogbo àdúgbò':'All quarters and palace'}</option>{quarters.map(q=><option key={q} value={q}>{q}</option>)}</select>
    </div>
   </div>
   {filtered.length===0?<div className="culture-panel p-10 text-center"><Crown className="mx-auto mb-3 h-8 w-8 text-primary/60"/><p className="text-muted-foreground">{publishedChiefs.length? (yo?'Kò sí àbájáde.':'No matching profiles. Try a different search.'): (yo?'Kò sí àkọsílẹ̀ tí a tẹ̀ jáde.':'No chief profiles have been published yet.')}</p>{publishedChiefs.length===0&&<Link href="/palace" className="mt-3 inline-block text-primary underline">Explore the palace</Link>}</div>:<div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
    {filtered.map(chief=><Card key={chief.id} className="flex flex-col gap-4 border-gold/20 p-5 shadow-sm transition-shadow hover:shadow-md">
     <ChiefImage chief={chief} language={language}/><div className="min-w-0 space-y-1.5">
      {evidenceLabel(chief,yo)&&<Badge variant="outline" className="whitespace-normal text-xs border-gold/40">{evidenceLabel(chief,yo)}</Badge>}
      <h3 className="font-display text-lg font-bold leading-snug">{asText(chief.name,language)}</h3><p className="text-sm font-semibold text-primary">{asText(chief.title,language)}</p>
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="h-4 w-4 shrink-0"/>{asText(chief.quarter,language)}</p>
     </div>
     <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">{asText(chief.bio,language)}</p>
     <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
      <span className="text-xs text-muted-foreground">{chief.referenceDate||''}</span><Button variant="outline" size="sm" onClick={()=>setSelected(chief)}>{yo?'Wo àkọsílẹ̀':'View profile'}<ArrowRight className="ml-1.5 h-4 w-4"/></Button>
     </div>
    </Card>)}
   </div>}
  </section>
  <Dialog open={!!selected} onOpenChange={open=>{if(!open)setSelected(null)}}>
   {selected&&<DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
    <DialogHeader><DialogTitle className="font-display text-2xl text-primary">{asText(selected.name,language)}</DialogTitle><DialogDescription>{asText(selected.title,language)} · {asText(selected.quarter,language)}</DialogDescription></DialogHeader>
    {evidenceLabel(selected,yo)&&<Badge variant="outline" className="w-fit">{evidenceLabel(selected,yo)}</Badge>}
    {selected.image&&<><RoyalPortrait large row={{...selected,name:asText(selected.name,language)}}/><RoyalImageCredit row={selected}/></>}
    <div className="space-y-1"><h3 className="font-semibold text-primary">{yo?'Ìtàn':'Biography and historical context'}</h3><CmsRichText html={selected.cmsRichText?.['bio.'+language]} fallback={asText(selected.bio,language)}/></div>
    {asText(selected.responsibilities,language)&&<div className="space-y-1"><h3 className="font-semibold text-primary">{yo?'Ojúṣe':'Traditional responsibilities'}</h3><CmsRichText html={selected.cmsRichText?.['responsibilities.'+language]} fallback={asText(selected.responsibilities,language)}/></div>}
    <Sources chief={selected} yo={yo}/>
   </DialogContent>}
  </Dialog>
  <SignedIn><HubWorkspace moduleId="chiefs"/></SignedIn>
 </div>;
}
