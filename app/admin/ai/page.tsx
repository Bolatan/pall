import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {actorFor,adminRoles} from '@/lib/server/auth';
import AiDiagnostics from '@/components/ai-diagnostics';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export default async function AiAdminPage(){
 const actor=await actorFor(new Request('http://localhost/admin/ai',{headers:{cookie:headers().get('cookie')||''}}),false);
 if(!actor||!adminRoles.includes(actor.role))redirect('/admin');
 return <AiDiagnostics/>;
}
