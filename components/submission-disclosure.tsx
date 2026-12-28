'use client';

import {useEffect,useId,useState,type ReactNode} from 'react';
import {ChevronDown} from '@/components/icons';

const statusColors: Record<string,string> = {
  pending:'bg-amber-500/10 text-amber-800 dark:text-amber-300',
  approved:'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
  in_progress:'bg-blue-500/10 text-blue-800 dark:text-blue-300',
  resolved:'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
  rejected:'bg-destructive/10 text-destructive',
};

export function SubmissionDisclosure({id,title,category,status,createdAt,expanded,onToggle,children}:{
  id:string;title:string;category:string;status:string;createdAt?:string;expanded:boolean;onToggle:()=>void;children:ReactNode;
}){
  const contentId=useId();
  // Delay mounting attachments and form controls until first expansion, but keep
  // draft review notes/form inputs mounted while the row is subsequently closed.
  const [visited,setVisited]=useState(expanded);
  useEffect(()=>{if(expanded)setVisited(true);},[expanded]);
  const validDate=createdAt&&Number.isFinite(Date.parse(createdAt));
  return <section id={id} className="min-w-0 scroll-mt-24 rounded-lg border border-gold/20 bg-card">
    <button type="button" aria-expanded={expanded} aria-controls={contentId} onClick={onToggle}
      className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-lg px-3 py-3 text-left hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:px-4 motion-safe:transition-colors">
      <ChevronDown aria-hidden="true" className={'h-4 w-4 shrink-0 text-primary motion-safe:transition-transform '+(expanded?'rotate-180':'')}/>
      <span className="min-w-0">
        <span className="block break-words text-sm font-semibold sm:text-base">{title}</span>
        <span className="block break-words text-xs text-muted-foreground">{category}</span>
      </span>
      {validDate&&<time dateTime={createdAt} className="col-start-2 row-start-2 text-xs text-muted-foreground sm:col-start-3 sm:row-start-1 sm:whitespace-nowrap">{new Date(createdAt!).toLocaleDateString('en-NG',{day:'numeric',month:'short',year:'numeric',timeZone:'Africa/Lagos'})}</time>}
      <span className={'col-start-3 row-start-1 justify-self-end rounded-full px-2.5 py-1 text-xs font-medium capitalize sm:col-start-4 '+(statusColors[status]||'bg-muted text-muted-foreground')}>{status.replaceAll('_',' ')}</span>
    </button>
    <div id={contentId} hidden={!expanded} className="border-t border-gold/20 p-4 sm:p-5">
      {(visited||expanded)&&children}
    </div>
  </section>;
}
