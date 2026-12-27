'use client';

import React,{useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {useAuth} from '@/components/auth-provider';
import {useLanguage} from '@/components/language-provider';
import {Button} from '@/components/ui/button';
import {Card} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Textarea} from '@/components/ui/textarea';
import {Select,SelectContent,SelectItem,SelectTrigger,SelectValue} from '@/components/ui/select';
import {Send,ShieldCheck,CheckCircle2} from '@/components/icons';

const initial={name:'',contact:'',titleRole:'',category:'Cultural Courtesy Call',date:'',purpose:''};
const categories=['Cultural Courtesy Call','Academic / Heritage Research','Diplomatic / Official Delegation','Community Governance / Chieftaincy'];
export function RoyalAudienceForm({returnTo}:{returnTo:string}){
 const {t,language}=useLanguage(),{user,isLoading}=useAuth();
 const [form,setForm]=useState(initial),[reference,setReference]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const inFlight=useRef(false);
 const yo=language==='yo';
 useEffect(()=>{if(user)setForm(f=>({...f,name:f.name||user.name,contact:f.contact||[user.email,user.phone].filter(Boolean).join(' / ')}));},[user?.id,user?.name,user?.email,user?.phone]);
 const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Africa/Lagos'});
 const update=(key:keyof typeof initial,value:string)=>setForm(f=>({...f,[key]:value}));
 async function submit(e:React.FormEvent){
  e.preventDefault();if(inFlight.current||!user)return;
  setError('');
  if(!form.name.trim()||!form.contact.trim()||!form.purpose.trim()){setError(t('contact.audience.error.required'));return;}
  if(form.date&&form.date<today){setError(yo?'Yan ọjọ́ kan ní ọjọ́ iwájú.':'Choose today or a future preferred date.');return;}
  inFlight.current=true;setBusy(true);
  try{
   const response=await fetch('/api/hub/records',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:'audience',title:'Royal audience request — '+form.name.trim(),description:form.purpose.trim(),fields:{contact:form.contact.trim(),delegation:form.name.trim(),titleRole:form.titleRole.trim(),category:form.category,date:form.date,purpose:form.purpose.trim()}}),cache:'no-store'});
   const result=await response.json();
   if(!response.ok||!result.record?.id)throw new Error(result.error||'Unable to submit your request. Check My activity before retrying.');
   setReference(result.record.id);
  }catch(e){setError(e instanceof Error?e.message:'Unable to submit your request.');}finally{inFlight.current=false;setBusy(false);}
 }
 return <Card className="border-border/60 p-6 sm:p-8 shadow-lg">
  <h2 className="font-display text-2xl font-bold sm:text-3xl">{t('palace.audience.title')}</h2>
  <p className="mt-2 text-sm text-muted-foreground">{t('palace.audience.subtitle')}</p>
  <div className="my-5 flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-primary"><ShieldCheck className="h-5 w-5 shrink-0 text-gold"/><span>{t('palace.audience.routedInfo')}</span></div>
  {reference?<div role="status" className="grid justify-items-center gap-4 text-center py-6">
   <CheckCircle2 className="h-12 w-12 text-success"/>
   <h3 className="font-display text-2xl font-bold">{t('palace.audience.successTitle')}</h3>
   <p className="text-sm text-muted-foreground">{t('palace.audience.successBody')}</p>
   <div className="w-full rounded-lg border border-gold/40 bg-gold/5 p-4"><span className="block text-xs text-muted-foreground">{t('palace.audience.refCode')}</span><strong className="break-all text-primary">{reference}</strong></div>
   <Button asChild><Link href="/hub/my">{yo?'Wo ìbéèrè mi':'Track my request'}</Link></Button>
   <Button variant="outline" onClick={()=>{setReference('');setError('');setForm({...initial,name:user?.name||'',contact:[user?.email,user?.phone].filter(Boolean).join(' / ')});}}>{t('contact.audience.success.another')}</Button>
  </div>:isLoading?<p className="text-sm text-muted-foreground" role="status">{yo?'Ń ṣàyẹ̀wò àkọọ́lẹ̀…':'Checking account…'}</p>:!user?<div className="grid gap-3">
   <p className="text-sm text-muted-foreground">{yo?'Wọlé sí àkọọ́lẹ̀ rẹ láti fi ìbéèrè ránṣẹ́ kí o sì tọ́pinpin rẹ.':'Sign in to submit your request securely and track its status.'}</p>
   <div className="flex flex-wrap gap-2"><Button asChild><Link href={'/login?from='+encodeURIComponent(returnTo)}>{yo?'Wọlé':'Sign in'}</Link></Button><Button asChild variant="outline"><Link href="/register">{yo?'Ṣẹ̀dá àkọọ́lẹ̀':'Create account'}</Link></Button></div>
  </div>:<form onSubmit={submit} className="grid gap-4">
   <div className="grid gap-4 sm:grid-cols-2">
    <div><Label htmlFor="audience-name">{t('palace.audience.name')} *</Label><Input id="audience-name" required maxLength={140} value={form.name} onChange={e=>update('name',e.target.value)} /></div>
    <div><Label htmlFor="audience-contact">{t('contact.audience.contact')} *</Label><Input id="audience-contact" required maxLength={500} value={form.contact} onChange={e=>update('contact',e.target.value)} /></div>
    <div><Label htmlFor="audience-role">{t('palace.audience.titleRole')}</Label><Input id="audience-role" maxLength={100} value={form.titleRole} onChange={e=>update('titleRole',e.target.value)} /></div>
    <div><Label htmlFor="audience-category">{t('palace.audience.category')}</Label><Select value={form.category} onValueChange={v=>update('category',v)}><SelectTrigger id="audience-category"><SelectValue/></SelectTrigger><SelectContent>{categories.map((c,i)=><SelectItem key={c} value={c}>{t((['palace.audience.catCourtesy','palace.audience.catResearch','palace.audience.catDiplomatic','palace.audience.catCommunity'] as const)[i])}</SelectItem>)}</SelectContent></Select></div>
   </div>
   <div><Label htmlFor="audience-date">{t('palace.audience.preferredDate')}</Label><Input id="audience-date" type="date" min={today} value={form.date} onChange={e=>update('date',e.target.value)}/></div>
   <div><Label htmlFor="audience-purpose">{t('palace.audience.letter')} *</Label><Textarea id="audience-purpose" required maxLength={4000} rows={5} value={form.purpose} onChange={e=>update('purpose',e.target.value)}/></div>
   {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}
   <Button type="submit" disabled={busy} className="w-full bg-gradient-to-r from-primary to-gold" size="lg">{busy?(yo?'Ń fi ránṣẹ́…':'Submitting…'):t('palace.audience.submitBtn')}<Send className="ml-2 h-4 w-4"/></Button>
   <Link href="/hub/my" className="text-sm underline text-primary">{yo?'Wo àwọn ìbéèrè mi':'View my requests'}</Link>
  </form>}
 </Card>;
}
