'use client';
import {SavedPlaces} from '@/components/royal-experience';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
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
  Loader2,
} from '@/components/icons';

export default function DashboardPage() {
  const router = useRouter();
  const { user, session, isLoading, logout, refreshAuth } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login?from=/dashboard');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <div className="container mx-auto flex min-h-[50vh] items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
          <p className="text-sm font-medium text-muted-foreground">Loading member profile...</p>
        </div>
      </div>
    );
  }

  const isApproved = user.membershipStatus === 'APPROVED';
  const isPending = user.membershipStatus === 'PENDING';
  const isOfficerOrAdmin = ['UNION_OFFICER','PALACE_ADMIN','SUPER_ADMIN'].includes(user.role);

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8 space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/90 via-primary to-gold/90 p-8 text-primary-foreground shadow-xl">
        <div className="ife-metric relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-gold-300" />
              <span className="text-xs font-bold uppercase tracking-wider text-gold-200">Member Portal</span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome, {user.name}
            </h1>
            <p className="text-sm opacity-90">
              {user.quarter ? `${user.quarter} Quarter` : 'Ile-Ife Community Registered Member'}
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

      <SavedPlaces/>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{[{href:'/hub/my',label:'My submissions & applications'},{href:'/hub/payments',label:'Payments & refunds'},{href:'/hub/membership',label:'Membership card'},{href:'/hub/notifications',label:'Notifications'}].map(x=><Link key={x.href} href={x.href} className="rounded-xl border p-4 font-semibold text-primary hover:bg-muted">{x.label}</Link>)}</div>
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
    </div>
  );
}
