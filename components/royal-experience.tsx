'use client';
import {createContext,useContext,useEffect,useRef,useState,useCallback,type ReactNode} from 'react';
import Link from 'next/link';
import {usePathname,useRouter} from 'next/navigation';
import {Button} from '@/components/ui/button';
import {useAuth} from '@/components/auth-provider';
import {Bookmark,Compass,Calendar,MessageCircle,Settings,ChevronUp,CheckCircle,Search,Clock} from '@/components/icons';
import {safeExperienceHref,type SavedPlace} from '@/lib/royal-experience';
import {Dialog,DialogContent,DialogDescription,DialogTitle,DialogTrigger} from '@/components/ui/dialog';
const DEFAULT={theme:'light',text:'normal',contrast:false,motion:true,history:true};
type Prefs=typeof DEFAULT;
type Profile={saved:SavedPlace[];recent:SavedPlace[]};
const EMPTY:Profile={saved:[],recent:[]};
type Ctx={prefs:Prefs;setPrefs:(p:Prefs)=>void;profile:Profile;loading:boolean;error:string;mutate:(action:string,item?:SavedPlace)=>Promise<void>};
const Experience=createContext<Ctx|undefined>(undefined);
export function useExperience(){return useContext(Experience);}
export function RoyalExperience({children}:{children:ReactNode}){
 const {user}=useAuth(),[prefs,setPrefs]=useState<Prefs>(DEFAULT),[ready,setReady]=useState(false),[profile,setProfile]=useState<Profile>(EMPTY),[loading,setLoading]=useState(false),[error,setError]=useState('');
 const activeId=useRef('');activeId.current=user?.id||'';
 useEffect(()=>{try{const v=JSON.parse(localStorage.getItem('ife-accessibility')||'{}');setPrefs({theme:['system','light','dark'].includes(v.theme)?v.theme:'light',text:['normal','large','larger'].includes(v.text)?v.text:'normal',contrast:v.contrast===true,motion:v.motion!==false,history:v.history!==false});}catch{}setReady(true);},[]);
 useEffect(()=>{if(!ready)return;try{localStorage.setItem('ife-accessibility',JSON.stringify(prefs));}catch{}const media=window.matchMedia('(prefers-color-scheme: dark)'),root=document.documentElement;const apply=()=>{root.classList.toggle('dark',prefs.theme==='dark'||prefs.theme==='system'&&media.matches);root.dataset.ifeText=prefs.text;root.dataset.ifeContrast=String(prefs.contrast);root.dataset.ifeReduce=String(!prefs.motion);};apply();media.addEventListener('change',apply);return()=>media.removeEventListener('change',apply);},[prefs,ready]);
 useEffect(()=>{setProfile(EMPTY);setError('');if(!user?.id){setLoading(false);return;}const controller=new AbortController(),id=user.id;setLoading(true);fetch('/api/account/experience',{cache:'no-store',signal:controller.signal}).then(async r=>{if(!r.ok)throw Error('Saved places unavailable.');return r.json();}).then(data=>{if(activeId.current===id&&!controller.signal.aborted)setProfile(data);}).catch(e=>{if(!controller.signal.aborted)setError(e.message);}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});return()=>controller.abort();},[user?.id]);
 const mutate=useCallback(async(action:string,item?:SavedPlace)=>{const id=activeId.current;if(!id)throw Error('Sign in to save items.');const res=await fetch('/api/account/experience',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...item})});const data=await res.json();if(!res.ok)throw Error(data.error||'Unable to save changes.');if(activeId.current===id)setProfile(p=>action==='clearHistory'?{...p,recent:[]}:data);},[]);
 return <Experience.Provider value={{prefs,setPrefs,profile,loading,error,mutate}}>{children}<ExperienceNavigation/></Experience.Provider>;
}
export function SavePlace({item}:{item:SavedPlace}){
 const ctx=useExperience(),{user}=useAuth(),router=useRouter(),[busy,setBusy]=useState(false),[error,setError]=useState('');
 if(!ctx||!safeExperienceHref(item.href))return null;const saved=ctx.profile.saved.some(r=>r.href===item.href);
 return <span className="inline-flex flex-wrap items-center gap-2"><Button type="button" variant="outline" size="sm" aria-pressed={saved} disabled={busy||ctx.loading} onClick={async()=>{if(!user){router.push('/login?from='+encodeURIComponent(item.href));return;}setBusy(true);setError('');try{await ctx.mutate(saved?'remove':'save',item);}catch(e){setError((e as Error).message);}finally{setBusy(false);}}}><Bookmark className="mr-1.5 h-4 w-4" weight={saved?'fill':'regular'}/>{saved?'Saved':'Save'}</Button>{error&&<small role="alert" className="text-destructive">{error}</small>}</span>;
}
export function RememberPlace({item}:{item:SavedPlace}){
 const ctx=useExperience(),{user}=useAuth(),sent=useRef('');
 const mutate=ctx?.mutate,history=ctx?.prefs.history;
 useEffect(()=>{if(!user||!mutate||!history||!safeExperienceHref(item.href))return;const key=user.id+':'+item.href;if(sent.current===key)return;sent.current=key;void mutate('view',item).catch(()=>{});},[user?.id,item.href,item.title,history,mutate]);
 return null;
}
export function SavedPlaces(){
 const ctx=useExperience();const [error,setError]=useState('');if(!ctx)return null;
 return <section className="culture-panel p-5 space-y-4"><h2 className="text-xl font-bold text-primary">Your cultural journey</h2>{ctx.loading?<p>Loading saved places…</p>:ctx.error?<p role="alert">{ctx.error}</p>:<div className="grid gap-4 md:grid-cols-2">{([['Saved places & event watchlist',ctx.profile.saved],['Recently viewed',ctx.profile.recent]] as const).map(([title,items],i)=><div key={title} className="space-y-2"><div className="flex flex-wrap justify-between items-center gap-2"><h3 className="font-semibold">{title}</h3>{i===1&&items.length>0&&<Button variant="ghost" size="sm" onClick={()=>ctx.mutate('clearHistory').catch(e=>setError(e.message))}>Clear history</Button>}</div>{items.length?items.map(item=><div key={item.href} className="rounded-md border flex items-center justify-between gap-2 p-3"><Link href={item.href} className="text-sm font-medium hover:underline break-words">{item.title}<small className="block text-muted-foreground capitalize">{item.kind}</small></Link>{i===0&&<Button type="button" variant="ghost" size="sm" onClick={()=>ctx.mutate('remove',item).catch(e=>setError(e.message))}>Remove</Button>}</div>):<p className="text-sm text-muted-foreground">{i===0?'Save articles, landmarks and events as you explore.':'Your recently viewed published articles will appear here when history is enabled.'}</p>}</div>)}</div>}{error&&<p role="alert" className="text-destructive text-sm">{error}</p>}<Link href="/discover" className="culture-link">Continue exploring</Link></section>;
}
function ExperienceNavigation(){
 const path=usePathname(),ctx=useExperience(),[expanded,setExpanded]=useState(false),[reading,setReading]=useState(0),[navKey,setNavKey]=useState(0);
 useEffect(()=>{setExpanded(false);setNavKey(n=>n+1);setReading(0);},[path]);
 useEffect(()=>{if(!path.startsWith('/content/'))return;const update=()=>{const article=document.querySelector('article[data-ife-reading]');if(!article){setReading(0);return;}const r=article.getBoundingClientRect();setReading(Math.max(0,Math.min(100,(-r.top+100)/Math.max(1,r.height-window.innerHeight+100)*100)));};update();window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);return()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update);};},[path]);
 if(!ctx)return null;const {prefs,setPrefs}=ctx;
 const admin=path.startsWith('/admin'),publicPage=!admin&&!/^\/(login|register|verify-otp|reset-password|forgot-password)/.test(path);
 return <>{publicPage&&<div className="ife-route-indicator" key={navKey} aria-hidden="true"/>}{path.startsWith('/content/')&&<progress className="ife-reading-progress" value={reading} max={100} aria-label="Reading progress"/>}
 <div className="ife-quick-tools" aria-label="Website quick tools">{expanded&&<div className="rounded-xl border bg-card shadow-xl p-3 grid gap-2"><Link className="ife-tool-link" href="/hub/ticketing"><Calendar className="h-5 w-5"/>Events</Link><Link className="ife-tool-link" href="/explore"><Compass className="h-5 w-5"/>Explore map</Link><Link className="ife-tool-link" href="/hub/assistant"><MessageCircle className="h-5 w-5"/>AI assistant</Link><Link className="ife-tool-link" href="/contact">Contact</Link><Link className="ife-tool-link" href="/dashboard"><Bookmark className="h-5 w-5"/>Saved places</Link><Dialog><DialogTrigger asChild><Button variant="outline"><Settings className="mr-2 h-4 w-4"/>Display settings</Button></DialogTrigger><DialogContent><DialogTitle>Display & accessibility</DialogTitle><DialogDescription>These preferences stay on this browser.</DialogDescription><label className="grid gap-1">Theme<select className="rounded border bg-background p-2" value={prefs.theme} onChange={e=>setPrefs({...prefs,theme:e.target.value})}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label><label className="grid gap-1">Text size<select className="rounded border bg-background p-2" value={prefs.text} onChange={e=>setPrefs({...prefs,text:e.target.value})}><option value="normal">Standard</option><option value="large">Large</option><option value="larger">Extra large</option></select></label>{([['contrast','Higher contrast'],['motion','Enable decorative motion'],['history','Remember recently viewed content']] as const).map(([k,t])=><label className="flex gap-2 items-center text-sm" key={k}><input type="checkbox" checked={prefs[k]} onChange={e=>setPrefs({...prefs,[k]:e.target.checked})}/>{t}</label>)}<Button variant="outline" onClick={()=>setPrefs(DEFAULT)}>Restore defaults</Button></DialogContent></Dialog></div>}<Button type="button" size="sm" className="shadow-lg gap-2" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}><Compass className="h-5 w-5"/>Quick tools<ChevronUp className={'h-4 w-4 '+(expanded?'rotate-180':'')}/></Button></div></>;
}
