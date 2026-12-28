'use client';
import {AnimatedNumber} from '@/components/royal-metrics';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {ArrowRight,BookOpen,ChevronLeft,ChevronRight,RefreshCw,Users} from '@/components/icons';
import {RouteIcon} from '@/components/route-icon';
import {Button} from '@/components/ui/button';
import {ContentLoading} from '@/components/content-loading';
import type {InsightSource,InsightModule,InsightDetail,PublicationInsights} from '@/lib/server/community-insights';

const panel='rounded-xl border border-gold/20 bg-card p-4 sm:p-5 shadow-sm';
const format=(n:number)=>n.toLocaleString('en-NG');
const dateLabel=(value?:string)=>value&&Number.isFinite(Date.parse(value))?new Date(value).toLocaleDateString('en-NG',{dateStyle:'medium',timeZone:'Africa/Lagos'}):'';

export function PublicationBreakdown({publication}:{publication:PublicationInsights}){
 const [selection,setSelection]=useState<{source:InsightSource;module:InsightModule}|null>(null),[page,setPage]=useState(1),[detail,setDetail]=useState<InsightDetail>(),[loading,setLoading]=useState(false),[error,setError]=useState(''),[reload,setReload]=useState(0);
 const listRef=useRef<HTMLElement>(null);
 const source=selection?.source,moduleId=selection?.module.id;
 useEffect(()=>{
  if(!source||!moduleId)return;
  const controller=new AbortController();
  setLoading(true);setError('');setDetail(undefined);
  const params=new URLSearchParams({view:'records',source,module:moduleId,page:String(page)});
  fetch('/api/hub/summary?'+params,{cache:'no-store',signal:controller.signal}).then(async r=>{const data=await r.json();if(!r.ok)throw new Error(data.error||'Records could not be loaded.');if(!controller.signal.aborted)setDetail(data);}).catch(e=>{if(!controller.signal.aborted)setError(e.message||'Records could not be loaded.');}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
  return ()=>controller.abort();
 },[source,moduleId,page,reload,publication]);
 function select(source:InsightSource,module:InsightModule){
  setSelection({source,module});setPage(1);setDetail(undefined);setError('');setLoading(true);setReload(x=>x+1);
  // Focus the revealed panel without smooth scrolling for reduced-motion users.
  window.requestAnimationFrame(()=>listRef.current?.focus());
 }
 function group(source:InsightSource,title:string,count:number,items:InsightModule[]){
  const Icon=source==='hub'?Users:BookOpen;
  return <section className={panel+' space-y-3'}>
   <div className="flex justify-between items-start gap-3">
    <div className="flex gap-3 items-center"><span className="rounded-lg bg-primary/10 p-2.5 text-primary"><Icon className="h-5 w-5"/></span><div><h3 className="text-base sm:text-lg font-semibold">{title}</h3><p className="text-xs text-muted-foreground">{source==='hub'?'Approved public services and listings':'Published editorial and cultural content'}</p></div></div>
    <span className="rounded-full bg-gold/15 px-3 py-1 text-sm text-primary font-bold tabular-nums">{<AnimatedNumber value={count}/>}</span>
   </div>
   <div className="divide-y divide-border rounded-lg border">
    {items.map(item=><button key={item.id} type="button" onClick={()=>select(source,item)} aria-controls="insight-record-list" aria-pressed={selection?.source===source&&selection.module.id===item.id} className={'group flex w-full items-center gap-3 px-3 py-3 text-left transition-colors first:rounded-t-lg last:rounded-b-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset '+(selection?.source===source&&selection.module.id===item.id?'bg-primary/10 text-primary':'hover:bg-muted/60')}>
     <RouteIcon href={item.href} className="h-4 w-4 shrink-0 text-primary"/><span className="min-w-0 flex-1 text-sm font-medium">{item.label}</span><span className={'min-w-[2rem] text-right font-semibold tabular-nums '+(item.count?'text-primary':'text-muted-foreground')}>{format(item.count)}</span><ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden="true"/>
    </button>)}
   </div>
  </section>;
 }
 return <section id="published-breakdown" className="grid gap-4 scroll-mt-24">
  <div><h2 className="font-display text-xl font-semibold text-primary">Published records by module</h2><p className="mt-1 text-sm text-muted-foreground">Choose any module to see its public records. The total counts individual database records, not unique topics or transactions.</p></div>
  <div className="grid items-start gap-4 lg:grid-cols-2">
   {group('hub','Community Hub',publication.hubTotal,publication.hubModules)}
   {group('cms','Website CMS',publication.cmsTotal,publication.cmsSections)}
  </div>
  <section id="insight-record-list" ref={listRef} tabIndex={-1} className={panel+' scroll-mt-24 focus:outline-none grid gap-3'} aria-live="polite">
   {!selection?<p className="text-sm text-muted-foreground">Select a module above to browse the records behind its count.</p>:<>
    <div className="flex flex-wrap justify-between gap-3 items-start">
     <div><p className="text-xs text-muted-foreground">{selection.source==='hub'?'Community Hub':'Website CMS'}</p><h3 className="text-lg font-semibold">{selection.module.label}</h3>{detail&&<p className="text-sm text-muted-foreground">{format(detail.total)} public {detail.total===1?'record':'records'}</p>}</div>
     <div className="flex flex-wrap gap-2"><Button asChild variant="ghost" size="sm"><Link href="#published-breakdown">Back to modules</Link></Button><Button asChild variant="outline" size="sm"><Link href={selection.module.href}>Open module <ArrowRight className="ml-1.5 h-4 w-4"/></Link></Button></div>
    </div>
    {loading?<ContentLoading label="Loading published records…"/>:error?<div className="grid gap-2"><p role="alert" className="text-sm text-destructive">{error}</p><Button className="w-fit" size="sm" variant="outline" onClick={()=>setReload(x=>x+1)}><RefreshCw className="mr-1.5 h-4 w-4"/>Retry</Button></div>:detail&&<>
     {detail.records.length?<div className="divide-y rounded-lg border">
      {detail.records.map(r=><Link key={r.id} href={r.href} className="flex items-center gap-3 px-3 py-3 hover:bg-muted/50 focus-visible:outline-primary first:rounded-t-lg last:rounded-b-lg"><div className="min-w-0 flex-1"><p className="text-sm font-semibold break-words">{r.title}</p><p className="mt-1 text-xs text-muted-foreground">{r.category}{dateLabel(r.publishedAt)?' · '+dateLabel(r.publishedAt):''}</p></div><ArrowRight className="h-4 w-4 shrink-0 text-primary"/></Link>)}
     </div>:<p className="text-sm text-muted-foreground">No public records have been published in this module yet.</p>}
     {detail.pages>1&&<nav className="flex flex-wrap items-center justify-between gap-3" aria-label="Published record pages"><Button size="sm" variant="outline" disabled={detail.page<=1} onClick={()=>setPage(detail.page-1)}><ChevronLeft className="mr-1 h-4 w-4"/>Previous</Button><span className="text-sm text-muted-foreground">Page {format(detail.page)} of {format(detail.pages)}</span><Button size="sm" variant="outline" disabled={detail.page>=detail.pages} onClick={()=>setPage(detail.page+1)}>Next<ChevronRight className="ml-1 h-4 w-4"/></Button></nav>}
    </>}
   </>}
  </section>
 </section>;
}
