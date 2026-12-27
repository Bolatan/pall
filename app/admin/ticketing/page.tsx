import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {actorFor} from '@/lib/server/auth';
import {ticketStaffRoles} from '@/lib/hub/ticketing';
import TicketingWorkspace from '@/components/ticketing-workspace';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export default async function TicketingAdminPage(){
 const cookie=headers().get('cookie')||'';
 const actor=await actorFor(new Request('http://localhost/admin/ticketing',{headers:{cookie}}),false);
 if(!actor||!ticketStaffRoles.some(role=>role===actor.role))redirect('/admin');
 return <TicketingWorkspace administration/>;
}
