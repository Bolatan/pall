import Link from 'next/link';
import {CommerceHero} from '@/components/commerce-hero';
import {CommerceListings} from '@/components/commerce-listings';
import {Button} from '@/components/ui/button';
import {ifeImages} from '@/lib/ife-theme';
import {SponsoredSidebar} from '@/components/sponsored-sidebar';
export default function DirectoryPage({searchParams}:{searchParams:{record?:string|string[]}}){
 const record=typeof searchParams.record==='string'?searchParams.record:'';
 return <><CommerceHero title="Local business directory" description="Find the people and services that make Ilé-Ifẹ̀ thrive — from shops and artisans to hospitality, healthcare, transport and education." image={ifeImages.oau} path="/directory"/><div className="container px-4 py-8 lg:px-8 space-y-6"><div className="flex flex-wrap items-center gap-2 justify-between"><h2 className="text-2xl font-semibold">Find a local business</h2><div className="flex flex-wrap gap-2"><Button variant="outline" asChild><Link href="/explore">Explore on the map</Link></Button><Button asChild><Link href="/vendor/dashboard?tab=directory&create=1">Submit your business</Link></Button></div></div><CommerceListings kind="service" title="Community business listings" section="businesses" sponsoredSidebar={record?<SponsoredSidebar excludeId={record}/>:undefined}/></div></>;
}
