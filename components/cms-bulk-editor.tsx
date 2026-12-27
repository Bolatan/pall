'use client';
import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {bulkCategoryField,bulkDateField,bulkUrgentField,cmsStatuses,enumFields,type CmsBulkChanges,type CmsStatus,type CmsItem} from '@/lib/cms';
import type {BusinessCategory} from '@/lib/business-categories';
const input='w-full rounded-md border bg-background px-3 py-2 text-sm';
const labels:Record<CmsStatus,string>={draft:'Draft',pending_review:'Pending approval',scheduled:'Scheduled',published:'Published',archived:'Archived'};
const human=(s:string)=>s.replace(/_/g,' ').replace(/\b\w/g,x=>x.toUpperCase());
export function CmsBulkEditor({section,rows,categories,busy,onCancel,onApply}:{section:string;rows:CmsItem[];categories:BusinessCategory[];busy:boolean;onCancel:()=>void;onApply:(changes:CmsBulkChanges,confirmed:boolean)=>void}){
 const [status,setStatus]=useState(''),[schedule,setSchedule]=useState(''),[featured,setFeatured]=useState(''),[category,setCategory]=useState(''),[date,setDate]=useState(''),[urgent,setUrgent]=useState(''),[confirmed,setConfirmed]=useState(false);
 const categoryField=bulkCategoryField(section),dateField=bulkDateField(section);
 const sample=rows.some(row=>row.sample),publishing=status==='published'||status==='scheduled';
 const changed=!!(status||featured||category||date||urgent);
 const scheduleDate=schedule?new Date(schedule+':00+01:00'):null;
 const validSchedule=status!=='scheduled'||!!scheduleDate&&Number.isFinite(+scheduleDate)&&+scheduleDate>Date.now();
 const categoryChoices=section==='businesses'?categories.map(c=>({value:c.id,label:c.name.en})):categoryField?(enumFields[section+'.'+categoryField]||[]).map(c=>({value:c,label:human(c)})):[];
 const apply=()=>{
  if(!changed||!validSchedule||busy||!rows.length||sample&&publishing&&!confirmed)return;
  const changes:CmsBulkChanges={};
  if(status)changes.status=status as CmsStatus;
  if(status==='scheduled'&&scheduleDate)changes.scheduledAt=scheduleDate.toISOString();
  if(featured)changes.featured=featured==='yes';
  if(category)changes.category=category;
  if(date)changes.date=date;
  if(urgent)changes.urgent=urgent==='yes';
  onApply(changes,confirmed);
 };
 return <section aria-label="Bulk edit selected content" className="rounded-xl border border-primary/30 bg-card p-4 sm:p-5 space-y-4">
  <div className="flex flex-wrap gap-2 items-start justify-between"><div><h2 className="font-semibold text-lg">Bulk edit {rows.length} selected {rows.length===1?'item':'items'}</h2><p className="text-sm text-muted-foreground">Only fields you change will be updated. Titles, descriptions, media, authors and other content will remain unchanged.</p></div><Button type="button" variant="outline" size="sm" disabled={busy} onClick={onCancel}>Cancel</Button></div>
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
   <label className="grid gap-1 text-sm font-medium">Publication status<select className={input} value={status} disabled={busy} onChange={e=>{setStatus(e.target.value);setConfirmed(false);}}><option value="">Keep unchanged</option>{cmsStatuses.map(s=><option key={s} value={s}>{labels[s]}</option>)}</select></label>
   {status==='scheduled'&&<label className="grid gap-1 text-sm font-medium">Publish at (WAT)<input type="datetime-local" className={input} value={schedule} disabled={busy} onChange={e=>setSchedule(e.target.value)}/>{!validSchedule&&schedule&&<span className="text-xs text-destructive">Choose a future time.</span>}</label>}
   <label className="grid gap-1 text-sm font-medium">Feature on homepage<select className={input} value={featured} disabled={busy} onChange={e=>setFeatured(e.target.value)}><option value="">Keep unchanged</option><option value="yes">Feature</option><option value="no">Remove featured status</option></select></label>
   {categoryField&&<label className="grid gap-1 text-sm font-medium">{categoryField==='event'?'Gallery event':'Category'}<select className={input} value={category} disabled={busy} onChange={e=>setCategory(e.target.value)}><option value="">Keep unchanged</option>{categoryChoices.map(c=><option key={c.value} value={c.value}>{c.label}</option>)}</select></label>}
   {dateField&&<label className="grid gap-1 text-sm font-medium">{dateField==='startDate'?'Start date':dateField==='deadline'?'Deadline':'Content date'}<input type="date" className={input} value={date} disabled={busy} onChange={e=>setDate(e.target.value)}/><span className="text-xs text-muted-foreground">Leave blank to keep existing dates.</span></label>}
   {bulkUrgentField(section)&&<label className="grid gap-1 text-sm font-medium">Urgent announcement<select className={input} value={urgent} disabled={busy} onChange={e=>setUrgent(e.target.value)}><option value="">Keep unchanged</option><option value="yes">Mark urgent</option><option value="no">Remove urgency</option></select></label>}
  </div>
  {sample&&publishing&&<label className="flex items-start gap-2 text-sm rounded-md bg-amber-50 text-amber-900 p-3"><input type="checkbox" className="mt-1" checked={confirmed} disabled={busy} onChange={e=>setConfirmed(e.target.checked)}/><span>I have individually reviewed all selected imported sample records and corrected inaccurate information before publication or scheduling.</span></label>}
  {publishing&&rows.some(r=>r.notify)&&<p className="text-sm text-muted-foreground">Existing email-notification settings will be respected when these items are published.</p>}
  <div className="flex flex-wrap items-center justify-end gap-2"><Button type="button" disabled={busy||!changed||!validSchedule||!rows.length||sample&&publishing&&!confirmed} onClick={apply}>{busy?'Applying changes…':'Apply changes to '+rows.length+' '+(rows.length===1?'item':'items')}</Button></div>
 </section>;
}
