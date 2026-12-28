import {HubWorkspace} from '@/components/hub-workspace';
import {redirect} from 'next/navigation';
import {isCommerceModule,legacyCommerceHref} from '@/lib/commerce-routes';
export default function Page({params,searchParams}:{params:{module:string};searchParams:Record<string,string|string[]|undefined>}){
 if(isCommerceModule(params.module))redirect(legacyCommerceHref(params.module,searchParams));
 return <HubWorkspace moduleId={params.module}/>;
}
