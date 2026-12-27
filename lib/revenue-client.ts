'use client';
import {useCallback,useEffect,useState} from 'react';
export const ngn=(minor:number)=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN'}).format(minor/100);
export async function api(path:string,body?:object){const r=await fetch('/api/hub/'+path,{cache:'no-store',method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:undefined,body:body&&JSON.stringify(body)});const j=await r.json();if(!r.ok)throw new Error(j.error||'Request failed.');return j;}
export function useRevenue(query:string){
 const [data,setData]=useState<any>(),[message,setMessage]=useState('');
 const load=useCallback(()=>api('revenue?'+query).then(setData).catch(e=>setMessage(e.message)),[query]);
 useEffect(()=>{void load();},[load]);
 return {data,message,setMessage,load};
}
