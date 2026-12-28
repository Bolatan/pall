'use client';
import Link from 'next/link';
import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {useRevenue,api,ngn} from '@/lib/revenue-client';
const box='grid gap-3 rounded-xl border bg-card p-5',input='rounded-md border bg-background px-3 py-2 text-sm';
export function RevenueWorkspace({section='all'}:{section?:'all'|'promotions'|'earnings'|'documents'}){
 const {data,message,setMessage}=useRevenue('view=mine');
 const [plan,setPlan]=useState(''),[provider,setProvider]=useState('paystack'),[busy,setBusy]=useState(false);
 async function buy(targetRecordId:string){setBusy(true);try{const r=await api('payments',{recordId:plan,targetRecordId,provider,quantity:1});window.location.assign(r.checkoutUrl);}catch(e:any){setMessage(e.message);setBusy(false);}}
 if(!data)return <p className="container p-8">{message||'Loading…'}</p>;
 const e=data.earnings;
 return <div className={section==='all'?'container grid gap-6 px-5 py-8':'grid gap-6'}>
  {section==='all'&&<h1 className="text-3xl font-bold text-primary">Adverts and earnings</h1>}{message&&<p role="alert" className="rounded-md bg-muted p-3 text-sm">{message}</p>}
  {['all','promotions'].includes(section)&&<section className={box}><h2 className="text-xl font-semibold">Feature a listing (one-time payment)</h2>
   <select aria-label="Advert plan" className={input} value={plan} onChange={x=>setPlan(x.target.value)}><option value="">Choose a plan</option>{data.plans.map((p:any)=><option key={p.id} value={p.id}>{p.title}: {ngn(p.fields.price*100)} for {p.fields.durationDays} days</option>)}</select>
   <select aria-label="Payment provider" className={input} value={provider} onChange={x=>setProvider(x.target.value)}><option value="paystack">Paystack</option><option value="flutterwave">Flutterwave</option></select>
   {!data.listings.length&&<p className="text-sm">You need an approved product, service, guide, tour or classified listing first. <Link className="underline" href="/vendor/dashboard?tab=products">Add one</Link></p>}
   {data.listings.map((l:any)=>{const left=Math.ceil((Date.parse(l.featuredUntil||'')-Date.now())/86400000);return <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-3"><span><b>{l.title}</b><br/><span className="text-sm">{left>0?`Featured: ${left} day(s) left${left<=3?' (expiring soon)':''}`:l.featuredUntil?'Expired':'Not featured'}</span></span><Button disabled={busy||!plan} onClick={()=>buy(l.id)}>{l.featuredUntil?'Renew':'Buy'}</Button></div>})}
  </section>}
  {["all","earnings"].includes(section)&&<section className={box}><h2 className="text-xl font-semibold">Vendor earnings</h2><p>Sales {ngn(e.gross)} · Commission {ngn(e.commission)} · Earned {ngn(e.earned)}<br/>Held until fulfilled {ngn(e.held)} · Settled {ngn(e.settled)} · <b>Available {ngn(e.available)}</b></p>
   {e.settlements.map((s:any)=><p key={s.id} className="border-t pt-2 text-sm">{s.createdAt.slice(0,10)} · {ngn(s.amountMinor)} · Ref {s.reference}</p>)}</section>}
  {["all","documents"].includes(section)&&<section className={box}><h2 className="text-xl font-semibold">Invoices and receipts</h2>{data.documents.map((d:any)=><Link key={d.reference} className="border-t pt-2 text-sm underline" href={'/revenue/invoice?ref='+d.reference}>{d.state==='paid'?'Receipt':'Invoice'} · {d.recordTitle} · {ngn(d.amountMinor)} · {d.createdAt.slice(0,10)} · {d.state}</Link>)}{!data.documents.length&&<p className="text-sm">No payments yet.</p>}</section>}
 </div>;
}
