'use client';
import {useCallback,useEffect,useState} from 'react';
import Link from 'next/link';
import {Bell,Check} from '@/components/icons';
import {Button} from '@/components/ui/button';
import {Popover,PopoverContent,PopoverTrigger} from '@/components/ui/popover';
import {useAuth} from '@/components/auth-provider';
import {approvalAdminRoles,approvalReviewerRoles} from '@/lib/hub/approval-alerts';

type Alert={id:string;subject:string;createdAt:string;readAt:string|null;href:string;state:string;channel:string};
type Inbox={unread:number;items:Alert[]};
const empty:Inbox={unread:0,items:[]};
const changed='ife-approval-alerts-changed';
function useApprovalInbox(){
 const {user}=useAuth(),[data,setData]=useState<Inbox>(empty),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const allowed=!!user&&approvalReviewerRoles.includes(user.role);
 const refresh=useCallback(async()=>{
  if(!allowed)return;
  try{const res=await fetch('/api/hub/approval-alerts',{cache:'no-store'});if(!res.ok)throw new Error();setData(await res.json());setError('');}
  catch{setError('Could not load approval alerts. Please refresh.');}
 },[allowed,user?.id,user?.role]);
 useEffect(()=>{
  setData(empty);setError('');if(!allowed)return;
  void refresh();const tick=()=>{if(document.visibilityState==='visible')void refresh();};
  const interval=window.setInterval(tick,30000);
  window.addEventListener('focus',tick);window.addEventListener(changed,tick);document.addEventListener('visibilitychange',tick);
  return ()=>{window.clearInterval(interval);window.removeEventListener('focus',tick);window.removeEventListener(changed,tick);document.removeEventListener('visibilitychange',tick);};
 },[allowed,refresh]);
 async function mark(body:{id:string}|{all:true}){
  setBusy(true);
  try{const res=await fetch('/api/hub/approval-alerts',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});if(!res.ok)throw new Error();setData(await res.json());setError('');window.dispatchEvent(new Event(changed));}
  catch{setError('Could not mark alerts as read. Please try again.');}finally{setBusy(false);}
 }
 return {allowed,user,data,error,busy,refresh,mark};
}
function AlertList({items,mark,busy,onNavigate,delivery=false}:{items:Alert[];mark:(body:{id:string})=>Promise<void>;busy:boolean;onNavigate?:()=>void;delivery?:boolean}){
 return items.length?<ul className="divide-y">{items.map(item=><li key={item.id} className={'flex items-start gap-2 px-3 py-3 '+(!item.readAt?'bg-primary/5':'')}>
  {!item.readAt&&<span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Unread"/>}
  <Link href={item.href} onClick={onNavigate} className="min-w-0 flex-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
   <p className={'break-words text-sm '+(!item.readAt?'font-semibold':'font-medium')}>{item.subject}</p>
   <p className="mt-1 text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleString('en-NG',{timeZone:'Africa/Lagos'})}</p>
   <p className="mt-1 text-xs font-medium text-primary">Open review</p>
   {delivery&&<p className="mt-1 text-xs text-muted-foreground">{item.channel==='in_app'?'In-app only':item.state==='accepted'?'Email accepted by provider':item.state==='queued'?'Email queued':item.state==='needs_review'?'Email delivery needs review':item.state==='skipped'?'Email skipped':'Email '+item.state}</p>}
  </Link>
  {!item.readAt&&<Button size="icon" variant="ghost" disabled={busy} aria-label="Mark as read" title="Mark as read" onClick={()=>void mark({id:item.id})}><Check className="h-4 w-4"/></Button>}
 </li>)}</ul>:<p className="px-3 py-6 text-sm text-muted-foreground">No approval notifications yet.</p>;
}
export function ApprovalNotificationBell(){
 const {allowed,user,data,error,busy,refresh,mark}=useApprovalInbox(),[open,setOpen]=useState(false);
 if(!allowed)return null;
 const inboxHref=approvalAdminRoles.includes(user!.role)?'/admin/operations/notifications':'/hub/notifications';
 return <Popover open={open} onOpenChange={value=>{setOpen(value);if(value)void refresh();}}>
  <PopoverTrigger asChild><Button variant="ghost" size="icon" className="relative shrink-0" aria-label={data.unread?'Approval notifications, '+data.unread+' unread':'Approval notifications'} title="Approval notifications"><Bell className="h-5 w-5"/>{data.unread>0&&<span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-primary px-1 text-center text-[10px] leading-5 text-primary-foreground">{data.unread>99?'99+':data.unread}</span>}</Button></PopoverTrigger>
  <PopoverContent align="end" className="w-[min(22rem,calc(100vw-1.5rem))] p-0">
   <div className="flex items-center justify-between gap-2 border-b p-3"><h2 className="font-semibold text-sm">Approval alerts</h2><Button variant="ghost" size="sm" disabled={!data.unread||busy} onClick={()=>void mark({all:true})}>Mark all read</Button></div>
   {error&&<p role="alert" className="p-3 text-sm text-destructive">{error}</p>}
   <div className="max-h-[55vh] overflow-y-auto"><AlertList items={data.items.slice(0,8)} busy={busy} mark={mark} onNavigate={()=>setOpen(false)}/></div>
   <Link href={inboxHref} onClick={()=>setOpen(false)} className="block border-t p-3 text-center text-sm font-medium text-primary">View all notifications</Link>
  </PopoverContent>
 </Popover>;
}
export function ApprovalNotificationInbox(){
 const {allowed,data,error,busy,refresh,mark}=useApprovalInbox();
 if(!allowed)return null;
 return <section className="rounded-xl border bg-card shadow-sm"><div className="flex flex-wrap items-center justify-between gap-2 border-b p-4"><div><h2 className="font-semibold">Approval alerts</h2><p className="text-sm text-muted-foreground">{data.unread} unread · latest 60 alerts</p></div><div className="flex gap-2"><Button size="sm" variant="outline" onClick={()=>void refresh()}>Refresh</Button><Button size="sm" disabled={!data.unread||busy} variant="outline" onClick={()=>void mark({all:true})}>Mark all read</Button></div></div>{error&&<p role="alert" className="p-3 text-sm text-destructive">{error}</p>}<AlertList items={data.items} busy={busy} mark={mark} delivery/></section>;
}
