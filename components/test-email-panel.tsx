'use client';
import {useCallback,useEffect,useRef,useState,type FormEvent} from 'react';
import {Mail,RefreshCw,Send} from '@/components/icons';
import {Button} from '@/components/ui/button';

type Result={id:string;recipient:string;state:'sending'|'accepted'|'failed'|'needs_review'|'not_configured';message:string;createdAt:string;updatedAt:string;historySaved?:boolean};
const path='/api/admin/notifications/test-email';
const stateLabels:Record<Result['state'],string>={sending:'Sending',accepted:'SMTP accepted',failed:'Not accepted',needs_review:'Needs review',not_configured:'SMTP not configured'};
const stateStyle:Record<Result['state'],string>={sending:'bg-muted text-muted-foreground',accepted:'bg-success/10 text-success',failed:'bg-destructive/10 text-destructive',needs_review:'bg-warning/15 text-foreground',not_configured:'bg-destructive/10 text-destructive'};
async function request(method='GET',recipient?:string){
 const response=await fetch(path,{method,cache:'no-store',...(method==='POST'?{headers:{'Content-Type':'application/json'},body:JSON.stringify({recipient})}:{})});
 const data=await response.json();
 if(!response.ok)throw new Error(data.error||'The email test could not be completed.');
 return data;
}
function timeOf(value:string){return new Date(value).toLocaleString('en-NG',{timeZone:'Africa/Lagos',dateStyle:'medium',timeStyle:'short'})+' WAT';}
export function TestEmailPanel({initialEmail=''}:{initialEmail?:string}){
 const [recipient,setRecipient]=useState(initialEmail),[configured,setConfigured]=useState<boolean|null>(null),[history,setHistory]=useState<Result[]>([]),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[result,setResult]=useState<Result|null>(null),[error,setError]=useState('');
 const inFlight=useRef(false);
 const refresh=useCallback(async()=>{
  setLoading(true);
  try{const data=await request();setConfigured(data.configured===true);setHistory(data.history||[]);return true;}
  catch(e){setConfigured(null);setError(e instanceof Error?e.message:'Could not load email test history.');return false;}
  finally{setLoading(false);}
 },[]);
 useEffect(()=>{void refresh();},[refresh]);
 async function submit(e:FormEvent){
  e.preventDefault();
  if(inFlight.current||configured!==true)return;
  inFlight.current=true;setBusy(true);setError('');setResult(null);
  try{
   const data:Result=await request('POST',recipient.trim());
   setResult(data);
  }catch(e){setError((e instanceof Error?e.message:'Email test failed.')+' If the request was interrupted, check recent tests and your inbox before retrying.');}
  finally{await refresh();inFlight.current=false;setBusy(false);}
 }
 return <section className="rounded-xl border bg-card p-5 shadow-sm grid gap-4" aria-labelledby="test-email-title">
  <div className="flex flex-wrap items-start justify-between gap-3">
   <div className="flex items-start gap-3"><span className="rounded-lg bg-primary/10 p-2.5 text-primary"><Mail className="h-6 w-6"/></span><div><h2 id="test-email-title" className="text-lg font-semibold">Send test email</h2><p className="mt-1 text-sm text-muted-foreground">Test the configured email service using the branded HTML template. No broadcast or account changes are made.</p></div></div>
   <span className={'rounded-full px-3 py-1 text-xs font-semibold '+(configured===true?'bg-success/10 text-success':configured===false?'bg-destructive/10 text-destructive':'bg-muted text-muted-foreground')}>{configured===true?'SMTP configured':configured===false?'SMTP not configured':'Checking SMTP settings'}</span>
  </div>
  {configured===false&&<p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm" role="alert">Configure SMTP_HOST, SMTP_USER, SMTP_PASSWORD and SMTP_FROM in your deployment, then refresh.</p>}
  {configured===true&&<p className="text-xs text-muted-foreground">Configuration is present; a successful test is still required to verify provider acceptance.</p>}
  <form className="flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={submit}>
   <label className="grid flex-1 gap-1.5 text-sm font-medium" htmlFor="test-email-recipient">Recipient email address<input id="test-email-recipient" type="email" required maxLength={254} value={recipient} onChange={e=>setRecipient(e.target.value)} placeholder="you@example.com" disabled={busy} className="min-h-11 w-full rounded-md border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"/></label>
   <Button type="submit" className="min-h-11 gap-2" disabled={busy||loading||configured!==true||!recipient.trim()}><Send className="h-4 w-4"/>{busy?'Sending…':'Send test email'}</Button>
  </form>
  {result&&<div role={result.state==='accepted'?'status':'alert'} className={'grid gap-1 rounded-lg border px-3 py-3 text-sm '+stateStyle[result.state]}><strong>{stateLabels[result.state]}</strong><span>{result.message}</span><span className="break-all text-xs">Reference: {result.id}</span></div>}
  {error&&<p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive" role="alert">{error}</p>}
  <div className="grid gap-2 border-t pt-4">
   <div className="flex items-center justify-between gap-2"><h3 className="font-semibold">Recent test emails</h3><Button variant="outline" size="sm" className="gap-1.5" disabled={busy||loading} onClick={()=>{setError('');void refresh();}}><RefreshCw className="h-4 w-4"/>Refresh</Button></div>
   <p className="text-xs text-muted-foreground">Up to 20 of your recent tests. SMTP acceptance is not proof of inbox delivery. Tests are never automatically retried.</p>
   {loading&&!history.length?<p className="text-sm text-muted-foreground">Loading test history…</p>:!history.length?<p className="text-sm text-muted-foreground">No test emails recorded yet.</p>:<div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="text-xs text-muted-foreground"><tr className="border-b"><th className="p-2">Recipient</th><th className="p-2">Time</th><th className="p-2">Outcome</th></tr></thead><tbody>{history.map(row=><tr key={row.id} className="border-b last:border-0"><td className="p-2 align-top break-all"><span className="font-medium">{row.recipient}</span><span className="mt-1 block text-xs text-muted-foreground">Ref: {row.id}</span></td><td className="p-2 align-top whitespace-nowrap text-xs">{timeOf(row.createdAt)}</td><td className="p-2 align-top"><span className={'inline-block rounded-full px-2 py-1 text-xs font-semibold '+stateStyle[row.state]}>{stateLabels[row.state]}</span><p className="mt-1 text-xs text-muted-foreground">{row.message}</p></td></tr>)}</tbody></table></div>}
  </div>
 </section>;
}
