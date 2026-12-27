'use client';
import {useEffect,useState} from 'react';
import {useAuth} from '@/components/auth-provider';
const box='w-full rounded-md border bg-background px-3 py-2 text-sm',button='rounded-md border px-3 py-2 text-sm';
export function CategoryField({label,required,value,onChange}:{label:string;required?:boolean;value:string;onChange:(v:string)=>void}){
 const {user}=useAuth(),[items,setItems]=useState<string[]>([]),[editing,setEditing]=useState<string|null>(null),[name,setName]=useState(''),[message,setMessage]=useState('');
 const canManage=!!user&&['SUPER_ADMIN','PALACE_ADMIN','UNION_OFFICER','CONTENT_EDITOR'].includes(user.role);
 useEffect(()=>{fetch('/api/hub/categories',{cache:'no-store'}).then(r=>r.json()).then(j=>j.categories?setItems(j.categories):setMessage(j.error)).catch(()=>setMessage('Categories could not be loaded. Refresh to try again.'));},[]);
 async function save(){
  const r=await fetch('/api/hub/categories',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,previous:editing||''})}),j=await r.json();
  if(!r.ok){setMessage(j.error);return;}
  setItems(j.categories);onChange(name.trim());setEditing(null);setMessage('Category saved.');
 }
 const shown=value&&!items.includes(value)?[value,...items]:items;
 return <div className="grid gap-2"><label className="grid gap-1 text-sm font-medium">{label}{required?' *':''}<select className={box} required={required} value={value} onChange={e=>onChange(e.target.value)}><option value="">Select</option>{shown.map(x=><option key={x}>{x}</option>)}</select></label>
  {canManage&&(editing===null?<div className="flex flex-wrap gap-2"><button type="button" className={button} onClick={()=>{setEditing('');setName('');setMessage('');}}>New category</button><button type="button" className={button} disabled={!items.includes(value)} onClick={()=>{setEditing(value);setName(value);setMessage('');}}>Edit selected</button></div>
  :<div className="flex flex-wrap gap-2"><input aria-label="Category name" maxLength={60} className={box+' max-w-xs'} value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();void save();}}}/><button type="button" className={button} onClick={()=>void save()}>Save category</button><button type="button" className={button} onClick={()=>setEditing(null)}>Cancel</button></div>)}
  {message&&<p role="status" className="text-sm">{message}</p>}</div>;
}
