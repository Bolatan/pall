import {AdminShell} from '@/components/admin-shell';
import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {loginPath} from '@/lib/auth/return-path';
import {hasAnyRole} from '@/lib/auth/account-state';
import {actorFor,adminRoles} from '@/lib/server/auth';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export default async function AdminLayout({children}:{children:React.ReactNode}){
 const actor=await actorFor(new Request('http://localhost/admin',{headers:{cookie:headers().get('cookie')||''}}),false);
 if(!actor)redirect(loginPath(headers().get('x-pall-admin-path')||'/admin'));
 const admin=hasAnyRole(actor,adminRoles),author=hasAnyRole(actor,['NEWS_AUTHOR']);
 if(!admin&&!author)redirect('/');
 if(!admin&&headers().get('x-pall-admin-path')?.split('?')[0]!=='/admin/content')redirect('/admin/content?section=ooniNews');
 return <AdminShell role={actor.role} authorOnly={!admin}>{children}</AdminShell>;
}
