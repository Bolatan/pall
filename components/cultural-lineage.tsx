import {lineageForest,type CultureRecord} from '@/lib/culture';
import {safeMediaUrl,cmsUrl} from '@/lib/cms';
import {ifeImages} from '@/lib/ife-theme';
import {ExternalLink} from '@/components/icons';
import Link from 'next/link';
export function CulturalLineage({rows}:{rows:CultureRecord[]}){
 const forest=lineageForest(rows);
 function branch(row:CultureRecord,depth=0):React.ReactNode{
  const children=forest.children(String(row.id)),photo=safeMediaUrl(row.image)||(row.isCurrent?ifeImages.ooni:'');
  const sources=[{label:row.sourceLabel,url:row.sourceUrl},{label:row.additionalSourceLabel,url:row.additionalSourceUrl}].filter(s=>typeof s.url==='string'&&/^https:\/\//i.test(s.url)&&safeMediaUrl(s.url));
  return <li key={row.id} className="culture-lineage-node"><details open={depth===0}><summary className="flex flex-wrap items-center gap-3 cursor-pointer p-4">{photo&&<img src={photo} alt={row.imageCaption||''} loading="lazy" className="h-16 w-14 object-cover rounded-t-3xl border border-gold"/>}<span className="flex-1"><strong className="block">{row.name}</strong><span className="text-sm text-muted-foreground">{[row.reign,row.dynasty].filter(Boolean).join(' · ')}</span></span>{row.isCurrent&&<span className="text-xs font-semibold text-primary">Current Ooni</span>}</summary><div className="px-4 pb-4 space-y-2">{row.referenceType&&<p className="text-xs font-medium text-primary">{row.referenceType}</p>}{row.note&&<p className="text-sm leading-relaxed">{row.note}</p>}{row.parentName&&<p className="text-sm text-muted-foreground">Recorded parent: {row.parentName}</p>}{row.imageCaption&&photo&&<p className="text-xs text-muted-foreground">{row.imageCaption}</p>}{sources.length>0&&<div className="flex flex-wrap items-center gap-x-4 gap-y-2">{sources.map((s,i)=><a key={i} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex gap-1 items-center text-xs text-primary underline underline-offset-2"><ExternalLink className="h-3 w-3 shrink-0"/>{s.label||'Historical source'}</a>)}</div>}{row.cmsSlug&&<Link href={cmsUrl(row.cmsSlug)} className="culture-link text-sm">Published profile</Link>}{children.length>0&&<ul className="culture-lineage-list mt-4">{children.map(r=>branch(r,depth+1))}</ul>}</div></details></li>;
 }
 return <div className="space-y-3"><p className="text-sm text-muted-foreground">{forest.hasRelationships?'Expand the published family branches to explore recorded relationships.':'Expand each royal profile to explore its historical references.'}</p><ul className="culture-lineage-list">{forest.roots.map(r=>branch(r))}</ul></div>;
}
