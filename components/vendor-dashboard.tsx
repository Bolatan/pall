'use client';
import Link from 'next/link';
import {useSearchParams} from 'next/navigation';
import {useState,useEffect,useCallback} from 'react';
import {useAuth} from '@/components/auth-provider';
import {loginPath} from '@/lib/auth/return-path';
import {Records,Payments} from '@/components/hub-workspace';
import {RevenueWorkspace} from '@/components/revenue-workspace';
import {ContentLoading} from '@/components/content-loading';
import {Button} from '@/components/ui/button';
import {RouteIcon} from '@/components/route-icon';
import {api,ngn} from '@/lib/revenue-client';
import {LayoutDashboard,ShoppingBag,Store,Compass,MapPin,Tag,Star,Mail,CreditCard,TrendingUp,Calendar} from '@/components/icons';

const tabs=[
 ['overview','Overview',LayoutDashboard],['profile','Vendor profile',Store],['products','Products & inventory',ShoppingBag],['directory','Business directory',MapPin],['tours','Tours & bookings',Compass],['guides','Guide profile',Store],['itinerary','My itineraries',Calendar],['enquiries','Enquiries',Mail],['orders','Sales & fulfilment',CreditCard],['promotions','Promotions',Tag],['earnings','Earnings & settlements',TrendingUp],['reviews','Reviews',Star],['receipts','My receipts',CreditCard],
] as const;
function useVendorData(view:string){
 const {user}=useAuth(),[data,setData]=useState<any>(),[error,setError]=useState('');
 const refresh=useCallback(async()=>{setError('');try{setData(await api('vendor-workspace?view='+view));}catch(e){setError((e as Error).message);}},[view,user?.id]);
 useEffect(()=>{setData(undefined);if(user)void refresh();},[refresh,user?.id]);
 return {data,error,refresh};
}
function Overview(){
 const {user}=useAuth(),{data,error,refresh}=useVendorData('overview');
 if(!data)return error?<p role="alert" className="text-destructive">{error} <button onClick={()=>void refresh()} className="underline">Retry</button></p>:<ContentLoading label="Loading your business activity…"/>;
 const count=(kind:string)=>data.listings.filter((r:any)=>r._id.kind===kind).reduce((sum:number,r:any)=>sum+r.count,0);
 const pending=data.listings.filter((r:any)=>r._id.status==='pending').reduce((sum:number,r:any)=>sum+r.count,0);
 const paid=data.orders.find((r:any)=>r._id==='paid');
 return <div className="space-y-6"><div><h2 className="text-xl font-semibold">Welcome, {user?.name}</h2><p className="text-sm text-muted-foreground">{user?.role==='VENDOR'?'Your approved vendor account is ready to manage products.':'Apply for vendor verification to start selling products. You can submit business and tourism listings or plan a visit.'}</p></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[{title:'Products',value:count('product'),href:'products'},{title:'Pending approvals',value:pending,href:'profile'},{title:'Paid sales & bookings',value:ngn(paid?.net||0),href:'orders'},{title:'Unfulfilled paid orders',value:paid?.unfulfilled||0,href:'orders'}].map(c=><Link key={c.title} href={'?tab='+c.href} className="rounded-xl border bg-card p-4 hover:border-primary"><p className="text-sm text-muted-foreground">{c.title}</p><p className="mt-2 text-2xl font-semibold text-primary">{c.value}</p></Link>)}</div><div className="flex flex-wrap gap-2"><Button asChild><Link href="?tab=profile">Manage vendor profile</Link></Button><Button variant="outline" asChild><Link href="?tab=directory">Submit a business</Link></Button><Button variant="outline" asChild><Link href="?tab=tours">Manage tours</Link></Button><Button variant="outline" asChild><Link href="/hub/my">All my community activity</Link></Button></div></div>;
}
function Enquiries(){
 const {data,error,refresh}=useVendorData('enquiries'),[notes,setNotes]=useState<Record<string,string>>({}),[message,setMessage]=useState(''),[busy,setBusy]=useState('');
 async function update(id:string,status:string){setBusy(id);setMessage('');try{const r=await fetch('/api/hub/actions',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,status,note:notes[id]||''})}),j=await r.json();if(!r.ok)throw Error(j.error);setMessage('Enquiry updated.');await refresh();}catch(e){setMessage((e as Error).message);}finally{setBusy('');}}
 if(!data)return error?<p role="alert">{error}</p>:<ContentLoading label="Loading enquiries…"/>;
 return <div className="grid gap-3"><h2 className="text-xl font-semibold">Enquiries for your listings</h2>{message&&<p role="status" className="rounded border p-3 text-sm">{message}</p>}{!data.actions.length&&<p className="rounded-xl border border-dashed p-5 text-muted-foreground">No enquiries yet.</p>}{data.actions.map((x:any)=><article className="rounded-xl border bg-card p-4 grid gap-2" key={x.id}><div className="flex justify-between gap-2"><h3 className="font-semibold">{x.recordTitle}</h3><span className="text-sm capitalize">{x.status}</span></div><p className="whitespace-pre-wrap text-sm">{x.message}</p>{x.reviewNote&&<p className="text-sm">Previous response: {x.reviewNote}</p>}{['pending','approved','in_progress'].includes(x.status)&&<><textarea aria-label="Enquiry response" placeholder="Reply or review note" className="rounded border bg-background p-2 text-sm" value={notes[x.id]||''} onChange={e=>setNotes(s=>({...s,[x.id]:e.target.value}))}/><div className="flex flex-wrap gap-2">{(x.status==='pending'?['approved','rejected']:x.status==='approved'?['in_progress']:['resolved']).map(status=><Button variant="outline" size="sm" key={status} disabled={!!busy} onClick={()=>void update(x.id,status)}>{status.replace('_',' ')}</Button>)}</div></>}</article>)}</div>;
}
function Reviews(){
 const {data,error,refresh}=useVendorData('reviews');
 return <div className="space-y-5"><section className="space-y-3"><h2 className="font-semibold text-xl">Customer reviews of your listings</h2>{error?<p role="alert">{error} <button onClick={()=>void refresh()} className="underline">Retry</button></p>:!data?<ContentLoading label="Loading reviews…"/>:!data.reviews.length?<p className="rounded-xl border border-dashed p-4 text-muted-foreground">No approved customer reviews yet.</p>:data.reviews.map((r:any)=><article key={r.id} className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">{r.listing}</p><h3 className="font-semibold">{r.title}</h3><p className="flex items-center gap-1 text-primary font-semibold"><Star className="h-4 w-4"/>{r.rating}/5</p><p className="text-sm mt-2 whitespace-pre-wrap">{r.description}</p></article>)}</section><h2 className="font-semibold text-xl">Review your own purchases</h2><p className="text-sm text-muted-foreground">Use a verified paid order or booking reference from your receipts.</p><Button asChild variant="outline"><Link href="/hub/payments">Find payment reference</Link></Button><Records moduleId="marketplace" onlyKind="review" scope="mine" embedded initialCreate={useSearchParams().get('create')==='1'}/></div>;
}
export function VendorDashboard(){
 const {user,isLoading}=useAuth(),params=useSearchParams(),requested=params.get('tab')||'overview',tab=tabs.some(t=>t[0]===requested)?requested:'overview',create=params.get('create')==='1';
 if(isLoading)return <ContentLoading label="Loading your account…"/>;
 if(!user)return <div className="container px-4 py-12"><section className="mx-auto max-w-xl rounded-xl border bg-card p-6 space-y-4"><h1 className="text-2xl font-semibold">Vendor &amp; visitor workspace</h1><p className="text-muted-foreground">Sign in to register a business, manage listings, review orders or plan a visit.</p><Button asChild><Link href={loginPath('/vendor/dashboard?'+params)}>Sign in</Link></Button></section></div>;
 const kind=({profile:'vendor',products:'product',directory:'service',tours:'tour',guides:'guide',itinerary:'itinerary'} as Record<string,string>)[tab];
 const module=kind==='service'?'directories':['tour','guide','itinerary'].includes(kind)?'tourism':'marketplace';
 return <div className="container px-4 py-7 lg:px-8 space-y-6"><div className="flex flex-wrap justify-between items-start gap-3"><div><p className="text-sm font-semibold text-primary">Ilé-Ifẹ̀ local enterprise</p><h1 className="text-3xl font-bold font-display">Vendor &amp; visitor workspace</h1><p className="text-sm text-muted-foreground">Your listings, approvals, bookings and earnings in one place.</p></div><Button variant="outline" asChild><Link href="/marketplace">Browse marketplace</Link></Button></div>
 <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)]"><nav aria-label="Vendor workspace" className="rounded-xl border bg-card p-2 flex flex-wrap gap-1 lg:flex-col lg:self-start">{tabs.map(([id,label,Icon])=><Link key={id} href={'?tab='+id} aria-current={id===tab?'page':undefined} className={'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm '+(id===tab?'bg-primary text-primary-foreground font-semibold':'hover:bg-muted')}><Icon className="h-4 w-4 shrink-0"/>{label}</Link>)}</nav>
 <section className="min-w-0 space-y-5" key={user.id+':'+tab+':'+create}><h2 className="text-2xl font-semibold">{tabs.find(t=>t[0]===tab)?.[1]}</h2>{tab==='overview'?<Overview/>:kind?<>{tab==='products'&&user.role!=='VENDOR'&&!['PALACE_ADMIN','SUPER_ADMIN'].includes(user.role)&&<div className="rounded-xl border border-gold/50 bg-card p-4 text-sm">Vendor approval is required for new product listings. <Link className="underline text-primary" href="?tab=profile">Apply or check your application</Link>.</div>}<Records moduleId={module} scope="mine" onlyKind={kind} embedded initialCreate={create}/></>:tab==='enquiries'?<Enquiries/>:tab==='orders'?<Payments seller/>:tab==='reviews'?<Reviews/>:tab==='promotions'?<RevenueWorkspace section="promotions"/>:tab==='earnings'?<RevenueWorkspace section="earnings"/>:tab==='receipts'?<RevenueWorkspace section="documents"/>:null}</section></div></div>;
}
