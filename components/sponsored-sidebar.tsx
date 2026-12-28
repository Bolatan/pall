import Link from 'next/link';
import {activeSponsoredListings} from '@/lib/server/sponsored-listings';

export async function SponsoredSidebar({excludeId=''}:{excludeId?:string}){
 const listings=await activeSponsoredListings(excludeId);
 return <aside aria-label="Advertisements" className="min-w-0 self-start space-y-4">
  <h2 className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Advertisements</h2>
  {listings.map(ad=><Link key={ad.id} href={ad.href} className="block overflow-hidden rounded-xl border border-gold/25 bg-card shadow-sm transition-colors hover:border-primary focus-visible:ring-2 focus-visible:ring-primary">
   {ad.image&&<img src={ad.image} referrerPolicy="no-referrer" loading="lazy" alt="" className="aspect-video w-full object-cover bg-muted"/>}
   <div className="space-y-2 p-4">
    <span className="text-xs font-semibold text-primary">Sponsored listing</span>
    <h3 className="font-semibold break-words">{ad.title}</h3>
    <p className="text-sm text-muted-foreground line-clamp-3 break-words">{ad.description}</p>
    <span className="inline-block text-sm font-semibold text-primary underline underline-offset-2">View listing</span>
   </div>
  </Link>)}
  <div className="rounded-xl border border-dashed border-gold/50 bg-card p-4 space-y-2">
   <h3 className="font-semibold text-primary">Advertise with us</h3>
   <p className="text-sm text-muted-foreground">Promote your local business, products or services to the Ilé-Ifẹ̀ community.</p>
   <Link href="/vendor/dashboard?tab=promotions" className="inline-block text-sm font-semibold text-primary underline underline-offset-2">View advertising options</Link>
  </div>
 </aside>;
}
