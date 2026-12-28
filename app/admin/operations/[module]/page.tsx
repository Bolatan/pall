import {notFound} from 'next/navigation';
import {HubWorkspace} from '@/components/hub-workspace';
export const dynamic='force-dynamic';
const supported=['payments','marketplace','directories','tourism','review','notifications','summary','migration'];
export default function AdminOperations({params}:{params:{module:string}}){
 if(!supported.includes(params.module))notFound();
 return <HubWorkspace moduleId={params.module} administration/>;
}
