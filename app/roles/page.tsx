import { redirect } from 'next/navigation';

// Preserve existing bookmarks without exposing the administrative page publicly.
export default function LegacyRolesPage() {
  redirect('/admin/roles');
}
