'use client';
import { Fragment,useEffect,useState } from 'react';
import {ContentLoading} from '@/components/content-loading';
import {sections} from '@/lib/content';
import {usePathname} from 'next/navigation';
import {useAuth} from '@/components/auth-provider';
export function ContentGate({children}:{children:React.ReactNode}){
 const {user,isLoading}=useAuth();
 const pathname=usePathname()||'/';
 const bypass=pathname.startsWith('/admin')||pathname==='/content'||pathname.startsWith('/content/');
 const identity=user?.id+':'+user?.membershipStatus;
 const [loaded,setLoaded]=useState(''),[version,setVersion]=useState(0),[epoch,setEpoch]=useState(0),[error,setError]=useState(false);
 const refresh=()=>setVersion(v=>v+1);
 const requestKey=identity+':'+pathname+':'+version;
 useEffect(()=>{
  if(isLoading||bypass){setLoaded('');return;}
  let active=true;setError(false);
  fetch('/api/content',{cache:'no-store'}).then(async res=>{if(!res.ok)throw new Error('Content unavailable');return res.json();}).then(r=>{
   if(!active)return;
   for(const [key,items] of Object.entries(sections))items.splice(0,items.length,...(r.content[key]||[]));
   setLoaded(requestKey);setEpoch(v=>v+1);
  }).catch(()=>{if(!active)return;for(const items of Object.values(sections))items.splice(0,items.length);setError(true);setLoaded(requestKey);setEpoch(v=>v+1);});
  return()=>{active=false;};
 },[requestKey,isLoading,bypass]);
 useEffect(()=>{window.addEventListener('cms-updated',refresh);return()=>window.removeEventListener('cms-updated',refresh);},[]);
 if(bypass)return <>{children}</>;
 if(isLoading||loaded!==requestKey)return <ContentLoading label="Loading Ilé-Ifẹ̀ community…" fullPage/>;
 return <Fragment key={identity+':'+epoch}>{error&&<div className="p-3 text-center bg-amber-100 text-amber-900" role="alert">Website content is temporarily unavailable. <button onClick={refresh} className="underline font-medium">Retry</button></div>}{children}</Fragment>;
}
