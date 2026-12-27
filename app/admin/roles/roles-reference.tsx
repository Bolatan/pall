'use client';

import { HeroBackdrop } from '@/components/hero-backdrop';
import { ifeImages } from '@/lib/ife-theme';

import React, { useState } from 'react';
import {
  Globe,
  UserCheck,
  Crown,
  FileText,
  Building2,
  ShieldCheck,
  Store,
  KeyRound,
  CheckCircle2,
  Lock,
  Layers,
  ArrowRight,
  ShieldAlert,
  SlidersHorizontal,
} from '@/components/icons';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/components/language-provider';
import { useAuth } from '@/components/auth-provider';
import { userRoles } from '@/lib/data';
import type { UserRoleData } from '@/lib/data';
import { cn } from '@/lib/utils';

const iconMap = {
  Globe,
  UserCheck,
  Crown,
  FileText,
  Building2,
  ShieldCheck,
  Store,
  KeyRound,
} as const;

export default function RolesReference() {
  const { t, language } = useLanguage();
  const { user, isLoading } = useAuth();
  const [selectedRoleId, setSelectedRoleId] = useState<string>('all');
  const [activeSimulatorRole, setActiveSimulatorRole] = useState<string>('visitor');

  const filteredRoles =
    selectedRoleId === 'all'
      ? userRoles
      : userRoles.filter((r) => r.id === selectedRoleId);

  const activeRoleData =
    userRoles.find((r) => r.id === activeSimulatorRole) || userRoles[0];

  // The server route checks the current session as well. This client check
  // prevents stale content being displayed if an administrator signs out.
  if (isLoading) return <div className="container p-8" role="status">Loading account…</div>;
  if (!user || !['SUPER_ADMIN', 'PALACE_ADMIN', 'UNION_OFFICER'].includes(user.role)) {
    return <div className="container p-8"><p>Administrator access required.</p><Link href="/admin" className="text-primary underline">Return to administration</Link></div>;
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="hero-section relative min-h-[42vh] overflow-hidden">
        <HeroBackdrop src={ifeImages.oau} alt="OAU Motion Ground, Ile-Ife" />

        <div className="container relative z-10 mx-auto flex min-h-[42vh] flex-col justify-end px-4 pb-12 pt-12 lg:px-8">
          <Link href="/admin" className="mb-4 w-fit text-sm font-semibold text-white underline underline-offset-4">
            {language === 'en' ? 'Back to administration' : 'Padà sí ìṣàkóso'}
          </Link>
          <Badge className="mb-4 w-fit border-[#d6b86e] bg-[#10382a] text-[#f7e4b3] hover:bg-[#10382a]">
            <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
            {language === 'en' ? 'Governance & Security' : 'Ìṣàkóso & Ààbò'}
          </Badge>
          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            {t('roles.title')}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white">
            {t('roles.subtitle')}
          </p>
        </div>
      </section>

      {/* Role Summary Grid */}
      <section className="container mx-auto px-4 py-12 lg:px-8">
        {/* Filters */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-6">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              {language === 'en' ? 'Filter by Role' : 'Pín Nípa Ipò'}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedRoleId === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedRoleId('all')}
              className={cn(
                selectedRoleId === 'all' &&
                  'bg-gradient-to-r from-primary to-gold font-semibold shadow-md',
              )}
            >
              {t('roles.filter.all')}
            </Button>
            {userRoles.map((role) => (
              <Button
                key={role.id}
                variant={selectedRoleId === role.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedRoleId(role.id)}
                className={cn(
                  selectedRoleId === role.id &&
                    'bg-gradient-to-r from-primary to-gold font-semibold shadow-md',
                )}
              >
                {role.role[language]}
              </Button>
            ))}
          </div>
        </div>

        {/* Roles List */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {filteredRoles.map((role) => {
            const IconComponent =
              iconMap[role.iconName as keyof typeof iconMap] || ShieldCheck;

            return (
              <Card
                key={role.id}
                className="group relative flex flex-col overflow-hidden border-border/60 bg-card p-6 shadow-md transition-all hover:border-gold/50 hover:shadow-xl"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/10 via-gold/10 to-primary/20 text-primary transition-all group-hover:scale-105 group-hover:from-primary group-hover:to-gold group-hover:text-primary-foreground">
                      <IconComponent className="h-6 w-6" weight="regular" />
                    </div>
                    <div>
                      <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
                        {role.role[language]}
                      </h2>
                      <span className="text-xs font-semibold text-muted-foreground">
                        {role.targetAudience[language]}
                      </span>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      'whitespace-nowrap px-3 py-1 font-semibold',
                      role.badgeColor,
                    )}
                  >
                    {role.role[language]}
                  </Badge>
                </div>

                {/* Description */}
                <p className="mt-4 text-base leading-relaxed text-foreground/90 font-medium border-l-2 border-gold/40 pl-3">
                  {role.description[language]}
                </p>

                {/* Scope */}
                <div className="mt-5 rounded-lg bg-muted/40 p-3 text-xs">
                  <span className="font-bold uppercase tracking-wider text-primary">
                    {t('roles.card.scope')}:
                  </span>{' '}
                  <span className="text-foreground/80 font-medium">
                    {role.scope[language]}
                  </span>
                </div>

                {/* Permissions List */}
                <div className="mt-6 flex-1">
                  <h3 className="mb-3 font-display text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {t('roles.card.permissions')}
                  </h3>
                  <ul className="space-y-2.5">
                    {role.permissions.map((perm, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-muted-foreground"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{perm[language]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Interactive Role Simulator */}
      <section className="bg-secondary text-secondary-foreground py-16 mt-8">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <Badge className="mb-3 border-gold/40 bg-gold/10 text-gold">
              <Layers className="mr-1.5 h-3.5 w-3.5" />
              {language === 'en'
                ? 'Interactive Access Matrix'
                : 'Aféfé Ìṣe Ipò'}
            </Badge>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {language === 'en'
                ? 'Role Access Simulator'
                : 'Ayẹwo Ipò Oníṣe'}
            </h2>
            <p className="mt-2 text-secondary-foreground/80">
              {language === 'en'
                ? 'Select a role to preview its intended access. This is an illustrative reference, not a live permission change. Actual access is enforced by the server.'
                : 'Yàn ipò kan láti wo àpẹẹrẹ ẹ̀tọ̀ rẹ̀. Àpẹẹrẹ yìí kò yí ẹ̀tọ̀ gidi padà.'}
            </p>
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-2">
            {userRoles.map((role) => {
              const IconComp =
                iconMap[role.iconName as keyof typeof iconMap] || ShieldCheck;
              const isActive = activeSimulatorRole === role.id;
              return (
                <Button
                  key={role.id}
                  variant={isActive ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setActiveSimulatorRole(role.id)}
                  className={cn(
                    'border-gold/30',
                    isActive
                      ? 'bg-gold text-gold-foreground font-bold shadow-lg hover:bg-gold/90'
                      : 'bg-secondary/60 text-secondary-foreground hover:bg-secondary',
                  )}
                >
                  <IconComp className="mr-1.5 h-4 w-4" />
                  {role.role[language]}
                </Button>
              );
            })}
          </div>

          <div className="mt-8 rounded-2xl border border-gold/30 bg-card p-6 text-card-foreground shadow-2xl md:p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between border-b border-border pb-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold/20 text-gold">
                  {React.createElement(
                    iconMap[activeRoleData.iconName as keyof typeof iconMap] ||
                      ShieldCheck,
                    { className: 'h-7 w-7' },
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-2xl font-bold">
                      {activeRoleData.role[language]}
                    </h3>
                    <Badge variant="outline" className={activeRoleData.badgeColor}>
                      {activeRoleData.id}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {activeRoleData.description[language]}
                  </p>
                </div>
              </div>

              <Button asChild size="sm" className="bg-primary text-primary-foreground">
                <Link href="/admin?tab=members">
                  {language === 'en' ? 'Manage members & roles' : 'Ṣàkóso àwọn ọmọ ẹgbẹ́ àti ipò'}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-xl border border-border bg-muted/30 p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Heritage Archive
                  </span>
                  {['visitor'].includes(activeRoleData.id) ? (
                    <Badge variant="secondary" className="text-amber-600 bg-amber-50 dark:bg-amber-950/40">
                      <Lock className="mr-1 h-3 w-3" /> Public Only
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40">
                      <CheckCircle2 className="mr-1 h-3 w-3" /> Full Access
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {['visitor'].includes(activeRoleData.id)
                    ? 'Restricted to public proverbs and stories. Members and Chief items require login.'
                    : 'Unlocks members-only oral records, royal lineage archives, and sacred festival documentation.'}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-muted/30 p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Publishing Rights
                  </span>
                  {['visitor', 'member'].includes(activeRoleData.id) ? (
                    <Badge variant="secondary" className="text-slate-600">
                      <Lock className="mr-1 h-3 w-3" /> Read Only
                    </Badge>
                  ) : ['content_editor', 'chief', 'vendor'].includes(activeRoleData.id) ? (
                    <Badge variant="secondary" className="text-blue-600 bg-blue-50 dark:bg-blue-950/40">
                      Draft & Submit
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-rose-600 bg-rose-50 dark:bg-rose-950/40">
                      Final Approval
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {['visitor', 'member'].includes(activeRoleData.id)
                    ? 'Cannot post or draft news articles or official palace notices.'
                    : ['content_editor', 'chief', 'vendor'].includes(activeRoleData.id)
                    ? 'Can draft news, quarter notices, or products subject to administrative approval.'
                    : 'Has full authority to publish emergency notices and approve submitted drafts.'}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-muted/30 p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Financial & Treasury
                  </span>
                  {['union_officer', 'super_admin'].includes(activeRoleData.id) ? (
                    <Badge variant="secondary" className="text-purple-600 bg-purple-50 dark:bg-purple-950/40">
                      Full Admin
                    </Badge>
                  ) : ['member'].includes(activeRoleData.id) ? (
                    <Badge variant="secondary" className="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40">
                      Pay & Track
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-slate-600">
                      No Access
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {['union_officer', 'super_admin'].includes(activeRoleData.id)
                    ? 'Can manage dues ledger, project budgets, and publish transparency reports.'
                    : ['member'].includes(activeRoleData.id)
                    ? 'Can pay personal dues, view receipt history, and track project spend.'
                    : 'Treasury operations are restricted to authorized union officers.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
