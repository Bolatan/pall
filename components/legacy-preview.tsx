'use client';
import {useEffect} from 'react';
export function LegacyPreview({module,links=[]}:{module:string;links?:{href:string;label:string}[]}){
 useEffect(()=>{const handler=(e:Event)=>{const target=e.target;if(target instanceof HTMLFormElement&&target.closest('[data-legacy-preview]')){e.preventDefault();e.stopImmediatePropagation();window.location.assign('/hub/'+module);}};document.addEventListener('submit',handler,true);return()=>document.removeEventListener('submit',handler,true);},[module]);
 return <p className="border-b border-gold/30 bg-muted/60 px-4 py-2 text-center text-xs">Some listings and totals are illustrative samples, not official records.</p>
}
