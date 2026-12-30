'use client';
import {useState} from 'react';
import Link from 'next/link';
import {OoniNewsPhoto} from '@/components/ooni-news-photo';
import {Search,Image as ImageIcon,Play,ArrowRight,ExternalLink} from '@/components/icons';
import {Card} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {useLanguage} from '@/components/language-provider';
import {agboles,prominentPeople,ooniNews,ooniGallery,type ShowcaseRow} from '@/lib/data';
import {asText,cmsUrl,itemTitle,itemDescription,safeMediaUrl,type CmsMedia} from '@/lib/cms';
import {GalleryLightbox,type GalleryAsset} from '@/components/gallery-lightbox';
import {RoyalImageCredit} from '@/components/royal-portrait';
type Section='agboles'|'prominentPeople'|'ooniNews'|'ooniGallery';
const rowsBySection={agboles,prominentPeople,ooniNews,ooniGallery};
const headings:Record<Section,{en:string;yo:string;description:string;descriptionYo:string}>={
 agboles:{en:'Agboles of Ilé-Ifẹ̀',yo:'Àgbo-ilé Ilé-Ifẹ̀',description:'Explore the documented extended-family compounds of the ancient city.',descriptionYo:'Ṣàwárí àwọn àgbo-ilé tí a ti ṣàkọsílẹ̀ ní Ilé-Ifẹ̀.'},
 prominentPeople:{en:'Prominent individuals',yo:'Àwọn ènìyàn olókìkí',description:'Discover people with documented connections to Ilé-Ifẹ̀ and their contributions.',descriptionYo:'Mọ àwọn ènìyàn tí wọ́n ní ìbáṣepọ̀ pẹ̀lú Ilé-Ifẹ̀ àti àfikún wọn.'},
 ooniNews:{en:'Ooni in the News',yo:'Ọọ̀ni nínú ìròyìn',description:'News reports and Palace press releases covering the Ooni’s public activities.',descriptionYo:'Ìròyìn nípa iṣẹ́ Ọọ̀ni, pẹ̀lú àwọn orísun ìròyìn.'},
 ooniGallery:{en:'Ooni’s Gallery',yo:'Àwòrán Ọọ̀ni',description:'Photographs and videos of the Ooni, royal engagements and cultural occasions.',descriptionYo:'Àwòrán àti fídíò Ọọ̀ni, iṣẹ́ ọba àti ayẹyẹ àṣà.'}
};
const categoryLabels:Record<string,{en:string;yo:string}>={arts:{en:'Arts',yo:'Iṣẹ́ ọnà'},education:{en:'Education',yo:'Ẹ̀kọ́'},law:{en:'Law',yo:'Òfin'},heritage:{en:'Heritage',yo:'Ogún àṣà'},enterprise:{en:'Enterprise',yo:'Òwò'},community:{en:'Community',yo:'Àwùjọ'},public_service:{en:'Public service',yo:'Iṣẹ́ ìjọba'},sports:{en:'Sports',yo:'Eré ìdárayá'},health:{en:'Health',yo:'Ìlera'},portrait:{en:'Portrait',yo:'Àwòrán'},festival:{en:'Festival',yo:'Àjọ̀dún'},royal_engagement:{en:'Royal engagement',yo:'Iṣẹ́ ọba'},development:{en:'Development',yo:'Ìdàgbàsókè'},other:{en:'Other',yo:'Mìíràn'}};
const searchKey=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const external=(v:unknown)=>typeof v==='string'&&/^https:\/\//i.test(v)?safeMediaUrl(v):'';
function Photo({url,alt}:{url:string;alt:string}){
 const [failed,setFailed]=useState('');
 return <div className="grid aspect-[4/3] place-items-center overflow-hidden bg-primary/5">{url&&url!==failed?<img src={url} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={()=>setFailed(url)} className="h-full w-full object-contain"/>:<ImageIcon className="h-9 w-9 text-primary/40"/>}</div>;
}
function galleryAsset(row:ShowcaseRow,lang:string):GalleryAsset|null{
 const video=row.type==='video',media=(Array.isArray(row.cmsMedia)?row.cmsMedia:[]) as CmsMedia[];
 const attached=media.find(m=>m.mime.startsWith(video?'video/':'image/')&&safeMediaUrl(m.url));
 const url=safeMediaUrl(video?row.videoUrl:row.src)||safeMediaUrl(attached?.url);
 if(!url)return null;
 return {id:row.id,title:itemTitle(row,lang),description:[itemDescription(row,lang),row.imageCredit?'Credit: '+row.imageCredit:''].filter(Boolean).join(' · '),url,type:video?'video':'image',poster:video?safeMediaUrl(row.src):undefined,mime:attached?.mime};
}
export function IfeShowcase({section,showTitle=true}:{section:Section;showTitle?:boolean}){
 const {language}=useLanguage(),yo=language==='yo',cfg=headings[section],rows=rowsBySection[section];
 const [query,setQuery]=useState(''),[category,setCategory]=useState('all'),[mediaType,setMediaType]=useState('all'),[selected,setSelected]=useState<string|null>(null);
 const gallery=section==='ooniGallery',news=section==='ooniNews',compound=section==='agboles';
 const categoryOf=(r:ShowcaseRow)=>compound?(asText(r.quarter)||'unspecified'):asText(r.category);
 const label=(s:string)=>s==='unspecified'?(yo?'A kò tíì fìdí àdúgbò múlẹ̀':'Quarter unconfirmed'):categoryLabels[s]?.[language]||s;
 const categories=Array.from(new Set(rows.map(categoryOf).filter(Boolean))).sort();
 const filtered=rows.filter(r=>(category==='all'||categoryOf(r)===category)&&(!gallery||mediaType==='all'||r.type===mediaType)&&searchKey([itemTitle(r,language),itemTitle(r),itemDescription(r,language),itemDescription(r),categoryOf(r),label(categoryOf(r)),asText(r.connection,language),asText(r.publisher)].join(' ')).includes(searchKey(query.trim()))).slice().sort((a,b)=>news||gallery?String(b.date||'').localeCompare(String(a.date||'')):itemTitle(a).localeCompare(itemTitle(b)));
 const assets=filtered.map(r=>galleryAsset(r,language)).filter((a):a is GalleryAsset=>a!==null);
 return <section className="ife-section-enter space-y-6">
  <div>{showTitle&&<h2 className="font-display text-3xl font-bold text-primary">{cfg[language]}</h2>}<p className="mt-2 text-muted-foreground max-w-3xl">{yo?cfg.descriptionYo:cfg.description}</p></div>
  <div className="flex flex-wrap gap-3"><div className="relative min-w-[180px] flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/><Input className="pl-9" aria-label={yo?'Wá àkọsílẹ̀':'Search records'} placeholder={yo?'Wá àkọsílẹ̀':'Search records…'} value={query} onChange={e=>{setQuery(e.target.value);setSelected(null);}}/></div>
  <select aria-label={compound?'Filter by quarter':'Filter by category'} className="h-10 rounded-md border border-input bg-background px-3 text-sm" value={category} onChange={e=>{setCategory(e.target.value);setSelected(null);}}><option value="all">{compound?(yo?'Gbogbo àdúgbò':'All quarters'):(yo?'Gbogbo ẹ̀ka':'All categories')}</option>{categories.map(k=><option key={k} value={k}>{label(k)}</option>)}</select>
  {gallery&&<select aria-label="Filter by media type" className="h-10 rounded-md border border-input bg-background px-3 text-sm" value={mediaType} onChange={e=>{setMediaType(e.target.value);setSelected(null);}}><option value="all">{yo?'Gbogbo':'All media'}</option><option value="photo">{yo?'Fọ́tò':'Photos'}</option><option value="video">{yo?'Fídíò':'Videos'}</option></select>}</div>
  {compound&&<p className="text-sm text-muted-foreground">{yo?'Àkọsílẹ̀ ìtàn ni; ìmúdájú ẹbí jẹ́ pàtàkì.':'Historical references are not a complete register. Additional details require family or community confirmation.'}</p>}
  {!filtered.length?<div className="culture-empty text-center">{yo?'Kò sí àkọsílẹ̀ tí ó bá àwárí mu.':'No published records match these filters.'}</div>:<div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{filtered.map(row=>{
   const title=itemTitle(row,language),description=itemDescription(row,language),asset=gallery?assets.find(a=>a.id===row.id):undefined,photo=safeMediaUrl(row.image),source=external(row.sourceUrl);
   return <Card key={row.id} className="overflow-hidden flex flex-col border-gold/20 transition-shadow hover:shadow-md">
    {news?<OoniNewsPhoto data={row} media={Array.isArray(row.cmsMedia)?row.cmsMedia:[]} language={language} thumbnail/>:gallery?asset?<button type="button" onClick={()=>setSelected(asset.id)} aria-label={'Open '+title} className="relative w-full text-left focus-visible:ring-2 focus-visible:ring-gold">{asset.type==='image'?<Photo url={asset.url} alt={title}/>:<div className="grid aspect-[4/3] place-items-center bg-black text-white">{asset.poster?<img src={asset.poster} alt="" className="h-full w-full object-contain"/>:null}<Play className="absolute h-12 w-12 text-white"/></div>}</button>:<Photo url="" alt={title}/>:photo?<Photo url={photo} alt={title}/>:null}
    <div className="flex flex-1 flex-col gap-3 p-5">
     <div className="flex flex-wrap gap-2 items-center">{categoryOf(row)&&<Badge variant="outline">{label(categoryOf(row))}</Badge>}{gallery&&<Badge variant="secondary">{row.type==='video'?'Video':'Photo'}</Badge>}{(news||gallery)&&row.date&&<span className="text-xs text-muted-foreground">{row.date}</span>}</div>
     <h3 className="font-display text-lg font-bold leading-snug">{row.cmsSlug?<Link href={cmsUrl(row.cmsSlug)} className="hover:underline">{title}</Link>:title}</h3>
     {asText(row.connection,language)&&<p className="text-sm font-medium text-primary">{asText(row.connection,language)}</p>}{news&&row.publisher&&<p className="text-sm font-medium text-primary">{row.publisher}{row.sourceType==='palace_release'&&<span className="ml-2 text-xs text-muted-foreground">· {yo?'Ìkéde ààfin':'Palace press release'}</span>}</p>}
     {description&&<p className="text-sm leading-relaxed text-muted-foreground line-clamp-4">{description}</p>}
     {!news&&(gallery||photo)?<RoyalImageCredit row={row}/>:null}
     <div className="mt-auto flex flex-wrap gap-2 pt-2 border-t">{row.cmsSlug&&<Button variant="outline" size="sm" asChild><Link href={cmsUrl(row.cmsSlug)}>{yo?'Àlàyé':'View details'}<ArrowRight className="ml-1 h-4 w-4"/></Link></Button>}{source&&<Button variant={news?'default':'ghost'} size="sm" asChild><a href={source} target="_blank" rel="noopener noreferrer">{news?(yo?'Ka ìròyìn':'Read original report'):(yo?'Orísun':'Source')}<ExternalLink className="ml-1 h-3.5 w-3.5"/></a></Button>}</div>
    </div></Card>;
  })}</div>}
  {gallery&&<GalleryLightbox items={assets} selected={selected} onChange={setSelected}/>}
 </section>;
}
export function IfeDirectoryPage({section}:{section:'agboles'|'prominentPeople'}){
 const {language}=useLanguage();
 return <div><section className="bg-primary text-primary-foreground"><div className="container mx-auto px-4 py-9 lg:px-8"><Link href="/community" className="text-sm underline">{language==='yo'?'Àwùjọ':'Community'}</Link><h1 className="mt-3 font-display text-4xl font-bold">{headings[section][language]}</h1></div></section><div className="container mx-auto px-4 py-10 lg:px-8"><IfeShowcase section={section} showTitle={false}/></div></div>;
}
