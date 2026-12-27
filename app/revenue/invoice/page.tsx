'use client';
import {useEffect,useState} from 'react';
import {api,ngn} from '@/lib/revenue-client';
export default function Invoice(){
 const [d,setD]=useState<any>(),[error,setError]=useState('');
 useEffect(()=>{api('revenue?view=invoice&ref='+encodeURIComponent(new URLSearchParams(location.search).get('ref')||'')).then(setD).catch(e=>setError(e.message));},[]);
 if(!d)return <p className="container p-8">{error||'Loading…'}</p>;
 const type=d.state==='paid'?'Payment receipt':d.state==='cancelled'?'Cancelled invoice':'Invoice';
 const rows=[['Number',d.reference],['Date',(d.paidAt||d.createdAt).slice(0,10)],['Billed to',d.email||'—'],['Item',d.item],['Quantity',d.quantity],['Total',ngn(d.amount)],['Refunded',ngn(d.refunded)],['Paid via',d.provider],['Status',d.state]];
 return <div className="container max-w-2xl px-5 py-8"><style>{'@media print{header,footer,.no-print{display:none!important}}'}</style><h1 className="text-3xl font-bold">{type}</h1><p>Ile-Ife Community (independent platform)</p><table className="my-6 w-full text-sm"><tbody>{rows.map(([k,v])=><tr key={k} className="border-b"><th className="p-2 text-left">{k}</th><td className="break-all p-2">{v}</td></tr>)}</tbody></table><button className="no-print rounded-md border px-4 py-2" onClick={()=>window.print()}>Print or save as PDF</button></div>;
}
