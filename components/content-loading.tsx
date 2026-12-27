import {Skeleton} from '@/components/ui/skeleton';
/** Neutral placeholders only — no fabricated names, totals or unpublished content. */
export function ContentLoading({label='Loading content…',cards=3,fullPage=false}:{label?:string;cards?:number;fullPage?:boolean}){
 return <div role="status" className={fullPage?'container mx-auto min-h-[65vh] px-5 py-10':'w-full space-y-3'}>
  <p className="text-sm font-medium text-muted-foreground mb-3">{label}</p>
  <div aria-hidden="true" className="space-y-4">
   {fullPage&&<div className="rounded-xl bg-primary/10 p-6 space-y-3"><Skeleton className="h-7 w-3/5 max-w-sm"/><Skeleton className="h-4 w-full max-w-lg"/><Skeleton className="h-4 w-2/3 max-w-md"/></div>}
   <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({length:Math.min(Math.max(1,cards),6)},(_,i)=><div className="rounded-xl border bg-card p-3 space-y-3" key={i}><Skeleton className="h-24 w-full"/><Skeleton className="h-4 w-4/5"/><Skeleton className="h-3 w-3/5"/></div>)}
   </div>
  </div>
 </div>;
}
