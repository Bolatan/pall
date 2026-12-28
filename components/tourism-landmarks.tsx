'use client';
import Link from 'next/link';
import {useMemo} from 'react';
import {useLanguage} from '@/components/language-provider';
import {LandmarkCard,LandmarkGuide} from '@/components/landmark-guide';
import {RecordCard} from '@/components/hub-workspace';
import {ContentLoading} from '@/components/content-loading';
import {usePublicCommerce} from '@/components/commerce-listings';
import {Button} from '@/components/ui/button';
import {sections} from '@/lib/content';
import {hideLinkedReference} from '@/lib/commerce-routes';
export function TourismLandmarks(){
 const {language}=useLanguage(),{items,loading,error,load}=usePublicCommerce('landmark');
 const ids=useMemo(()=>new Set(items.map(x=>x.id)),[items]);
 const published=sections.landmarks.filter(r=>r.cmsSlug);
 const linkedIds=new Set(published.map(r=>r.liveRecordId).filter(Boolean));
 const standalone=items.filter(r=>!linkedIds.has(r.id));
 return <div className="space-y-6"><div className="flex flex-wrap gap-2"><Button variant="outline" asChild><Link href="/explore">Explore landmarks on the map</Link></Button><Button variant="outline" asChild><Link href="/heritage">Cultural heritage archive</Link></Button></div>
 {published.length>0&&<><LandmarkGuide rows={published} language={language}/><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{published.map(r=><div key={r.id} id={ids.has(r.liveRecordId)?r.liveRecordId:undefined}><LandmarkCard data={r} language={language}/></div>)}</div></>}
 {loading?<ContentLoading label="Loading reviewed landmarks…"/>:error?<p role="alert" className="text-destructive">{error}</p>:standalone.length>0?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{standalone.map(r=><RecordCard key={r.id} record={r} scope="public" onChange={()=>void load()} onEdit={()=>{}}/>)}</div>:!published.length?<p className="rounded-xl border border-dashed p-5 text-muted-foreground">No published landmarks yet.</p>:null}</div>;
}
