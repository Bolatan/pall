import Link from 'next/link';
import {CommerceHero} from '@/components/commerce-hero';
import {CommerceListings} from '@/components/commerce-listings';
import {TourismLandmarks} from '@/components/tourism-landmarks';
import {Button} from '@/components/ui/button';
import {ifeImages} from '@/lib/ife-theme';
export default function TourismPage(){
 return <><CommerceHero title="Tourism & heritage" description="Explore sacred landmarks, discover local guides, book cultural experiences and plan your visit to the cradle of Yorùbá heritage." image={ifeImages.oranmiyan} path="/tourism"/>
 <div className="container px-4 py-8 lg:px-8 space-y-10"><nav aria-label="Tourism sections" className="flex flex-wrap gap-2">{[['#tours','Guided tours'],['#guides','Local guides'],['#landmarks','Sacred landmarks & virtual tours'],['/directory','Hotels & local services'],['/explore','Interactive map'],['/vendor/dashboard?tab=itinerary','Plan my visit']].map(([href,label])=><Button key={href} variant="outline" asChild><Link href={href}>{label}</Link></Button>)}</nav>
 <section id="tours" className="space-y-5 scroll-mt-32"><div className="flex flex-wrap justify-between gap-2"><h2 className="text-2xl font-bold">Guided tours &amp; bookings</h2><Button asChild variant="outline"><Link href="/vendor/dashboard?tab=tours&create=1">List a tour</Link></Button></div><CommerceListings kind="tour" title="Book an approved tour" section="tours"/></section>
 <section id="guides" className="space-y-5 scroll-mt-32 border-t pt-8"><div className="flex flex-wrap justify-between gap-2"><h2 className="text-2xl font-bold">Local tour guides</h2><Button asChild variant="outline"><Link href="/vendor/dashboard?tab=guides&create=1">Register as a guide</Link></Button></div><CommerceListings kind="guide" title="Approved local guides"/></section>
 <section id="landmarks" className="space-y-5 scroll-mt-32 border-t pt-8"><h2 className="text-2xl font-bold">Sacred landmarks &amp; virtual tours</h2><TourismLandmarks/></section></div></>;
}
