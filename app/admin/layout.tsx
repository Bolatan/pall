import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {actorFor,adminRoles} from '@/lib/server/auth';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export default async function AdminLayout({children}:{children:React.ReactNode}){
 const actor=await actorFor(new Request('http://localhost/admin',{headers:{cookie:headers().get('cookie')||''}}),false);
 if(!actor)redirect('/login');
 if(!adminRoles.includes(actor.role))redirect('/');
 return <>{children}</>;
}
