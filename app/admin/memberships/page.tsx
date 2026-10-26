'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminMembershipsRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/admin?tab=members');
  }, [router]);

  return (
    <div className="container mx-auto flex min-h-[50vh] items-center justify-center p-8">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-sm font-medium text-muted-foreground">Redirecting to Admin Control Panel...</p>
      </div>
    </div>
  );
}
