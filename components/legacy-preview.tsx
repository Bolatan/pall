'use client';
import Link from 'next/link';
import {useEffect} from 'react';
export function LegacyPreview({module,links=[]}:{module:string;links?:{href:string;label:string}[]}){
 useEffect(()=>{const handler=(e:Event)=>{const target=e.target;if(target instanceof HTMLFormElement&&target.closest('[data-legacy-preview]')){e.preventDefault();e.stopImmediatePropagation();window.location.assign('/hub/'+module);}};document.addEventListener('submit',handler,true);return()=>document.removeEventListener('submit',handler,true);},[module]);
 return <div className="border-b border-gold/30 bg-muted/60"><div className="container mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-4 lg:px-8"><p className="max-w-2xl text-sm leading-relaxed"><strong>Historical & sample reference.</strong> Use the community hub for actual submissions, reviewed listings, bookings and secure payments. Sample items and totals are not official records.</p><div className="flex flex-wrap gap-2"><Link href={'/hub/'+module} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Open live workspace</Link>{links.map(l=><Link key={l.href} href={l.href} className="rounded-md border px-3 py-2 text-sm font-semibold">{l.label}</Link>)}</div></div></div>
}
