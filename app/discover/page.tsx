import {publicCmsContent} from '@/lib/server/cms';
import {storefronts} from '@/lib/server/storefronts';
import {DiscoverCulture} from '@/components/discover-culture';
export const dynamic='force-dynamic';
export const metadata={title:'Discover Ilé-Ifẹ̀',description:'Explore the published royal lineage, heritage, sacred landmarks, festivals, oral histories and local artisan storefronts of Ilé-Ifẹ̀.'};
export default async function DiscoverPage(){
 const [content,stores]=await Promise.allSettled([publicCmsContent(),storefronts()]);
 return <DiscoverCulture content={content.status==='fulfilled'?content.value:{}} stores={stores.status==='fulfilled'?stores.value.slice(0,6):[]} unavailable={content.status==='rejected'||stores.status==='rejected'}/>;
}
