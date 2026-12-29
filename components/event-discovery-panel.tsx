'use client';
import {useEffect,useState} from 'react';
import {Button} from '@/components/ui/button';
import {Search,Calendar} from '@/components/icons';
type Scan={state:string;finishedAt?:string;sourcesFound?:number;eligible?:number;added?:number;updated?:number;duplicates?:number;skipped?:number;failedQueries?:number;reason?:string};
export function EventDiscoveryPanel({onImported,onReview}:{onImported:()=>void;onReview:()=>void}){
 const [configured,setConfigured]=useState<boolean>(),[providers,setProviders]=useState<string[]>([]),[scan,setScan]=useState<Scan|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function status(){const r=await fetch('/api/admin/events/discovery',{cache:'no-store'}),j=await r.json();if(!r.ok)throw new Error(j.error||'Cannot load discovery status.');setConfigured(j.configured);setProviders(j.providers||[]);setScan(j.lastScan);}
 useEffect(()=>{void status().catch(e=>setError(e.message));},[]);
 async function run(){setBusy(true);setError('');try{
  const r=await fetch('/api/admin/events/discovery',{method:'POST',cache:'no-store'}),j=await r.json();if(!r.ok)throw new Error(j.error||'Discovery failed.');
  if(j.state==='already_running'){setError('A scan is already running. Try refreshing shortly.');return;}
  setScan(j);onImported();await status();
 }catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 return <section className="culture-panel rounded-xl border p-4 space-y-3" aria-label="Upcoming event discovery">
  <div className="flex flex-wrap gap-3 justify-between items-start"><div className="space-y-1"><h3 className="flex items-center gap-2 font-semibold text-primary"><Calendar className="h-5 w-5"/>Upcoming event discovery</h3><p className="text-sm text-muted-foreground">Search public announcements for future, dated events in Ilé-Ifẹ̀. New results enter Pending review; nothing is automatically published or ticketed.</p></div><div className="flex flex-wrap gap-2"><Button disabled={busy||configured!==true} onClick={()=>void run()}><Search className="h-4 w-4 mr-2"/>{busy?'Discovering…':'Discover upcoming events'}</Button><Button variant="outline" onClick={onReview}>Review pending events</Button></div></div>
  <p className="text-sm">{configured===undefined?'Checking search configuration…':configured?`Web search configured${providers.length?' ('+providers.join(' → ')+')':''} · Daily maintenance scan (7 am WAT; execution time may vary).`:'Set TAVILY_API_KEY (recommended), BRAVE_SEARCH_API_KEY or SERPER_API_KEY to enable search. Scheduled scanning also requires CRON_SECRET.'}</p>
  {scan&&<div className="space-y-1 text-sm" role="status"><p className="font-medium">{scan.state.replace(/_/g,' ')}{scan.finishedAt?' · '+new Date(scan.finishedAt).toLocaleString('en-NG',{timeZone:'Africa/Lagos'}):''}</p><p>{scan.sourcesFound??0} sources · {scan.added??0} new review items · {scan.updated??0} updated reminders · {scan.duplicates??0} duplicates · {scan.skipped??0} insufficient evidence · {scan.failedQueries??0} failed searches</p>{scan.reason&&<p className="text-muted-foreground">{scan.reason.replace(/_/g,' ')}</p>}</div>}
  {error&&<p className="text-destructive text-sm" role="alert">{error}</p>}
 </section>;
}
