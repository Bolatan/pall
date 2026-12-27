import {lineageForest,type CultureRecord} from '@/lib/culture';
import {safeMediaUrl,cmsUrl} from '@/lib/cms';
import {ifeImages} from '@/lib/ife-theme';
import Link from 'next/link';
export function CulturalLineage({rows}:{rows:CultureRecord[]}){
 const forest=lineageForest(rows);
 function branch(row:CultureRecord,depth=0):React.ReactNode{
  const children=forest.children(String(row.id)),photo=safeMediaUrl(row.image)||(row.isCurrent?ifeImages.ooni:'');
  return <li key={row.id} className="culture-lineage-node"><details open={depth===0}><summary className="flex flex-wrap items-center gap-3 cursor-pointer p-4">{photo&&<img src={photo} alt="" loading="lazy" className="h-16 w-14 object-cover rounded-t-3xl border border-gold"/>}<span className="flex-1"><strong className="block">{row.name}</strong><span className="text-sm text-muted-foreground">{[row.reign,row.dynasty].filter(Boolean).join(' · ')}</span></span>{row.isCurrent&&<span className="text-xs font-semibold text-primary">Current Ooni</span>}</summary><div className="px-4 pb-4 space-y-2">{row.note&&<p className="text-sm leading-relaxed">{row.note}</p>}{row.parentName&&<p className="text-sm text-muted-foreground">Recorded parent: {row.parentName}</p>}{row.cmsSlug&&<Link href={cmsUrl(row.cmsSlug)} className="culture-link text-sm">Published profile</Link>}{children.length>0&&<ul className="culture-lineage-list mt-4">{children.map(r=>branch(r,depth+1))}</ul>}</div></details></li>;
 }
 return <div className="space-y-3"><p className="text-sm text-muted-foreground">{forest.hasRelationships?'Expand the published family branches to explore recorded relationships.':'Expand each published royal profile. Family links are displayed only when explicitly recorded.'}</p><ul className="culture-lineage-list">{forest.roots.map(r=>branch(r))}</ul></div>;
}
