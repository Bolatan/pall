import {redirect} from 'next/navigation';
import Link from 'next/link';
import {CommerceHero} from '@/components/commerce-hero';
import {LiveMarketplace} from '@/components/live-marketplace';
import {CommerceListings} from '@/components/commerce-listings';
import {ifeImages} from '@/lib/ife-theme';
import {legacyCommerceHref} from '@/lib/commerce-routes';
import {Button} from '@/components/ui/button';
export default function MarketplacePage({searchParams}:{searchParams:Record<string,string|string[]|undefined>}){
 const tab=searchParams.tab;
 if(typeof tab==='string'&&['tours','landmarks','directory','vendor','admin'].includes(tab))redirect(legacyCommerceHref('marketplace',searchParams));
 return <><CommerceHero title="Marketplace & local enterprise" description="Shop crafts, textiles and products from local sellers. Discover trusted businesses and support Ilé-Ifẹ̀’s creative economy." image={ifeImages.bronze} path="/marketplace"/>
 <div className="container px-4 py-8 lg:px-8 space-y-10"><section className="space-y-4"><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-2xl font-bold">Crafts &amp; textiles</h2><p className="text-sm text-muted-foreground">Purchase approved listings or contact makers directly.</p></div><Button asChild><Link href="/vendor/dashboard?tab=profile">Become a vendor</Link></Button></div><LiveMarketplace/></section>
 <section id="reviews" className="scroll-mt-32 border-t pt-8 space-y-4"><div className="flex flex-wrap justify-between gap-3"><h2 className="text-2xl font-semibold">Customer reviews</h2><Button asChild variant="outline"><Link href="/vendor/dashboard?tab=reviews&create=1">Submit a verified purchase review</Link></Button></div><CommerceListings kind="review" title="Published customer reviews"/></section></div></>;
}
