import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { actorFor, adminRoles } from '@/lib/server/auth';
import RolesReference from './roles-reference';

// Authorize every request on the server; the navigation link is not a security boundary.
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export default async function AdminRolesPage() {
  const cookie = headers().get('cookie') ?? '';
  const actor = await actorFor(new Request('http://localhost/admin/roles', { headers: { cookie } }), false);
  if (!actor || !adminRoles.includes(actor.role)) redirect('/admin');
  return <RolesReference />;
}
