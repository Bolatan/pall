'use client';
import {useEffect,useState} from 'react';
import {api} from '@/lib/revenue-client';
import {legacyDirectoryCategoryId,type BusinessCategory} from '@/lib/business-categories';
import {useLanguage} from '@/components/language-provider';
export function SharedBusinessCategory({label,id,name,onChange}:{label:string;id:string;name:string;onChange:(id:string,name:string)=>void}){
 const {language}=useLanguage(),[items,setItems]=useState<BusinessCategory[]>([]),[error,setError]=useState('');
 useEffect(()=>{let active=true;api('business-categories').then(r=>{if(active)setItems(r.categories||[]);}).catch(()=>{if(active)setError('Business categories unavailable. Please refresh.');});return()=>{active=false;};},[]);
 const match=items.find(c=>c.id===id)||items.find(c=>c.id===legacyDirectoryCategoryId(name)||c.name.en.toLowerCase()===name.toLowerCase());
 const value=match?.id||(name?'existing':'');
 return <label className="grid gap-1 text-sm font-medium">{label} *<select required className="w-full rounded-md border bg-background p-2.5 text-sm" value={value} onChange={e=>{const c=items.find(x=>x.id===e.target.value);if(c)onChange(c.id,c.name.en);else if(!e.target.value)onChange('','');}}><option value="">Select business category</option>{value==='existing'&&<option value="existing">{name} (existing category)</option>}{items.map(c=><option key={c.id} value={c.id}>{language==='yo'?c.name.yo:c.name.en}</option>)}</select>{error&&<span role="alert" className="text-xs text-destructive">{error}</span>}</label>;
}
