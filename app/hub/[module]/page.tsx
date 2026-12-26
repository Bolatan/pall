import {HubWorkspace} from '@/components/hub-workspace';
export default function Page({params}:{params:{module:string}}){return <HubWorkspace moduleId={params.module}/>;}
