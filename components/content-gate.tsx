'use client';
import { Fragment, useEffect, useState } from 'react';
import { sections } from '@/lib/content';
import { useAuth } from '@/components/auth-provider';

/** Shows bundled content at once, then swaps in the MongoDB copy and remounts readers. */
export function ContentGate({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let active = true;
    fetch('/api/content', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(r => {
      if (!active || !r) return;
      for (const [key, items] of Object.entries(r.content as Record<string, any[]>)) sections[key]?.splice(0, sections[key].length, ...items);
      setVersion(v => v + 1);
    }).catch(() => {});
    return () => { active = false; };
  }, [user?.id]);
  return <Fragment key={version}>{children}</Fragment>;
}
