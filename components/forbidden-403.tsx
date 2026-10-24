'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export function Forbidden403({ requiredRole }: { requiredRole?: string }) {
  return (
    <div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 py-16">
      <Card className="max-w-md p-8 text-center shadow-lg border-destructive/30">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <div className="text-xs font-bold uppercase tracking-widest text-destructive">403 Forbidden</div>
        <h1 className="mt-2 font-display text-2xl font-bold">Access Denied</h1>
        <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
          You do not have permission to access this page. {requiredRole ? `Required role: ${requiredRole}.` : 'Please request access from a Super Admin.'}
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <Button asChild variant="default">
            <Link href="/auth">
              Switch Role or Log In
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Return Home
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
