'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/app-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, Search, Lock, ArrowLeft, ShieldAlert } from 'lucide-react';

export default function AuditLogPage() {
  const { currentUser, auditLogs } = useApp();

  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');

  if (!currentUser) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  // RBAC Check (Super Admin)
  const isAuthorized = currentUser.role === 'super_admin';

  if (!isAuthorized) {
    return (
      <div className="container mx-auto px-4 py-16 text-center max-w-lg">
        <Card className="border-red-500/20 shadow-lg">
          <CardHeader>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10 text-red-600">
              <Lock className="h-7 w-7" />
            </div>
            <CardTitle className="text-2xl font-bold text-red-600">403 — Access Denied</CardTitle>
            <CardDescription>
              Platform audit log inspection is restricted strictly to Super Administrators.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>Current role: <Badge variant="outline" className="font-mono">{currentUser.role}</Badge></p>
            <p>Please switch to Super Admin role in the top header bar to inspect immutable logs.</p>
            <Button asChild className="w-full">
              <Link href="/roles">Switch Role</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const actions = Array.from(new Set(auditLogs.map((a) => a.action)));

  const filteredLogs = auditLogs.filter((log) => {
    const matchesSearch =
      !search ||
      log.userName.toLowerCase().includes(search.toLowerCase()) ||
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.details.toLowerCase().includes(search.toLowerCase()) ||
      log.timestamp.includes(search);
    const matchesAction = actionFilter === 'all' || log.action === actionFilter;
    return matchesSearch && matchesAction;
  });

  return (
    <div className="container mx-auto px-4 py-10 lg:px-8 max-w-5xl space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-1">
            <Link href="/admin"><ArrowLeft className="mr-1 h-4 w-4" /> Admin Hub</Link>
          </Button>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            System Activity Audit Logs
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Immutable system audit logs tracking governance, membership approvals, content publishing, and financial actions.
          </p>
        </div>

        <Badge className="bg-indigo-600 text-white px-3 py-1 text-xs self-start md:self-auto">
          IMMUTABLE LEDGER — NO EDIT / DELETE ALLOWED
        </Badge>
      </div>

      {/* Search & Action Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Filter audit logs by user, action, details, or date..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0">
          <Button
            size="sm"
            variant={actionFilter === 'all' ? 'default' : 'outline'}
            onClick={() => setActionFilter('all')}
          >
            All Actions
          </Button>
          {actions.map((act) => (
            <Button
              key={act}
              size="sm"
              variant={actionFilter === act ? 'default' : 'outline'}
              onClick={() => setActionFilter(act)}
            >
              {act}
            </Button>
          ))}
        </div>
      </div>

      {/* Audit Log Table */}
      <Card className="border-border overflow-hidden shadow-md">
        <CardHeader className="bg-muted/20 border-b border-border">
          <CardTitle className="text-base flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-indigo-600" /> Log Entries ({filteredLogs.length})
          </CardTitle>
          <CardDescription>
            Audit entries cannot be modified or deleted through the user interface.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {filteredLogs.map((log) => (
              <div key={log.id} className="p-4 hover:bg-muted/20 space-y-1">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-mono text-[10px] bg-indigo-500/10 text-indigo-700 border-indigo-300">
                      {log.action}
                    </Badge>
                    <span className="font-bold text-sm">{log.userName}</span>
                  </div>
                  <span className="text-xs font-mono text-muted-foreground">{log.timestamp}</span>
                </div>
                <p className="text-xs text-foreground/80 leading-relaxed pl-1">{log.details}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
