'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/app-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ShieldCheck,
  UserCheck,
  FileText,
  BookOpen,
  HandHeart,
  Receipt,
  Building2,
  FileSpreadsheet,
  Lock,
  ArrowRight,
} from 'lucide-react';

export default function AdminPortalHubPage() {
  const { currentUser } = useApp();

  if (!currentUser) {
    return <div className="p-8 text-center">Loading Admin Portal...</div>;
  }

  const isAnyAdmin =
    currentUser.role === 'union_officer' ||
    currentUser.role === 'palace_admin' ||
    currentUser.role === 'content_editor' ||
    currentUser.role === 'super_admin';

  if (!isAnyAdmin) {
    return (
      <div className="container mx-auto px-4 py-16 text-center max-w-lg">
        <Card className="border-red-500/20 shadow-lg">
          <CardHeader>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10 text-red-600">
              <Lock className="h-7 w-7" />
            </div>
            <CardTitle className="text-2xl font-bold text-red-600">403 — Access Denied</CardTitle>
            <CardDescription>
              The Admin Portal is restricted to administrative role accounts (Union Officer, Palace Admin, Content Editor, Super Admin).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>Current role: <Badge variant="outline" className="font-mono">{currentUser.role}</Badge></p>
            <p>Please switch to an administrative role in the user roles switcher to access these tools.</p>
            <Button asChild className="w-full">
              <Link href="/roles">Switch Role</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const modules = [
    {
      title: 'Membership Approvals Queue',
      desc: 'Review and approve/reject indigene and resident applications for Member role access.',
      href: '/admin/approvals',
      icon: UserCheck,
      allowedRoles: ['union_officer', 'palace_admin', 'super_admin'],
    },
    {
      title: 'Palace Announcements Editorial Desk',
      desc: 'Draft statements, submit for review, approve, and publish with timestamps.',
      href: '/admin/announcements',
      icon: FileText,
      allowedRoles: ['content_editor', 'palace_admin', 'super_admin'],
    },
    {
      title: 'Oral Heritage Submissions Moderation',
      desc: 'Review elder oral recordings, verify consent, and set visibility (Public/Members/Restricted).',
      href: '/admin/heritage',
      icon: BookOpen,
      allowedRoles: ['palace_admin', 'super_admin'],
    },
    {
      title: 'Fundraising Campaign Management',
      desc: 'Create new levy campaigns in Draft, set targets, deadlines, and publish for contributions.',
      href: '/admin/campaigns',
      icon: HandHeart,
      allowedRoles: ['union_officer', 'super_admin'],
    },
    {
      title: 'Offline Payments Ledger (Maker-Checker)',
      desc: 'Record cash and bank transfers. Enforce dual-control maker-checker verification rules.',
      href: '/admin/offline-payments',
      icon: Receipt,
      allowedRoles: ['union_officer', 'super_admin'],
    },
    {
      title: 'Project Spend Updates',
      desc: 'Post progress updates, recalculate spend-to-date, and handle overspend warnings.',
      href: '/admin/projects',
      icon: Building2,
      allowedRoles: ['union_officer', 'super_admin'],
    },
    {
      title: 'Treasury Financial Reports',
      desc: 'Filter ledger receipts by campaign and date range, then export CSV reports.',
      href: '/admin/reports',
      icon: FileSpreadsheet,
      allowedRoles: ['union_officer', 'super_admin'],
    },
    {
      title: 'System Activity Audit Logs',
      desc: 'Inspect immutable logs tracking who performed what governance action and when.',
      href: '/admin/audit-log',
      icon: ShieldCheck,
      allowedRoles: ['super_admin'],
    },
  ];

  return (
    <div className="container mx-auto px-4 py-10 lg:px-8 max-w-6xl space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <Badge className="bg-primary text-primary-foreground text-xs mb-2">
            Governance & Administration
          </Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Ile-Ife Platform Administrative Portal
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Centralized hub for role-based governance, approvals, content publishing, treasury, and audit logging.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="font-mono text-xs p-2">
            Active Role: {currentUser.role.replace('_', ' ').toUpperCase()}
          </Badge>
          <Button asChild size="sm" variant="outline">
            <Link href="/roles">Switch Role</Link>
          </Button>
        </div>
      </div>

      {/* Admin Modules Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((m) => {
          const Icon = m.icon;
          const isAllowed = m.allowedRoles.includes(currentUser.role);

          return (
            <Card
              key={m.href}
              className={`border-border hover:border-gold/40 transition-all shadow-md flex flex-col justify-between ${
                !isAllowed ? 'opacity-60 bg-muted/30' : ''
              }`}
            >
              <CardHeader>
                <div className="flex justify-between items-start gap-2 mb-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  {!isAllowed && (
                    <Badge variant="outline" className="text-[10px] text-red-500 border-red-300">
                      Restricted Role
                    </Badge>
                  )}
                </div>
                <CardTitle className="font-display text-lg font-bold">{m.title}</CardTitle>
                <CardDescription className="text-xs text-muted-foreground leading-relaxed">{m.desc}</CardDescription>
              </CardHeader>

              <CardContent className="pt-0">
                <Button
                  asChild
                  disabled={!isAllowed}
                  className={`w-full text-xs font-semibold ${
                    isAllowed ? 'bg-gradient-to-r from-primary to-gold text-primary-foreground' : 'bg-muted text-muted-foreground'
                  }`}
                >
                  <Link href={m.href}>
                    {isAllowed ? 'Open Module' : '403 — Role Restricted'} <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
