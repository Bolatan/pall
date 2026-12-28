'use client';
import {useEffect,useState} from 'react';
import {linkedCmsKinds} from '@/lib/commerce-routes';
import {api} from '@/lib/revenue-client';
import type {HubRecord} from '@/lib/hub/catalog';
export function LiveListingLink({section,value,onChange}:{section:string;value:string;onChange:(v:string)=>void}){
 const kind=linkedCmsKinds[section],[items,setItems]=useState<HubRecord[]>([]),[error,setError]=useState('');
 useEffect(()=>{let active=true;if(!kind)return;api('records?'+new URLSearchParams({kind,scope:'public'})).then(r=>{if(active)setItems(r.records||[]);}).catch(()=>{if(active)setError('Live listings unavailable. Existing link has been preserved.');});return()=>{active=false;};},[kind]);
 if(!kind)return null;
 return <label className="grid gap-1 text-sm font-medium">Matching live listing (optional)<select className="w-full rounded-md border bg-background p-2" value={value} onChange={e=>onChange(e.target.value)}><option value="">Separate editorial reference</option>{value&&!items.some(x=>x.id===value)&&<option value={value}>Existing link — {value}</option>}{items.map(x=><option key={x.id} value={x.id}>{x.title} · {String(x.fields.location||x.id)}</option>)}</select><span className="text-xs font-normal text-muted-foreground">Choose only if both records represent the same listing. This keeps the live inventory, orders and review workflow authoritative; the editorial article remains available.</span>{error&&<span role="alert" className="text-xs text-destructive">{error}</span>}</label>;
}
