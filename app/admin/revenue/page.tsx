'use client';
import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {useRevenue,api,ngn} from '@/lib/revenue-client';
const box='grid gap-3 rounded-xl border bg-card p-5',input='rounded-md border bg-background px-3 py-2 text-sm';
const money=['gross','platform','community','vendor','expenditure'] as const;
const names={gross:'Gross collected',platform:'Platform revenue',community:'Dues and donations',vendor:'Vendor share',expenditure:'Expenditure'};
export default function RevenueAdmin(){
 const [from,setFrom]=useState(''),[to,setTo]=useState('');
 const {data,message,setMessage,load}=useRevenue(`view=platform&from=${from}&to=${to}`);
 async function act(e:React.FormEvent<HTMLFormElement>,body:object){e.preventDefault();const form=e.currentTarget;try{await api('revenue',{...body,...Object.fromEntries(new FormData(form))});setMessage('Saved.');await load();}catch(x:any){setMessage(x.message);}}
 function csv(){const lines=[['Month','Type','Count',...money.map(k=>names[k])],...data.report.map((r:any)=>[r.month,r.type,r.count,...money.map(k=>(r[k]/100).toFixed(2))])];const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.map(l=>l.join(',')).join('\n')],{type:'text/csv'}));a.download='revenue-report.csv';a.click();URL.revokeObjectURL(a.href);}
 if(!data)return <p className="container p-8">{message||'Loading…'}</p>;
 const t=data.totals;
 return <div className="container grid gap-6 px-5 py-8">
  <h1 className="text-3xl font-bold text-primary">Revenue dashboard</h1>{message&&<p role="status" className="rounded-md bg-muted p-3 text-sm">{message}</p>}
  <div className="flex flex-wrap gap-3"><label className="text-sm">From <input type="date" className={input} value={from} onChange={e=>setFrom(e.target.value)}/></label><label className="text-sm">To <input type="date" className={input} value={to} onChange={e=>setTo(e.target.value)}/></label><Button variant="outline" onClick={csv}>Download CSV</Button></div>
  <div className="grid gap-3 sm:grid-cols-3">{money.map(k=><div key={k} className={box}><span className="text-sm">{names[k]}</span><b className="text-2xl">{ngn(t[k])}</b></div>)}<div className={box}><span className="text-sm">Net (revenue + community − expenditure)</span><b className="text-2xl">{ngn(t.platform+t.community-t.expenditure)}</b></div></div>
  <section className={box}><h2 className="text-xl font-semibold">Performance report</h2><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th>Month</th><th>Type</th><th>Count</th>{money.map(k=><th key={k}>{names[k]}</th>)}</tr></thead><tbody>{data.report.map((r:any)=><tr key={r.month+r.type} className="border-t"><td className="py-2">{r.month}</td><td>{r.type}</td><td>{r.count}</td>{money.map(k=><td key={k}>{ngn(r[k])}</td>)}</tr>)}</tbody></table></div></section>
  {data.canManage&&<form className={box} onSubmit={e=>act(e,{op:'rates'})}><h2 className="text-xl font-semibold">Commission rates (%)</h2><label className="text-sm">Bookings (tours) <input name="booking" type="number" step="0.01" min="0" max="50" defaultValue={data.rates.bookingBps/100} className={input}/></label><label className="text-sm">Transactions (products) <input name="transaction" type="number" step="0.01" min="0" max="50" defaultValue={data.rates.transactionBps/100} className={input}/></label><label className="text-sm">Event tickets <input name="ticket" type="number" step="0.01" min="0" max="50" defaultValue={data.rates.ticketBps/100} className={input}/></label><p className="text-xs text-muted-foreground">New event ticket sales credit their owner after the configured commission; earlier transactions retain their original treatment.</p><Button className="justify-self-start">Save rates</Button></form>}
  <section className={box}><h2 className="text-xl font-semibold">Vendor settlements</h2>{data.vendors.map((v:any)=><div key={v.id} className="grid gap-2 border-t pt-3 text-sm"><p><b>{v.name}</b> · Earned {ngn(v.earned)} · Held {ngn(v.held)} · Settled {ngn(v.settled)} · Available {ngn(v.available)}</p>{data.canManage&&v.available>0&&<form className="flex flex-wrap gap-2" onSubmit={e=>act(e,{op:'settle',ownerId:v.id})}><input name="amount" type="number" step="0.01" required placeholder="Amount (NGN)" aria-label="Amount" className={input}/><input name="reference" required placeholder="Bank transfer reference" aria-label="Bank reference" className={input}/><Button>Record settlement</Button></form>}</div>)}{!data.vendors.length&&<p className="text-sm">No vendor sales yet.</p>}</section>
 </div>;
}
