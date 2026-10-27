'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
import { useCampaigns } from '@/components/campaigns-provider';
import { useLanguage } from '@/components/language-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  User,
  ShieldCheck,
  ShieldAlert,
  Clock,
  CheckCircle2,
  XCircle,
  Building2,
  Mail,
  Phone,
  LogOut,
  Sparkles,
  CreditCard,
  AlertTriangle,
  History,
  Check,
} from 'lucide-react';

function formatCurrency(amount: number, currency: string = 'NGN') {
  const symbols: Record<string, string> = { NGN: '₦', USD: '$', GBP: '£', EUR: '€' };
  const symbol = symbols[currency] || currency;
  return `${symbol}${amount.toLocaleString()}`;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, session, isLoading, logout, refreshAuth } = useAuth();
  const { userPayments, unpaidLevies, payLevy } = useCampaigns();
  const { language } = useLanguage();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login?from=/dashboard');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <div className="container mx-auto flex min-h-[50vh] items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm font-medium text-muted-foreground">Loading member profile...</p>
        </div>
      </div>
    );
  }

  const isApproved = user.membershipStatus === 'APPROVED';
  const isPending = user.membershipStatus === 'PENDING';
  const isOfficerOrAdmin =
    user.role === 'UNION_OFFICER' ||
    user.role === 'PALACE_ADMIN' ||
    user.role === 'SUPER_ADMIN' ||
    user.role === 'CONTENT_EDITOR';

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8 space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/90 via-primary to-gold/90 p-8 text-primary-foreground shadow-xl">
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-gold-300" />
              <span className="text-xs font-bold uppercase tracking-wider text-gold-200">Member Portal</span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome, {user.name}
            </h1>
            <p className="text-sm opacity-90">
              {user.quarter ? `${user.quarter} Quarter` : 'Igbe Laara Ikorodu Registered Member'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isOfficerOrAdmin && (
              <Button asChild variant="secondary" className="shadow-sm">
                <Link href="/admin">Admin Control Panel</Link>
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => logout()}
              className="bg-white/10 text-white hover:bg-white/20 border-white/30"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Log Out
            </Button>
          </div>
        </div>
      </div>

      {/* US-14: Unpaid Levies Alert Banner & Direct Action */}
      {unpaidLevies.length > 0 && (
        <Card className="border-amber-500/40 bg-amber-500/5 shadow-md p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-amber-500/20 pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              <h2 className="font-display text-lg font-bold text-foreground">
                Outstanding Levies & Unpaid Dues ({unpaidLevies.length})
              </h2>
            </div>
            <Badge variant="outline" className="border-amber-500 text-amber-700 bg-amber-50 dark:bg-amber-950/40 text-xs">
              Action Required
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {unpaidLevies.map((levy) => (
              <div
                key={levy.id}
                className="rounded-xl border border-amber-500/30 bg-card p-4 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                    <span className="font-mono text-[10px] uppercase font-bold text-amber-700 dark:text-amber-400">
                      {levy.category.replace('_', ' ')}
                    </span>
                    <span className="font-semibold text-rose-600 dark:text-rose-400">
                      Due Date: {levy.dueDate}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-foreground">
                    {levy.title[language] || levy.title.en}
                  </h3>
                  <div className="mt-2 text-xl font-bold font-display text-primary">
                    {formatCurrency(levy.amount, levy.currency)}
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t border-border/40">
                  <Button
                    size="sm"
                    className="w-full bg-gradient-to-r from-primary to-gold text-primary-foreground text-xs"
                    onClick={() => payLevy(levy.id, 'PAYSTACK')}
                  >
                    <CreditCard className="mr-1.5 h-3.5 w-3.5" />
                    Pay Levy Now ({formatCurrency(levy.amount, levy.currency)})
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Main Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Account Summary */}
        <Card className="md:col-span-2 border-gold/20 shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl font-bold">
              <User className="h-5 w-5 text-primary" />
              Account & Security Profile
            </CardTitle>
            <CardDescription>
              Your verified personal details and authentication security status.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border p-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase">Full Name</p>
                <p className="text-base font-medium mt-1">{user.name}</p>
              </div>

              <div className="rounded-lg border p-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase">Quarter / Clan</p>
                <p className="text-base font-medium mt-1">{user.quarter || 'Not Specified'}</p>
              </div>

              <div className="rounded-lg border p-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" /> Email
                </p>
                <p className="text-sm font-medium mt-1 truncate">{user.email || 'Not provided'}</p>
              </div>

              <div className="rounded-lg border p-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" /> Phone
                </p>
                <p className="text-sm font-medium mt-1">{user.phone || 'Not provided'}</p>
              </div>
            </div>

            {/* Email OTP Security Banner */}
            <div className="rounded-lg border p-4 bg-muted/30">
              <div className="flex items-start gap-3">
                {user.isActive ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5 shrink-0" />
                ) : (
                  <XCircle className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
                )}
                <div>
                  <h4 className="text-sm font-semibold flex items-center gap-2">
                    Email OTP Security Verification (FR-AUTH-02)
                    {user.isActive ? (
                      <Badge variant="outline" className="border-emerald-500/50 text-emerald-700 bg-emerald-50 text-[10px]">
                        Active & Verified
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="border-amber-500/50 text-amber-700 bg-amber-50 text-[10px]">
                        Pending Activation
                      </Badge>
                    )}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    {user.isActive
                      ? 'Your account has undergone mandatory email/OTP verification and is active.'
                      : 'Your account requires email OTP verification before accessing all platform features.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Session Token Status */}
            {session && (
              <div className="rounded-lg border p-4 bg-primary/5 border-primary/20">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary">
                      Short-Lived Token Session (FR-AUTH-06)
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Access Token expires at: {new Date(session.accessTokenExpiresAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <Button size="sm" variant="outline" onClick={refreshAuth} className="text-xs">
                    Refresh Session
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Membership Application Status */}
        <Card className="border-gold/20 shadow-md flex flex-col justify-between">
          <div>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-bold">
                <Building2 className="h-5 w-5 text-primary" />
                Membership Status (FR-AUTH-05)
              </CardTitle>
              <CardDescription>
                Membership applications require approval by a Union Officer or Palace Admin.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center p-4 rounded-xl border bg-card shadow-inner">
                {isApproved && (
                  <div className="space-y-2">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                      <ShieldCheck className="h-6 w-6" />
                    </div>
                    <Badge className="bg-emerald-600 hover:bg-emerald-700">APPROVED MEMBER</Badge>
                    <p className="text-xs text-muted-foreground pt-1">
                      Your application was approved by a Union Officer / Palace Admin.
                    </p>
                    {user.membershipApprovedAt && (
                      <p className="text-[11px] font-mono text-muted-foreground">
                        Approved on {new Date(user.membershipApprovedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                )}

                {isPending && (
                  <div className="space-y-2">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                      <Clock className="h-6 w-6 animate-pulse" />
                    </div>
                    <Badge variant="outline" className="border-amber-500 text-amber-700 bg-amber-50">
                      PENDING APPROVAL
                    </Badge>
                    <p className="text-xs text-muted-foreground pt-1">
                      Your application is under review by the Union Officers and Palace Admins.
                    </p>
                  </div>
                )}

                {user.membershipStatus === 'REJECTED' && (
                  <div className="space-y-2">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-700">
                      <ShieldAlert className="h-6 w-6" />
                    </div>
                    <Badge variant="destructive">REJECTED</Badge>
                    <p className="text-xs text-muted-foreground pt-1">
                      Your application requires updated information. Contact the palace office.
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-2 text-xs text-muted-foreground">
                <p>
                  <strong>Role Assigned:</strong>{' '}
                  <span className="font-semibold text-foreground">{user.role}</span>
                </p>
                <p>
                  <strong>Joined:</strong> {new Date(user.createdAt).toLocaleDateString()}
                </p>
              </div>
            </CardContent>
          </div>

          <CardFooter className="pt-0">
            <Button asChild variant="outline" className="w-full text-xs">
              <Link href="/community">Explore Community & Development</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>

      {/* US-14: Member Payment History Section */}
      <Card className="border-gold/20 shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl font-bold">
            <History className="h-5 w-5 text-primary" />
            My Payment History & Ledger (US-14)
          </CardTitle>
          <CardDescription>
            Complete immutable history of online payments, recorded offline levies, dates, and campaign statuses.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {userPayments.length === 0 ? (
              <div className="p-8 text-center text-sm text-muted-foreground italic">
                No payment history recorded for this account.
              </div>
            ) : (
              userPayments.map((pay) => (
                <div
                  key={pay.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-border/60 p-4 hover:border-gold/30 transition-colors bg-card"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {pay.status === 'SUCCESSFUL' && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                      {pay.status === 'PENDING' && <Clock className="h-4 w-4 text-amber-500" />}
                      {pay.status === 'FAILED' && <XCircle className="h-4 w-4 text-rose-500" />}
                      <span className="font-display text-base font-bold">{pay.campaignTitle}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span>Receipt Ref: <strong>{pay.receiptRef}</strong></span>
                      <span>•</span>
                      <span>Method: <strong>{pay.method}</strong></span>
                      <span>•</span>
                      <span>Date: {pay.date}</span>
                    </div>
                    {pay.recordedBy && (
                      <p className="text-[11px] text-amber-600 dark:text-amber-400">
                        Recorded offline by officer: {pay.recordedBy} {pay.approvedBy ? `| Approved by: ${pay.approvedBy}` : '| Awaiting 2nd Officer Approval'}
                      </p>
                    )}
                  </div>

                  <div className="text-left sm:text-right">
                    <div className="font-display text-lg font-bold text-primary">
                      {formatCurrency(pay.amount, pay.currency)}
                    </div>
                    {pay.status === 'SUCCESSFUL' && (
                      <Badge className="bg-emerald-600 text-white text-[10px]">
                        SUCCESSFUL
                      </Badge>
                    )}
                    {pay.status === 'PENDING' && (
                      <Badge variant="outline" className="border-amber-500 text-amber-700 bg-amber-50 text-[10px]">
                        PENDING VERIFICATION
                      </Badge>
                    )}
                    {pay.status === 'FAILED' && (
                      <Badge variant="destructive" className="text-[10px]">
                        FAILED / CANCELLED
                      </Badge>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
