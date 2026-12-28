'use client';
import {useCallback,useEffect,useMemo,useState} from 'react';
import Link from 'next/link';
import {useSearchParams} from 'next/navigation';
import {useLanguage} from '@/components/language-provider';
import {RecordCard} from '@/components/hub-workspace';
import {MarketplaceCatalogue} from '@/components/marketplace-catalogue';
import {ContentLoading} from '@/components/content-loading';
import {Button} from '@/components/ui/button';
import {Search,RefreshCw} from '@/components/icons';
import {api} from '@/lib/revenue-client';
import {normalizeSearch} from '@/lib/site-search';
import {sections} from '@/lib/content';
import {itemTitle,itemDescription} from '@/lib/cms';
import type {HubRecord} from '@/lib/hub/catalog';
import type {BusinessCategory} from '@/lib/business-categories';
import {legacyDirectoryCategoryId} from '@/lib/business-categories';
import {preferredScrollBehavior} from '@/lib/site-motion';

export function usePublicCommerce(kind:string){
 const record=useSearchParams().get('record')||'';
 const [items,setItems]=useState<HubRecord[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const load=useCallback(async()=>{setLoading(true);setError('');try{
  const query=new URLSearchParams({kind,scope:'public',...(kind==='service'&&record?{record}:{})});
  const data=await api('records?'+query);
  const rows:HubRecord[]=data.records||[];
  if(record&&kind!=='service'&&!rows.some(x=>x.id===record)){query.set('record',record);const direct=await api('records?'+query);rows.unshift(...(direct.records||[]));}
  setItems(rows);
 }catch(e){setError((e as Error).message);}finally{setLoading(false);}},[kind,record]);
 useEffect(()=>{void load();},[load]);
 useEffect(()=>{if(kind!=='service'&&record&&items.some(x=>x.id===record))document.getElementById(record)?.scrollIntoView({behavior:preferredScrollBehavior(),block:'center'});},[kind,record,items]);
 return {items,loading,error,load,record};
}
export function CommerceListings({kind,title,section,sponsoredSidebar}:{kind:string;title:string;section?:'tours'|'businesses';sponsoredSidebar?:React.ReactNode}){
 const {language}=useLanguage(),{items,loading,error,load,record}=usePublicCommerce(kind);
 const [query,setQuery]=useState(''),[category,setCategory]=useState(''),[categories,setCategories]=useState<BusinessCategory[]>([]);
 useEffect(()=>{if(section!=='businesses')return;let active=true;api('business-categories').then(r=>{if(active)setCategories(r.categories||[]);}).catch(()=>{});return()=>{active=false;};},[section]);
 const ids=useMemo(()=>new Set(items.map(x=>x.id)),[items]);
 const q=normalizeSearch(query);
 const rows=items.filter(r=>(!category||(r.fields.categoryId||legacyDirectoryCategoryId(String(r.fields.category||'')))===category)&&(!q||normalizeSearch([r.title,r.titleYo,r.description,r.descriptionYo,...Object.values(r.fields),...(section?sections[section].filter(x=>x.cmsSlug&&x.liveRecordId===r.id).flatMap(x=>[itemTitle(x),itemDescription(x)]):[])].join(' ')).includes(q)));
 if(section==='businesses'&&record){
  const business=items.find(r=>r.id===record);
  return <section className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_320px]">
   <div className="min-w-0 space-y-4"><Link href="/directory" className="inline-flex text-sm font-semibold text-primary underline">Back to local businesses</Link>
    {loading?<ContentLoading label="Loading business…"/>:error?<p role="alert" className="rounded-lg border p-4 text-destructive">{error} <button className="underline" onClick={()=>void load()}>Retry</button></p>:business?<><RecordCard record={business} scope="public" onChange={()=>void load()} onEdit={()=>{}}/>{sections.businesses.filter(x=>x.cmsSlug&&x.liveRecordId===business.id).map(x=><Link className="text-sm text-primary underline" key={x.cmsSlug} href={'/content/'+x.cmsSlug}>Read published reference</Link>)}</>:<p className="rounded-xl border border-dashed p-5">This business listing is not currently published.</p>}
   </div>{business&&!loading&&!error&&sponsoredSidebar}
  </section>;
 }
 return <div className="space-y-5"><div className="flex flex-wrap gap-2 items-center"><label className="relative min-w-[180px] flex-1 max-w-lg"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground"/><input className="w-full rounded-lg border bg-background pl-9 pr-3 py-2.5 text-sm" placeholder="Search by name, location or service" aria-label={'Search '+title} value={query} onChange={e=>setQuery(e.target.value)}/></label>{section==='businesses'&&categories.length>0&&<select className="rounded-lg border bg-background p-2.5 text-sm" aria-label="Business category" value={category} onChange={e=>setCategory(e.target.value)}><option value="">All business categories</option>{categories.map(c=><option key={c.id} value={c.id}>{language==='yo'?c.name.yo:c.name.en}</option>)}</select>}<Button variant="outline" onClick={()=>void load()} disabled={loading}><RefreshCw className="h-4 w-4 mr-1.5"/>Refresh</Button></div>
 <div className="space-y-3"><h3 className="font-semibold text-lg">{title}</h3>{loading?<ContentLoading label="Loading approved listings…"/>:error?<p role="alert" className="rounded-lg border p-4 text-destructive">{error}</p>:rows.length?<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{rows.map(r=><div className="grid gap-2" key={r.id}><RecordCard record={r} scope="public" onChange={()=>void load()} onEdit={()=>{}}/>{section==='businesses'&&<Button asChild variant="outline" size="sm"><Link href={'/directory?'+new URLSearchParams({record:r.id})}>View business details</Link></Button>}{section&&sections[section].filter(x=>x.cmsSlug&&x.liveRecordId===r.id).map(x=><Link className="text-sm text-primary underline" key={x.cmsSlug} href={'/content/'+x.cmsSlug}>Read published reference</Link>)}</div>)}</div>:<div className="rounded-xl border border-dashed bg-card p-5 text-sm text-muted-foreground">{items.length?'No matching listings. Try another filter.':kind==='tour'?'No live booking dates yet. Contact a guide in the visitor listings below.':'No published listings in this section yet.'}</div>}</div>
 {section&&<MarketplaceCatalogue section={section} language={language} search={query} hideLinkedIds={ids} categoryId={section==='businesses'?category:undefined}/>}</div>;
}
