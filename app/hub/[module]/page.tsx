import {HubWorkspace} from '@/components/hub-workspace';
import {redirect} from 'next/navigation';
import {legacyFestivalHref} from '@/lib/event-routes';
import {isCommerceModule,legacyCommerceHref} from '@/lib/commerce-routes';
export default function Page({params,searchParams}:{params:{module:string};searchParams:Record<string,string|string[]|undefined>}){
 if(params.module==='festival')redirect(legacyFestivalHref(searchParams));
 if(isCommerceModule(params.module))redirect(legacyCommerceHref(params.module,searchParams));
 return <HubWorkspace moduleId={params.module}/>;
}
