'use client';
import {useEffect} from 'react';
export function LegacyPreview({module,links=[]}:{module:string;links?:{href:string;label:string}[]}){
 useEffect(()=>{const handler=(e:Event)=>{const target=e.target;if(target instanceof HTMLFormElement&&target.closest('[data-legacy-preview]')&&!target.closest('[data-live-form]')){e.preventDefault();e.stopImmediatePropagation();window.location.assign('/hub/'+module);}};document.addEventListener('submit',handler,true);return()=>document.removeEventListener('submit',handler,true);},[module]);
 return null;
}
