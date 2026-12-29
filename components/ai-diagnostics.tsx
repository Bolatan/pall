'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {Button} from '@/components/ui/button';
import {RouteIcon} from '@/components/route-icon';
import {getKind} from '@/lib/hub/catalog';
import {sectionLabels} from '@/lib/cms';
type Count={_id:string;count:number};
type Attempt={startedAt:string;purpose:string;ok?:boolean;reason?:string;status?:number;durationMs:number};
type Diagnostics={provider:string;model:string;configured:boolean;windowDays:number;retentionDays:number;counts:Count[];cmsCounts:Count[];publicPages:number;webSearch:{configured:boolean;providers?:string[];providerMetrics?:{_id:string;calls:number;success:number;failures:number}[];dailyLimit:number;metrics:{calls:number;success:number;failures:number}};modes:Count[];purposes:Count[];metrics:{calls:number;success:number;failures:number;promptTokens:number;completionTokens:number;avgLatencyMs:number};recent:Attempt[];last:Attempt|null};
type Test={connected:boolean;reason?:string;durationMs:number};
const reasons:Record<string,string>={not_configured:'GROQ_API_KEY is missing',authentication:'Groq rejected the API credentials or access to the model',rate_limited:'Groq rate or quota limit reached',timeout:'Connection timed out',network:'Network connection failed',upstream:'Groq returned an upstream error',invalid_response:'Groq returned an invalid or unexpected response'};
const modes:Record<string,string>={ai:'Approved community answers',application:'Published application answers',general:'General knowledge answers',web:'Web-grounded answers',web_search:'External search results',search:'Published record search',unverified:'Official information / verification required',unavailable:'Unavailable'};
const purpose:Record<string,string>={expand:'Semantic search expansion',grounded:'Grounded answer',general:'General answer',web:'Web-result synthesis',diagnostic:'Connection test'};
const panel='rounded-xl border bg-card p-5 shadow-sm';
const time=(date:string)=>new Date(date).toLocaleString('en-NG',{timeZone:'Africa/Lagos'});
async function request(method='GET'){
 const response=await fetch('/api/admin/ai',{method,cache:'no-store'});
 const data=await response.json();if(!response.ok)throw new Error(data.error||'Request failed.');return data;
}
export default function AiDiagnostics(){
 const [data,setData]=useState<Diagnostics>(),[test,setTest]=useState<Test>(),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function refresh(){setBusy(true);setError('');try{setData(await request());}catch(e){setError(e instanceof Error?e.message:'Unable to load diagnostics.');}finally{setBusy(false);}}
 useEffect(()=>{void refresh();},[]);
 async function testConnection(){setBusy(true);setError('');setTest(undefined);try{setTest(await request('POST'));setData(await request());}catch(e){setError(e instanceof Error?e.message:'Connection test failed.');}finally{setBusy(false);}}
 const number=(n:number)=>n.toLocaleString('en-NG');
 return <main>
  <section className="relative overflow-hidden bg-primary text-white"><div className="absolute inset-0 bg-[url('/ife/palace.webp')] bg-cover bg-center opacity-25"/><div className="container relative px-5 py-12"><Link href="/admin" className="text-sm text-white/90 underline">Community administration</Link><h1 className="mt-4 flex items-center gap-3 text-3xl font-bold md:text-5xl"><RouteIcon href="/admin/ai" className="h-9 w-9 text-gold"/>AI assistant diagnostics</h1><p className="mt-3 text-white/90">Provider health, approved knowledge sources and usage monitoring.</p></div></section>
  <div className="container max-w-6xl space-y-5 px-5 py-8">
   <div className="flex flex-wrap gap-3"><Button disabled={busy} onClick={testConnection}>{busy?'Please wait…':'Test Groq connection'}</Button><Button variant="outline" disabled={busy} onClick={refresh}>Refresh metrics</Button><Button asChild variant="outline"><Link href="/hub/assistant">Open the guide</Link></Button></div>
   {error&&<p role="alert" className="rounded-lg border border-destructive p-4 text-destructive">{error}</p>}
   {test&&<div role="status" className={panel}><b>{test.connected?'Groq connection successful':'Groq connection test failed'}</b><p>{test.connected?'The configured model returned a valid diagnostic response.':reasons[test.reason||'']||'Check the provider configuration.'} · {number(test.durationMs)} ms</p></div>}
   {!data&&!error&&<p role="status">Loading diagnostics…</p>}
   {data&&<>
    <div className="grid gap-4 md:grid-cols-3">
     <div className={panel}><p className="text-muted-foreground">Provider</p><b className="text-2xl text-primary">{data.provider}</b><p className="mt-1 break-all text-sm">{data.model}</p></div>
     <div className={panel}><p className="text-muted-foreground">Configuration</p><b className="text-xl">{data.configured?'API key configured':'API key missing'}</b><p className="mt-1 text-sm text-muted-foreground">{data.configured?'Use the connection test to verify access.':'Set GROQ_API_KEY in your hosting environment and redeploy.'}</p></div>
     <div className={panel}><p className="text-muted-foreground">Approved public records</p><b className="text-2xl text-primary">{number(data.counts.reduce((n,c)=>n+c.count,0))}</b><p className="mt-1 text-sm">Private, draft and members-only records are excluded.</p></div>
    </div>
    <div className="grid gap-4 md:grid-cols-2">
     <section className={panel}><h2 className="text-lg font-semibold">Published application knowledge</h2><p className="mt-2 text-2xl font-bold text-primary">{number((data.cmsCounts||[]).reduce((n,c)=>n+c.count,0)+(data.publicPages||0))}</p><p className="text-sm text-muted-foreground">Published CMS articles and public page entries. Sample and private records excluded.</p><ul className="mt-3 grid gap-1 sm:grid-cols-2">{(data.cmsCounts||[]).map(c=><li key={c._id} className="flex gap-2 justify-between text-sm"><span>{sectionLabels[c._id]||c._id}</span><b>{c.count}</b></li>)}</ul><Link href="/admin/content" className="mt-4 inline-block text-primary underline">Manage published content</Link></section>
     <section className={panel}><h2 className="text-lg font-semibold">Web search fallback</h2><p className="mt-2 font-medium">{data.webSearch?.configured?'Configured: '+(data.webSearch.providers?.join(' → ')||'Web search'):'Set TAVILY_API_KEY, BRAVE_SEARCH_API_KEY or SERPER_API_KEY'}</p><p className="text-sm text-muted-foreground">Searches are used only after internal and general knowledge cannot establish an answer. Shared daily request cap (including fallback attempts): {data.webSearch?.dailyLimit||25}.</p><p className="mt-3 text-sm">Last 7 days: {data.webSearch?.metrics?.calls||0} attempts · {data.webSearch?.metrics?.success||0} successful · {data.webSearch?.metrics?.failures||0} failed.</p>{data.webSearch?.providerMetrics?.map(p=><p key={p._id} className="text-sm capitalize">{p._id}: {p.calls} attempts · {p.success} successful · {p.failures} failed</p>)}</section>
    </div>
    <section className={panel}><h2 className="text-xl font-semibold">Last {data.windowDays} days</h2><div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
     {[
       ['Assistant requests',data.modes.reduce((n,m)=>n+m.count,0)],['Provider attempts',data.metrics.calls],['Successful attempts',data.metrics.success],['Failed attempts',data.metrics.failures],['Input tokens',data.metrics.promptTokens],['Output tokens',data.metrics.completionTokens],['Average latency (ms)',Math.round(data.metrics.avgLatencyMs||0)],['Successful connection rate',data.metrics.calls?Math.round(100*data.metrics.success/data.metrics.calls)+'%':'—']
     ].map(([label,value])=><div key={label} className="rounded-lg border bg-muted/30 p-3"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-1 text-xl font-semibold tabular-nums">{typeof value==='number'?number(value):value}</p></div>)}
    </div><p className="mt-3 text-sm text-muted-foreground">Provider attempts include search expansion, answers and connection tests. Token counts are provider-reported, not billing estimates.</p></section>
    <div className="grid gap-4 md:grid-cols-2">
     <section className={panel}><h2 className="text-xl font-semibold">Answer outcomes</h2><ul className="mt-3 space-y-2">{Object.entries(modes).map(([id,label])=><li className="flex justify-between gap-3 border-b py-2" key={id}><span>{label}</span><b>{number(data.modes.find(x=>x._id===id)?.count||0)}</b></li>)}</ul></section>
     <section className={panel}><h2 className="text-xl font-semibold">Provider activity</h2><ul className="mt-3 space-y-2">{Object.entries(purpose).map(([id,label])=><li className="flex justify-between gap-3 border-b py-2" key={id}><span>{label}</span><b>{number(data.purposes.find(x=>x._id===id)?.count||0)}</b></li>)}</ul>{data.last&&<p className="mt-3 text-sm">Last attempt: {time(data.last.startedAt)} · {data.last.ok?'Successful':reasons[data.last.reason||'']||'Failed'}</p>}</section>
    </div>
    <section className={panel}><h2 className="text-xl font-semibold">Searchable knowledge by record type</h2>{!data.counts.length?<p className="mt-3">No approved public records yet. Add content and approve it in the moderation queue.</p>:<ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{data.counts.map(c=><li key={c._id} className="flex justify-between gap-3 rounded border p-3"><span>{getKind(c._id)?.label||c._id}</span><b>{number(c.count)}</b></li>)}</ul>}<Link href="/hub/review" className="mt-4 inline-block font-medium text-primary underline">Review community records</Link></section>
    <section className={panel}><h2 className="text-xl font-semibold">Recent provider failures</h2>{data.recent.length?<div className="mt-3 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b"><th className="p-3">Time (WAT)</th><th className="p-3">Operation</th><th className="p-3">Reason</th><th className="p-3">HTTP</th><th className="p-3">Latency</th></tr></thead><tbody>{data.recent.map((r,i)=><tr key={r.startedAt+i} className="border-b"><td className="p-3 whitespace-nowrap">{time(r.startedAt)}</td><td className="p-3">{purpose[r.purpose]||r.purpose}</td><td className="p-3">{reasons[r.reason||'']||'Provider error'}</td><td className="p-3">{r.status||'—'}</td><td className="p-3">{number(r.durationMs)} ms</td></tr>)}</tbody></table></div>:<p className="mt-3">No failures recorded in this period.</p>}<p className="mt-4 text-sm text-muted-foreground">Metrics expire after {data.retentionDays} days. Questions, answers, personal identifiers, secrets and raw provider errors are not logged.</p></section>
   </>}
  </div></main>;
}
