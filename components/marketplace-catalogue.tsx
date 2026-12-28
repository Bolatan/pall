'use client';
import {useState} from 'react';
import Link from 'next/link';
import {Button} from '@/components/ui/button';
import {Clock,Compass,ExternalLink,MapPin,Phone,Search,ShoppingBag,Store} from '@/components/icons';
import {asText,cmsUrl,itemDescription,itemTitle,safeMediaUrl} from '@/lib/cms';
import {sections} from '@/lib/content';
import {hideLinkedReference} from '@/lib/commerce-routes';
import {legacyDirectoryCategoryId} from '@/lib/business-categories';
import {RoyalImageCredit} from '@/components/royal-portrait';

type Section='products'|'tours'|'businesses';
const labels={adire:'Àdìrẹ & textiles',beadwork:'Beadwork',carving:'Carving & sculpture',bronze:'Bronze replicas',souvenir:'Art & souvenirs'} as Record<string,string>;
const plain=(v:string)=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const publicLink=(v:unknown)=>typeof v==='string'&&/^https:\/\//i.test(v)?safeMediaUrl(v):'';
const phoneLink=(v:unknown)=>typeof v==='string'&&/^\+[1-9]\d{7,14}$/.test(v.replace(/[\s()-]/g,''))?'tel:'+v.replace(/[\s()-]/g,''):'';
const labelFor=(section:Section,p:Record<string,any>,language:string)=>section==='products'?(labels[p.category]||asText(p.category,language)):section==='businesses'?asText(p.category,language):'Cultural experience';
export function MarketplaceCatalogue({section,language='en',search:externalSearch,hideLinkedIds,categoryId,quarter}:{section:Section;language?:string;search?:string;hideLinkedIds?:ReadonlySet<string>;categoryId?:string;quarter?:string}){
 const [search,setSearch]=useState(''),[category,setCategory]=useState('');
 // ContentGate hydrates these arrays only from the published CMS API.
 const entries=sections[section].filter(p=>p.cmsSlug&&(!hideLinkedIds||!hideLinkedReference(p,hideLinkedIds))&&(!p.access||p.access==='public')&&(!p.accessLevel||p.accessLevel==='public'));
 const categories=section==='tours'?[]:Array.from(new Set(entries.map(p=>labelFor(section,p,language)).filter(Boolean))).sort((a,b)=>a.localeCompare(b));
 const query=plain(externalSearch??search);
 const rows=entries.filter(p=>(section!=='products'||!quarter||asText(p.quarter,'en')===quarter)&&(!categoryId||(p.categoryId||legacyDirectoryCategoryId(asText(p.category,'en')))===categoryId)&&(!category||labelFor(section,p,language)===category)&&(!query||plain([itemTitle(p,language),itemTitle(p,'en'),itemDescription(p,language),labelFor(section,p,language),asText(p.vendorName),asText(p.guideName),asText(p.quarter,language),asText(p.location,language),asText(p.address,language)].join(' ')).includes(query)));
 const Icon=section==='products'?ShoppingBag:section==='tours'?Compass:Store;
 const tr=(en:string,yo:string)=>language==='yo'?yo:en;
 const title=section==='products'?tr('Explore local crafts & textiles','Ṣàwárí iṣẹ́ ọnà àti aṣọ'):section==='tours'?tr('Guided tours & cultural experiences','Ìrìnàjò àti ìrírí àṣà'):tr('Discover local businesses','Ṣàwárí àwọn ilé iṣẹ́ agbègbè');
 if(section==='products'&&!entries.length)return null;
 return <section className="space-y-5">
  <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-xl font-semibold sm:text-2xl">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{section==='products'?tr('Explore published collections and enquire directly with makers and sellers.','Wo àwọn àkójọpọ̀ tó wà, kí o sì bá oníṣẹ́ sọ̀rọ̀.'):section==='tours'?tr('Contact the guide to arrange dates, access and a quotation.','Bá amọ̀nà sọ̀rọ̀ nípa ọjọ́, àṣẹ àti iye owó.'):tr('Find shops, creative spaces and services in Ilé-Ifẹ̀.','Wá àwọn ilé ìtajà àti iṣẹ́ ní Ilé-Ifẹ̀.')}</p></div>{section!=='products'&&<Button variant="outline" asChild><Link href={section==='tours'?'/tourism#tours':'/vendor/dashboard?tab=directory&create=1'}>{section==='tours'?tr('Live tour bookings','Ìforúkọsílẹ̀ ìrìnàjò'):tr('Submit a business listing','Fi ilé iṣẹ́ kún un')}</Link></Button>}</div>
  {(externalSearch===undefined||categories.length>0&&categoryId===undefined)&&<div className="flex flex-wrap gap-3">{externalSearch===undefined&&<label className="relative min-w-[220px] flex-1 max-w-lg"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground"/><input className="w-full rounded-lg border bg-background py-2.5 pl-9 pr-3 text-sm" placeholder={tr('Search by name, place or service','Ṣàwárí orúkọ tàbí ibi')} aria-label={tr('Search published listings','Ṣàwárí àkójọ')} value={search} onChange={e=>setSearch(e.target.value)}/></label>}{categories.length>0&&categoryId===undefined&&<select className="min-w-[175px] rounded-lg border bg-background px-3 py-2 text-sm" aria-label="Filter category" value={category} onChange={e=>setCategory(e.target.value)}><option value="">{tr('All categories','Gbogbo ẹ̀ka')}</option>{categories.map(c=><option key={c}>{c}</option>)}</select>}</div>}
  {!rows.length?<div className="rounded-xl border border-dashed p-6 text-center"><Icon className="mx-auto h-8 w-8 text-muted-foreground"/><p className="mt-2 font-medium">{entries.length?'No matching listings':'No published listings yet'}</p>{entries.length>0&&<p className="text-sm text-muted-foreground">Try a different search, category or quarter.</p>}</div>:<div className={'grid gap-5 sm:grid-cols-2 '+(section==='tours'?'':'xl:grid-cols-3')}>{rows.map(p=>{
   const picture=safeMediaUrl(p.image)||safeMediaUrl(p.cmsMedia?.find((m:any)=>m.mime?.startsWith('image/'))?.url),heading=itemTitle(p,language),description=itemDescription(p,language),source=publicLink(p.sourceUrl),contact=publicLink(p.contactUrl),phone=phoneLink(section==='businesses'?p.phone:p.contactPhone),address=asText(p.address,language)||asText(p.location,language),meeting=asText(p.meetingPoint,language),duration=asText(p.duration,language),hours=asText(p.hours,language),vendor=asText(section==='tours'?p.guideName:p.vendorName,language),categoryLabel=labelFor(section,p,language);
   return <article key={p.cmsSlug} className="culture-editorial-card flex flex-col overflow-hidden">
    {picture?<><img className="h-44 w-full object-cover" src={picture} alt={p.imageCaption||heading} loading="lazy"/>{p.imageCaption&&<div className="px-4 pt-2"><RoyalImageCredit row={p}/></div>}</>:section==='tours'?<div className="flex h-24 items-center justify-center bg-primary/10 text-primary"><Icon className="h-10 w-10"/></div>:null}
    <div className="p-5 flex flex-1 flex-col gap-3">
     <div>{categoryLabel&&<p className="mb-1 text-xs font-semibold text-primary">{categoryLabel}</p>}<h3 className="font-semibold text-lg leading-snug">{heading}</h3>{vendor&&<p className="mt-1 text-sm font-medium text-muted-foreground">{vendor}</p>}</div>
     <p className="text-sm leading-relaxed text-muted-foreground flex-1">{description}</p>
     <div className="grid gap-2 text-sm">
      {section==='products'&&p.quarter&&<span className="text-muted-foreground">Quarter: {asText(p.quarter,language)}</span>}
      {meeting&&<div className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary"/><span>{meeting}</span></div>}
      {address&&<a className="flex items-start gap-2 text-primary underline-offset-2 hover:underline" target="_blank" rel="noopener noreferrer" href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(heading+', '+address)}><MapPin className="mt-0.5 h-4 w-4 shrink-0"/><span>{address}</span></a>}
      {(duration||hours)&&<div className="flex items-start gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary"/><span>{duration||hours}</span></div>}
      {phone&&<a className="flex items-center gap-2 text-primary hover:underline" href={phone}><Phone className="h-4 w-4 shrink-0"/>{phone.slice(4)}</a>}
     </div>
     {section!=='businesses'&&p.referenceOnly&&<p className="text-sm font-medium text-primary">{section==='tours'?tr('Dates & price by enquiry','Béèrè nípa ọjọ́ àti iye owó'):tr('Price & availability by enquiry','Béèrè nípa iye owó àti ọjà')}</p>}
     <div className="mt-auto flex flex-wrap gap-2 border-t pt-3">
      {contact&&<Button asChild size="sm"><a href={contact} target="_blank" rel="noopener noreferrer">{section==='businesses'?tr('Visit listing','Wo àkọsílẹ̀'):!phone&&contact===source?tr('View visitor guide','Wo ìtọ́sọ́nà àlejò'):tr('Enquire directly','Béèrè lọ́wọ́ olùṣe')}<ExternalLink className="ml-1.5 h-3.5 w-3.5"/></a></Button>}
      {phone&&!contact&&<Button asChild size="sm"><a href={phone}>Call</a></Button>}
      <Button variant="outline" size="sm" asChild><Link href={cmsUrl(p.cmsSlug)}>{tr('Details','Àlàyé')}</Link></Button>
     </div>
     {source&&<a href={source} className="text-xs text-muted-foreground underline underline-offset-2 hover:text-primary" target="_blank" rel="noopener noreferrer">{p.sourceLabel||'Public source'}</a>}
    </div>
   </article>;
  })}</div>}
 </section>;
}
