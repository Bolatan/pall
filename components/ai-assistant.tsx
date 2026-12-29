'use client';
import {useState,type FormEvent} from 'react';
import Link from 'next/link';
import {Button} from '@/components/ui/button';
import {useLanguage} from '@/components/language-provider';
import {type AiResponse,type AiHistory,modeLabel} from '@/lib/hub/ai-assistant';
type Turn={question:string;result:AiResponse};
const labels:Record<string,string>={date:'Published date',endDate:'Closing date',location:'Location',traditionalTitle:'Traditional title',period:'Period',category:'Category',price:'Published price (NGN)',ticketCategory:'Ticket category',programme:'Programme',source:'Published source',organisation:'Organisation',employer:'Employer',requirements:'Requirements',country:'Country',city:'City',languages:'Languages',itinerary:'Itinerary',durationDays:'Duration (days)',benefits:'Benefits',severity:'Notice type',progress:'Progress (%)',budget:'Budget (NGN)',target:'Target (NGN)',capacity:'Published capacity'};
const examples=['What is the history of Ilé-Ifẹ̀?','What is the significance of the Olojo Festival?','Which approved community events are coming up?','Tell me about sacred landmarks in Ilé-Ifẹ̀.','Where can I explore published oral histories and traditional quarters?','How can I discover local artisan storefronts?'];
export default function AiAssistant(){
 const {language}=useLanguage(),[question,setQuestion]=useState(''),[turns,setTurns]=useState<Turn[]>([]),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function ask(e:FormEvent){
  e.preventDefault();if(busy||!question.trim())return;
  const asked=question.trim(),history:AiHistory[]=turns.slice(-4).map(t=>({question:t.question,answer:t.result.answer}));
  setBusy(true);setError('');
  try{
   const response=await fetch('/api/hub/assistant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:asked,language,history}),cache:'no-store'});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||'The guide could not complete your request.');
   setTurns(previous=>[...previous,{question:asked,result:data}].slice(-12));setQuestion('');
  }catch(e){setError(e instanceof Error?e.message:'The guide could not complete your request.');}
  finally{setBusy(false);}
 }
 return <section className="culture-panel p-4 sm:p-6" aria-label="Ife community guide">
  <div className="flex flex-wrap items-start justify-between gap-3"><div className="max-w-3xl"><h2 className="text-xl font-semibold">Ask the Ilé-Ifẹ̀ guide</h2><p className="mt-2 text-muted-foreground">Ask about Ilé-Ifẹ̀ and the platform. The guide checks approved community records and published website content first, then Groq knowledge and, if needed, web search. Source labels distinguish internal information from external results.</p></div><Button variant="outline" disabled={busy||!turns.length} onClick={()=>{setTurns([]);setQuestion('');setError('');}}>New conversation</Button></div>
  {!turns.length&&<div className="mt-5 grid gap-2 sm:grid-cols-2">{examples.map(q=><button type="button" className="rounded-lg border border-gold/40 bg-muted/30 px-4 py-3 text-left text-sm hover:border-primary hover:bg-muted" key={q} disabled={busy} onClick={()=>setQuestion(q)}>{q}</button>)}</div>}
  <div className="mt-5 space-y-5" aria-live="polite">
   {turns.map(({question:asked,result},i)=><article className="ife-chat-turn space-y-3" key={i}>
    <p className="ml-auto w-fit max-w-full rounded-xl bg-primary px-4 py-3 text-primary-foreground sm:max-w-[85%]"><span className="sr-only">Your question: </span>{asked}</p>
    <div className="rounded-xl border bg-muted/30 p-4 sm:p-5">
     <p className={'mb-3 inline-block rounded-md px-3 py-1 text-sm font-semibold '+(result.mode==='ai'||result.mode==='application'?'bg-primary/10 text-primary':result.mode==='general'||result.mode==='web'||result.mode==='web_search'||result.mode==='unverified'?'bg-amber-100 text-amber-900':'bg-muted text-foreground')}>{modeLabel[result.mode]}</p>
     <p className="whitespace-pre-wrap break-words leading-relaxed">{result.answer}</p>
     {(result.mode==='general'||result.mode==='web'||result.mode==='web_search')&&<p className="mt-3 text-sm text-muted-foreground">General AI knowledge and search snippets may be incomplete, outdated or inaccurate. Confirm current official details with an authorised source.</p>}
     {result.sources.length>0&&<div className="mt-4 space-y-2"><h3 className="text-sm font-semibold">{result.mode==='web'||result.mode==='web_search'?'Web search sources':'Published sources'}</h3>{result.sources.map(s=><div key={s.id} className="rounded-lg border bg-card p-3">
      <p className="mb-1 text-xs font-medium text-muted-foreground">{s.origin==='web'?'External search result':s.origin==='application'?'Published application page':'Approved community record'}</p>{s.origin==='web'?<a className="font-semibold text-primary underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a>:<Link className="font-semibold text-primary underline" href={s.url}>{s.title}</Link>}<p className="mt-1 whitespace-pre-wrap break-words text-sm">{s.description}</p>
      {Object.keys(s.details||{}).length>0&&<dl className="mt-2 grid gap-2 text-sm sm:grid-cols-2">{Object.entries(s.details).map(([key,value])=><div className="min-w-0" key={key}><dt className="font-medium text-muted-foreground">{labels[key]||key}</dt><dd className="break-words">{String(value)}</dd></div>)}</dl>}
     </div>)}</div>}
     {result.mode==='unverified'&&!result.sources.length&&<Link href="/hub" className="mt-3 inline-block text-primary underline">Browse the community hub</Link>}
    </div>
   </article>)}
   {busy&&<p role="status" className="flex items-center gap-3 rounded-lg bg-muted p-3"><span className="inline-flex gap-1 shrink-0" aria-hidden="true">{[0,1,2].map(i=><span key={i} className="ife-typing-dot h-2 w-2 rounded-full bg-primary"/>)}</span><span>Checking published information and available fallback sources…</span></p>}
  </div>
  {error&&<p role="alert" className="mt-4 rounded-lg border border-destructive p-3 text-destructive">{error}</p>}
  <form onSubmit={ask} className="mt-5 grid gap-3"><label className="font-medium" htmlFor="ife-guide-question">{turns.length?'Ask a follow-up question':'Your question'}</label><textarea id="ife-guide-question" required maxLength={500} rows={3} disabled={busy} className="w-full rounded-lg border bg-background p-3" value={question} onChange={e=>setQuestion(e.target.value)} placeholder={turns.length?'Tell me more about that…':'Ask about Ilé-Ifẹ̀ history, culture or community services'}/><div className="flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-muted-foreground">Questions may be processed by Groq and, if needed, a configured web search provider. Avoid entering personal or confidential details.</p><Button type="submit" disabled={busy||!question.trim()}>{busy?'Preparing answer…':'Ask guide'}</Button></div></form>
 </section>;
}
