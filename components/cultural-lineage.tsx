'use client';
import {useState} from 'react';
import {type CultureRecord} from '@/lib/culture';
import {compareRoyalProfiles} from '@/lib/royal-lineage-references';
import {safeMediaUrl,cmsUrl} from '@/lib/cms';
import {ExternalLink,Crown} from '@/components/icons';
import {RoyalPortrait,RoyalImageCredit} from '@/components/royal-portrait';
import Link from 'next/link';
export function CulturalLineage({rows}:{rows:CultureRecord[]}){
 const [query,setQuery]=useState(''),[dynasty,setDynasty]=useState('all');
 const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const dynasties=Array.from(new Set(rows.map(r=>String(r.dynasty||'')).filter(Boolean)));
 const sorted=[...rows].sort(compareRoyalProfiles).filter(r=>(dynasty==='all'||r.dynasty===dynasty)&&normalize([r.name,r.reign,r.dynasty,r.note,r.successionNumber].join(' ')).includes(normalize(query.trim())));
 return <div className="space-y-3"><p className="text-sm text-muted-foreground">Explore the succession in reverse order. Expand a profile for historical details and references.</p>
 <div className="flex flex-wrap items-center gap-2"><input type="search" placeholder="Search Oonis by name or reign" aria-label="Search royal lineage" className="rounded-lg border bg-background p-2 flex-1 min-w-[160px]" value={query} onChange={e=>setQuery(e.target.value)}/><select className="rounded-lg border bg-background p-2" aria-label="Filter royal lineage" value={dynasty} onChange={e=>setDynasty(e.target.value)}><option value="all">All dynasties</option>{dynasties.map(d=><option key={d}>{d}</option>)}</select><span className="text-sm text-muted-foreground" role="status">{sorted.length} profiles</span></div>{!sorted.length&&<p>No matching royal profiles.</p>}<ol className="culture-lineage-list royal-timeline">{sorted.map((row)=>{
  const sources=[{label:row.sourceLabel,url:row.sourceUrl},{label:row.additionalSourceLabel,url:row.additionalSourceUrl}].filter(s=>typeof s.url==='string'&&/^https:\/\//i.test(s.url)&&safeMediaUrl(s.url));
  return <li key={row.id} className="culture-lineage-node"><details open={row.isCurrent===true}><summary className="flex flex-wrap items-center gap-3 cursor-pointer p-4"><RoyalPortrait row={row}/><span className="flex-1 min-w-[140px]">{row.successionNumber>0&&<span className="block text-xs font-semibold text-primary/75">No. {row.successionNumber}</span>}<strong className="block text-base sm:text-lg">{row.name}</strong><span className="text-sm text-muted-foreground">{[row.reign,row.dynasty].filter(Boolean).join(' · ')}</span></span>{row.isCurrent&&<span className="flex items-center gap-1 rounded-full bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground"><Crown className="h-3.5 w-3.5"/>Current Ooni</span>}</summary><div className="px-4 pb-4 space-y-2">{row.referenceType&&<p className="text-xs font-medium text-primary">{row.referenceType}</p>}{row.note&&<p className="text-sm leading-relaxed">{row.note}</p>}{row.parentName&&<p className="text-sm text-muted-foreground">Recorded parent: {row.parentName}</p>}<RoyalImageCredit row={row}/>{sources.length>0&&<div className="flex flex-wrap items-center gap-x-4 gap-y-2">{sources.map((s,i)=><a key={i} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex gap-1 items-center text-xs text-primary underline underline-offset-2"><ExternalLink className="h-3 w-3 shrink-0"/>{s.label||'Historical source'}</a>)}</div>}{row.cmsSlug&&<Link href={cmsUrl(row.cmsSlug)} className="culture-link text-sm">Published profile</Link>}</div></details></li>;
 })}</ol></div>;
}
