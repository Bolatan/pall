'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import {observeEditorialMotion,publicMotionPath} from '@/lib/site-motion';

export function SiteMotion(){
 const path=usePathname()||'/';
 useEffect(()=>{
  const root=document.getElementById('main-content');
  if(!root)return;
  const enabled=publicMotionPath(path);
  root.dataset.ifeMotion=enabled?'public':'quiet';
  if(!enabled||typeof window.matchMedia!=='function')return ()=>{delete root.dataset.ifeMotion;};
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let stop=()=>{};
  const sync=()=>{stop();stop=reduced.matches?()=>{}:observeEditorialMotion(root);};
  sync();
  // Older browsers use addListener rather than addEventListener on MediaQueryList.
  if(reduced.addEventListener)reduced.addEventListener('change',sync);else reduced.addListener(sync);
  return ()=>{stop();if(reduced.removeEventListener)reduced.removeEventListener('change',sync);else reduced.removeListener(sync);delete root.dataset.ifeMotion;};
 },[path]);
 return null;
}
