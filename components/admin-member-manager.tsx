'use client';
import {useEffect,useState,type FormEvent} from 'react';
import Link from 'next/link';
import {Button} from '@/components/ui/button';
import {Dialog,DialogContent,DialogHeader,DialogTitle,DialogDescription,DialogFooter} from '@/components/ui/dialog';
import {UserPlus,FileEdit,Trash2,RefreshCw,Eye} from '@/components/icons';
import {canManageAccount,managedRoles,membershipStatuses,rolesFor} from '@/lib/auth/account-state';
import type {UserPublic,UserRole,MembershipStatus,AccountStatus} from '@/lib/auth/types';
import {quarterReferences} from '@/lib/quarter-locations';

const input='w-full rounded-md border bg-background px-3 py-2 text-sm';
const roleLabel=(role:string)=>role.toLowerCase().replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase());
type Draft={name:string;email:string;phone:string;quarter:string;roles:UserRole[];membershipStatus:MembershipStatus;accountStatus:Exclude<AccountStatus,'deleted'>;password:string};
const initial:Draft={name:'',email:'',phone:'',quarter:'',roles:['USER'],membershipStatus:'PENDING',accountStatus:'enabled',password:''};
type Result={users:UserPublic[];total:number;pages:number;page:number;limit:number};
type Modal={mode:'create'}|{mode:'detail'|'edit'|'delete'|'restore';member:UserPublic};
function Badge({value,tone='muted'}:{value:string;tone?:'good'|'warn'|'muted'}){
 return <span className={'inline-flex rounded-full px-2.5 py-1 text-xs font-medium '+(tone==='good'?'bg-emerald-100 text-emerald-900':tone==='warn'?'bg-amber-100 text-amber-900':'bg-muted text-muted-foreground')}>{value}</span>;
}
export function AdminMemberManager({actor,refreshKey,onChanged}:{actor:UserPublic;refreshKey:number;onChanged:()=>void}){
 const [query,setQuery]=useState(''),[status,setStatus]=useState('current'),[page,setPage]=useState(1),[result,setResult]=useState<Result|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[notice,setNotice]=useState(''),[modal,setModal]=useState<Modal|null>(null),[draft,setDraft]=useState<Draft>(initial),[saving,setSaving]=useState(false),[formError,setFormError]=useState('');
 useEffect(()=>{
  const controller=new AbortController();setLoading(true);setError('');
  const timer=setTimeout(async()=>{try{
   const r=await fetch('/api/admin/users?'+new URLSearchParams({q:query,status,page:String(page)}),{cache:'no-store',signal:controller.signal});
   const data=await r.json();if(!r.ok)throw new Error(data.error||'Unable to load accounts.');
   if(controller.signal.aborted)return;
   if(page>data.pages){setPage(data.pages);return;}setResult(data);
  }catch(e){if(!controller.signal.aborted){setResult(null);setError(e instanceof Error?e.message:'Unable to load accounts.');}}finally{if(!controller.signal.aborted)setLoading(false);}},query?250:0);
  return ()=>{clearTimeout(timer);controller.abort();};
 },[query,status,page,refreshKey]);
 function open(next:Modal){
  setFormError('');setModal(next);
  setDraft(next.mode==='create'?{...initial}:{name:next.member.name,email:next.member.email||'',phone:next.member.phone||'',quarter:next.member.quarter||'',roles:rolesFor(next.member),membershipStatus:next.member.membershipStatus,accountStatus:next.member.accountStatus==='disabled'?'disabled':'enabled',password:''});
 }
 const change=<K extends keyof Draft>(key:K,value:Draft[K])=>setDraft(d=>({...d,[key]:value}));
 async function save(event:FormEvent){
  event.preventDefault();if(!modal||modal.mode==='detail'||saving)return;
  setSaving(true);setFormError('');setNotice('');
  try{
   const operation=modal.mode==='edit'?'update':modal.mode;
   const body={operation,...(modal.mode==='create'||modal.mode==='edit'?draft:{}),...('member' in modal?{id:modal.member.id,updatedAt:modal.member.updatedAt||''}:{})};
   const r=await fetch('/api/admin/users',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const data=await r.json();
   if(!r.ok)throw new Error(data.error||'Unable to save the account.');
   setNotice(modal.mode==='create'?'Account created. The user must verify their contact on first sign-in.':modal.mode==='delete'?'Account deleted. Its linked records have been retained.':modal.mode==='restore'?'Account restored as disabled. Edit the account to enable sign-in.':'Account updated.');
   setModal(null);setDraft(initial);onChanged();
  }catch(e){setFormError(e instanceof Error?e.message:'Unable to save the account.');}finally{setSaving(false);}
 }
 return <section className="grid gap-5 rounded-xl border bg-card p-4 shadow-sm sm:p-6">
  <div className="flex flex-wrap items-center justify-between gap-3">
   <div><h2 className="text-xl font-semibold">Members &amp; verified accounts</h2><p className="mt-1 text-sm text-muted-foreground">Manage accounts, membership and sign-in access.</p></div>
   <div className="flex flex-wrap gap-2"><Button variant="outline" asChild size="sm"><Link href="/admin/roles">Roles &amp; permissions</Link></Button><Button size="sm" onClick={()=>open({mode:'create'})}><UserPlus className="mr-2 h-4 w-4"/>Add user</Button></div>
  </div>
  {notice&&<p role="status" className="rounded-md bg-muted p-3 text-sm">{notice}</p>}
  {error&&<p role="alert" className="rounded-md border border-destructive p-3 text-sm text-destructive">{error}</p>}
  <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
   <label className="grid gap-1.5 text-sm font-medium">Search accounts<input className={input} placeholder="Name, email, phone, quarter or role" value={query} onChange={e=>{setQuery(e.target.value);setPage(1);}}/></label>
   <label className="grid gap-1.5 text-sm font-medium">Account status<select className={input} value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}}><option value="current">Current accounts</option><option value="enabled">Enabled</option><option value="disabled">Disabled</option><option value="deleted">Deleted</option></select></label>
  </div>
  {loading&&<p role="status" className="text-sm text-muted-foreground">Loading accounts…</p>}
  {!loading&&result&&<p className="text-sm text-muted-foreground">{result.total} {result.total===1?'account':'accounts'} found</p>}
  {!loading&&!!result?.users.length&&<div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm">
   <thead><tr className="border-b bg-muted/50"><th className="p-3">Member</th><th className="p-3">Quarter</th><th className="p-3">Role &amp; membership</th><th className="p-3">Account status</th><th className="p-3">Actions</th></tr></thead>
   <tbody>{result.users.map(m=>{const state=m.accountStatus??'enabled',manageable=canManageAccount(actor,m);return <tr className="border-b align-top hover:bg-muted/30" key={m.id}>
    <td className="p-3"><b>{m.name}</b>{m.email&&<p className="break-all text-muted-foreground">{m.email}</p>}{m.phone&&<p className="text-muted-foreground">{m.phone}</p>}</td>
    <td className="p-3">{m.quarter||'—'}</td>
    <td className="p-3"><p className="mb-1 font-medium">{rolesFor(m).map(roleLabel).join(', ')}</p><Badge value={roleLabel(m.membershipStatus)} tone={m.membershipStatus==='APPROVED'?'good':m.membershipStatus==='PENDING'?'warn':'muted'}/></td>
    <td className="p-3"><Badge value={roleLabel(state)} tone={state==='enabled'?'good':'warn'}/><p className="mt-1 text-xs text-muted-foreground">{m.isActive?'Contact verified':'Awaiting verification'}</p></td>
    <td className="p-3"><div className="flex flex-wrap items-center gap-2"><Button size="sm" variant="outline" onClick={()=>open({mode:'detail',member:m})}><Eye className="mr-1 h-4 w-4"/>View</Button>{manageable?(state==='deleted'?<Button size="sm" variant="outline" onClick={()=>open({mode:'restore',member:m})}><RefreshCw className="mr-1 h-4 w-4"/>Restore</Button>:<><Button size="sm" variant="outline" onClick={()=>open({mode:'edit',member:m})}><FileEdit className="mr-1 h-4 w-4"/>Edit</Button><Button size="sm" variant="outline" className="text-destructive" onClick={()=>open({mode:'delete',member:m})}><Trash2 className="mr-1 h-4 w-4"/>Delete</Button></>):<span className="text-xs text-muted-foreground">Protected</span>}</div></td>
   </tr>;})}</tbody>
  </table></div>}
  {!loading&&result?.users.length===0&&<div className="rounded-lg border border-dashed p-6 text-center"><p className="font-medium">No matching accounts</p><p className="mt-1 text-sm text-muted-foreground">Try another search or account status, or add a user.</p></div>}
  {result&&result.pages>1&&<div className="flex flex-wrap items-center justify-between gap-2 text-sm"><span>Page {page} of {result.pages}</span><div className="flex gap-2"><Button variant="outline" size="sm" disabled={loading||page<=1} onClick={()=>setPage(p=>p-1)}>Previous</Button><Button variant="outline" size="sm" disabled={loading||page>=result.pages} onClick={()=>setPage(p=>p+1)}>Next</Button></div></div>}
  <Dialog open={!!modal} onOpenChange={open=>{if(!open&&!saving){setModal(null);setDraft(initial);}}}>
   {modal&&<DialogContent className="max-w-2xl rounded-xl">
    <DialogHeader><DialogTitle>{modal.mode==='create'?'Add user':modal.mode==='edit'?'Edit user':modal.mode==='delete'?'Delete account':modal.mode==='restore'?'Restore account':'Account details'}</DialogTitle><DialogDescription>{modal.mode==='create'?'Create a MongoDB account. Contact verification is required before sign-in.':modal.mode==='edit'?'Update profile, role, membership or sign-in access.':modal.mode==='delete'?'Sign-in will be blocked immediately. Existing transactions and records are preserved.':modal.mode==='restore'?'Restore the account without enabling sign-in automatically.':'Registered account information.'}</DialogDescription></DialogHeader>
    {modal.mode==='detail'?<><dl className="grid gap-3 sm:grid-cols-2">{[['Name',modal.member.name],['Email',modal.member.email],['Phone',modal.member.phone],['Quarter',modal.member.quarter],['Roles',rolesFor(modal.member).map(roleLabel).join(', ')],['Membership',roleLabel(modal.member.membershipStatus)],['Account',roleLabel(modal.member.accountStatus||'enabled')],['Verification',modal.member.isActive?'Verified':'Awaiting verification'],['Created',new Date(modal.member.createdAt).toLocaleString()],['Account ID',modal.member.id]].map(([label,value])=><div key={label}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="break-all text-sm font-medium">{value||'—'}</dd></div>)}</dl><DialogFooter><Button variant="outline" onClick={()=>setModal(null)}>Close</Button>{canManageAccount(actor,modal.member)&&modal.member.accountStatus!=='deleted'&&<Button onClick={()=>open({mode:'edit',member:modal.member})}>Edit user</Button>}</DialogFooter></>:<form className="grid gap-4" onSubmit={save}>
    {modal.mode==='create'||modal.mode==='edit'?<><div className="grid gap-4 sm:grid-cols-2">
      <label className="grid gap-1 text-sm font-medium">Full name <input className={input} required maxLength={120} value={draft.name} onChange={e=>change('name',e.target.value)}/></label>
      <label className="grid gap-1 text-sm font-medium">Quarter <input className={input} list="ife-member-quarters" maxLength={120} value={draft.quarter} onChange={e=>change('quarter',e.target.value)}/><datalist id="ife-member-quarters">{quarterReferences.map(q=><option key={q.id} value={q.name.en.replace(' Quarter','')}/>)}</datalist></label>
      <label className="grid gap-1 text-sm font-medium">Email <input className={input} type="email" maxLength={254} required={!draft.phone} value={draft.email} onChange={e=>change('email',e.target.value)}/></label>
      <label className="grid gap-1 text-sm font-medium">Phone (international format) <input className={input} type="tel" placeholder="+2348012345678" maxLength={20} required={!draft.email} value={draft.phone} onChange={e=>change('phone',e.target.value)}/></label>
      <fieldset className="grid gap-2 rounded border p-3"><legend className="px-1 text-sm font-medium">Roles (select one or more)</legend>{managedRoles.map(role=><label key={role} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.roles.includes(role)} onChange={e=>{const checked=e.target.checked;setDraft(d=>({...d,roles:checked?[...d.roles,role]:d.roles.filter(r=>r!==role),membershipStatus:checked&&role==='MEMBER'?'APPROVED':d.membershipStatus}));}}/>{roleLabel(role)}</label>)}</fieldset>
      <label className="grid gap-1 text-sm font-medium">Membership <select className={input} value={draft.membershipStatus} onChange={e=>{const membershipStatus=e.target.value as MembershipStatus;setDraft(d=>({...d,membershipStatus,roles:Array.from(new Set(d.roles.map(role=>role==='MEMBER'&&membershipStatus!=='APPROVED'?'USER':role==='USER'&&membershipStatus==='APPROVED'?'MEMBER':role)))}));}}>{membershipStatuses.map(s=><option key={s} value={s}>{roleLabel(s)}</option>)}</select></label>
      <label className="grid gap-1 text-sm font-medium">Sign-in access <select className={input} value={draft.accountStatus} onChange={e=>change('accountStatus',e.target.value as Draft['accountStatus'])}><option value="enabled">Enabled</option><option value="disabled">Disabled</option></select></label>
      <label className="grid gap-1 text-sm font-medium">{modal.mode==='create'?'Initial password':'New password (optional)'}<input className={input} type="password" autoComplete="new-password" required={modal.mode==='create'} minLength={12} maxLength={128} value={draft.password} onChange={e=>change('password',e.target.value)}/><span className="text-xs font-normal text-muted-foreground">12–128 characters{modal.mode==='edit'?'; leave blank to keep unchanged':''}.</span></label>
    </div><p className="rounded-md bg-muted p-3 text-xs text-muted-foreground">{modal.mode==='create'?'Share the initial password securely. The verification code is sent through the existing sign-in flow.':'Changing an email or phone requires contact re-verification. Security-related changes end existing sessions. Disabling an account blocks login, verification and password recovery.'}</p></>:<p className="text-sm">Confirm {modal.mode==='delete'?'deletion':'restoration'} of <strong>{modal.member.name}</strong>?</p>}
    {formError&&<p className="rounded-md border border-destructive p-3 text-sm text-destructive" role="alert">{formError}</p>}
    <DialogFooter><Button type="button" variant="outline" disabled={saving} onClick={()=>{setModal(null);setDraft(initial);}}>Cancel</Button><Button type="submit" variant={modal.mode==='delete'?'destructive':'default'} disabled={saving}>{saving?'Saving…':modal.mode==='create'?'Create user':modal.mode==='edit'?'Save changes':modal.mode==='delete'?'Delete account':'Restore account'}</Button></DialogFooter>
    </form>}
   </DialogContent>}
  </Dialog>
 </section>;
}
