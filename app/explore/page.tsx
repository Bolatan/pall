import Link from 'next/link';
import {publicCmsContent} from '@/lib/server/cms';
import {database} from '@/lib/server/db';
import {getKind,type HubRecord} from '@/lib/hub/catalog';
import {publishedHubRecord} from '@/lib/server/hub';
import {itemTitle,itemDescription,cmsUrl} from '@/lib/cms';
import {validCoordinates,cmsMapLocation,type MapPoint} from '@/lib/explore-map';
import {ExploreMap} from '@/components/explore-map';
export const dynamic='force-dynamic';
export const metadata={title:'Explore Ilé-Ifẹ̀ | Interactive map'};
// Approximate pin: the published coordinates of the National Museum beside the palace, not a survey of the palace itself.
const palace:MapPoint={id:'palace:ooni',name:'Palace of the Ooni of Ife',category:'landmark',description:'The royal seat of the Ooni of Ife, in Enuwa, at the centre of Ilé-Ifẹ̀.',address:'Enuwa Square, Ilé-Ifẹ̀, Osun State, Nigeria',href:'/palace',latitude:7.482654,longitude:4.559859,referenceNote:'Approximate pin: placed using the National Museum next to the palace.',referenceSource:'https://en.wikipedia.org/wiki/Ife_National_Museum'};
export default async function ExplorePage(){
 let points:MapPoint[]=[],error=false;
 try{
 const db=await database(),[content,records]=await Promise.all([publicCmsContent(),db.collection<HubRecord>('hub_records').find({kind:{$in:['landmark','service']},status:'approved'}).limit(1000).toArray()]);
 const editorial=(['landmarks','businesses','quarters'] as const).flatMap(section=>(content[section]||[]).map(r=>({id:'cms:'+r.id,name:itemTitle(r),category:section==='businesses'?'business' as const:'landmark' as const,description:itemDescription(r),href:cmsUrl(r.cmsSlug),...cmsMapLocation(section,r)})));
 const live=records.flatMap(r=>{const k=getKind(r.kind);if(!k||!publishedHubRecord(r,null,k))return [];return [{id:'hub:'+r.id,name:r.title,category:r.kind==='landmark'?'landmark' as const:'business' as const,description:r.description,address:String(r.fields.location||''),href:'/hub/'+k.module+'?record='+encodeURIComponent(r.id),...(validCoordinates(r.fields.latitude,r.fields.longitude)||{latitude:null,longitude:null})}];});
 const others=[...editorial,...live];
 points=others.some(x=>/ooni.{0,3}s palace|palace of the ooni/i.test(x.name)&&x.latitude!==null)?others:[palace,...others];
 }catch{points=[palace];error=true;}
 return <main><section className="relative overflow-hidden bg-primary text-white"><div className="absolute inset-0 bg-[url('/ife/oranmiyan.webp')] bg-cover bg-center opacity-20"/><div className="container relative px-4 py-8"><Link href="/marketplace" className="text-sm underline">Marketplace & tourism</Link><h1 className="mt-3 text-3xl font-bold md:text-4xl">Explore Ilé-Ifẹ̀</h1><p className="mt-2 max-w-3xl text-white/90">Find published sacred landmarks, traditional quarters and local services. Select a map marker or a place from the directory.</p></div></section><div className="container px-4 py-6"><ExploreMap points={points}/>{error&&<p role="alert" className="mt-3 text-destructive">Some location records are temporarily unavailable.</p>}</div></main>;
}
