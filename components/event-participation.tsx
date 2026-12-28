'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {useAuth} from '@/components/auth-provider';
import {Button} from '@/components/ui/button';
import {api} from '@/lib/revenue-client';
import {loginPath} from '@/lib/auth/return-path';
import type {CatalogueEvent} from '@/lib/event-catalogue';
import type {HubAction} from '@/lib/hub/catalog';

export function EventParticipation({event}:{event:CatalogueEvent}){
 const {user,isLoading}=useAuth(),[registration,setRegistration]=useState<HubAction>(),[loading,setLoading]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState(''),[enquiry,setEnquiry]=useState('');
 const isRegistration=event.admission==='registration',id=event.recordId;
 useEffect(()=>{let active=true;setRegistration(undefined);setError('');setMessage('');if(!user||!id||!isRegistration)return;setLoading(true);api('actions?scope=mine&record='+encodeURIComponent(id)).then(rows=>{if(active)setRegistration((rows.actions||[]).find((r:HubAction)=>r.recordId===id&&r.action==='rsvp'));}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[user?.id,id,isRegistration]);
 if(!id||event.admission==='information')return null;
 if(isLoading)return <p className="text-sm text-muted-foreground">Checking your account…</p>;
 async function submit(){
  setBusy(true);setError('');setMessage('');
  try{const action=await api('actions',{recordId:id,action:isRegistration?'rsvp':'enquire',message:isRegistration?'':enquiry});if(isRegistration)setRegistration({id:action.id,recordId:id!,kind:event.recordKind||'community-event',recordTitle:event.title,action:'rsvp',message:'',status:action.status,createdAt:new Date().toISOString()});setMessage(isRegistration?'Registration submitted for approval.':'Enquiry submitted for review.');setEnquiry('');}catch(e){setError((e as Error).message);}finally{setBusy(false);}
 }
 async function withdraw(){if(!registration||!confirm('Withdraw your event registration?'))return;setBusy(true);setError('');try{const result=await fetch('/api/hub/actions',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:registration.id,operation:'withdraw'})}),data=await result.json();if(!result.ok)throw Error(data.error);setRegistration({...registration,status:data.status});setMessage('Registration withdrawn.');}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 if(isRegistration)return <section className="rounded-xl border bg-card p-4 space-y-3"><h3 className="font-semibold text-primary">Free event registration</h3>{event.available!==undefined&&<p className="text-sm">{event.available} places remaining</p>}{registration?<><p className="font-medium text-sm">Your registration: <span className="capitalize">{registration.status.replaceAll('_',' ')}</span></p>{['pending','approved','in_progress'].includes(registration.status)&&<Button variant="outline" size="sm" disabled={busy} onClick={()=>void withdraw()}>Withdraw registration</Button>}</>:event.registrationOpen&&event.available!==0?user?<Button disabled={busy||loading} onClick={()=>void submit()}>{loading?'Checking registration…':busy?'Submitting…':'Register / RSVP'}</Button>:<Button asChild><Link href={loginPath(event.href)}>Sign in to register</Link></Button>:<p className="text-sm text-muted-foreground">Registration is closed or fully booked.</p>}{message&&<p role="status" className="text-sm text-primary">{message}</p>}{error&&<p role="alert" className="text-sm text-destructive">{error}</p>}{event.recordKind==='townhall'&&registration?.status==='approved'&&<Link href={'/hub/diaspora?record='+encodeURIComponent(id)} className="block text-sm text-primary underline">Open your approved meeting details</Link>}<Link href="/hub/my" className="block text-sm text-primary underline">My registrations and activity</Link></section>;
 return <details className="rounded-lg border p-3"><summary className="font-semibold cursor-pointer">Event enquiry</summary>{user?<form onSubmit={e=>{e.preventDefault();void submit();}} className="grid gap-2 pt-3"><textarea required maxLength={3000} aria-label="Your enquiry" placeholder="Ask about the event" value={enquiry} onChange={e=>setEnquiry(e.target.value)} className="rounded border bg-background p-2 text-sm"/><Button disabled={busy||!enquiry.trim()}>Send enquiry</Button></form>:<Link href={loginPath(event.href)} className="text-sm text-primary underline">Sign in to send an enquiry</Link>}{message&&<p role="status" className="text-sm text-primary">{message}</p>}{error&&<p role="alert" className="text-sm text-destructive">{error}</p>}</details>;
}
