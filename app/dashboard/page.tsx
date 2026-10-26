'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
  Receipt,
  Bell,
  Globe,
  Home,
  Check,
  Send,
  Eye,
} from 'lucide-react';
import { PaymentRecord, OutstandingDue, DigitalReceipt, LocationType, MemberProfile } from '@/lib/members/types';

export default function DashboardPage() {
  const router = useRouter();
  const { user, session, isLoading, logout, refreshAuth } = useAuth();

  // Profile and Directory Privacy State (FR-MEM-01, FR-MEM-10)
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [family, setFamily] = useState('');
  const [quarter, setQuarter] = useState('');
  const [location, setLocation] = useState<LocationType>('home');

  // Payments & Dues State (FR-MEM-06)
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [outstandingDues, setOutstandingDues] = useState<OutstandingDue[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<DigitalReceipt | null>(null);

  // Union Officer Approval & Reminders State (FR-MEM-08, FR-MEM-09)
  const [pendingOffline, setPendingOffline] = useState<PaymentRecord[]>([]);
  const [sendingReminderUserId, setSendingReminderUserId] = useState<string | null>(null);

  const isOfficerOrAdmin = user?.role === 'UNION_OFFICER' || user?.role === 'PALACE_ADMIN';

  const fetchMemberData = useCallback(async () => {
    if (!session) return;
    try {
      // Profile
      const profRes = await fetch('/api/members/profile', {
        headers: { Authorization: `Bearer ${session.accessToken}` },
      });
      if (profRes.ok) {
        const data = await profRes.json();
        setProfile(data.profile);
        setFamily(data.profile.family || '');
        setQuarter(data.profile.quarter || '');
        setLocation(data.profile.location || 'home');
      }

      // Payments & Outstanding Dues
      const payRes = await fetch('/api/members/payments', {
        headers: { Authorization: `Bearer ${session.accessToken}` },
      });
      if (payRes.ok) {
        const data = await payRes.json();
        setPayments(data.payments || []);
        setOutstandingDues(data.outstandingDues || []);
      }

      // If officer, fetch pending offline payments
      if (isOfficerOrAdmin) {
        const offRes = await fetch('/api/members/payments/offline-approval', {
          headers: { Authorization: `Bearer ${session.accessToken}` },
        });
        if (offRes.ok) {
          const offData = await offRes.json();
          setPendingOffline(offData.pendingPayments || []);
        }
      }
    } catch {
      // Ignore fallback
    }
  }, [session, isOfficerOrAdmin]);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login?from=/dashboard');
    } else if (user && session) {
      fetchMemberData();
    }
  }, [user, isLoading, session, router, fetchMemberData]);

  const handleSaveProfile = async () => {
    if (!session || !profile) return;
    try {
      const res = await fetch('/api/members/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({
          quarter,
          family,
          location,
          privacy: profile.privacy,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile);
        setEditingProfile(false);
      }
    } catch {
      alert('Failed to update profile');
    }
  };

  const handleTogglePrivacy = async (key: keyof MemberProfile['privacy']) => {
    if (!session || !profile) return;
    const updatedPrivacy = { ...profile.privacy, [key]: !profile.privacy[key] };
    try {
      const res = await fetch('/api/members/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({ privacy: updatedPrivacy }),
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile);
      }
    } catch {
      // Rollback
    }
  };

  const handleApproveOffline = async (paymentId: string, status: 'CONFIRMED' | 'FAILED') => {
    if (!session) return;
    try {
      const res = await fetch('/api/members/payments/offline-approval', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({ paymentId, status }),
      });
      if (res.ok) {
        fetchMemberData();
      }
    } catch {
      alert('Approval processing failed');
    }
  };

  const handleSendReminder = async (targetUserId: string, dueTitle: string, channel: 'email' | 'sms') => {
    if (!session) return;
    setSendingReminderUserId(targetUserId);
    try {
      const res = await fetch('/api/members/reminders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({ userId: targetUserId, dueTitle, channel }),
      });
      if (res.ok) {
        alert(`Dues reminder sent successfully via ${channel.toUpperCase()}!`);
      }
    } catch {
      alert('Failed to send reminder');
    } finally {
      setSendingReminderUserId(null);
    }
  };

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

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 space-y-8">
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
              {profile?.quarter ? `${profile.quarter} Quarter` : 'Ile-Ife Platform Registered Member'} • {profile?.location === 'abroad' ? 'Diaspora Member' : 'Home Member'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button asChild variant="secondary" className="shadow-sm">
              <Link href="/dues">Pay Levies & Dues</Link>
            </Button>
            {isOfficerOrAdmin && (
              <Button asChild variant="outline" className="bg-white/10 text-white hover:bg-white/20 border-white/30">
                <Link href="/admin/memberships">Admin Control Panel</Link>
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

      {/* Main Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Account & Profile Summary (FR-MEM-01, FR-MEM-10) */}
        <Card className="md:col-span-2 border-gold/20 shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-xl font-bold">
                <User className="h-5 w-5 text-primary" />
                Member Profile & Directory Privacy (FR-MEM-01, FR-MEM-10)
              </CardTitle>
              <CardDescription>
                Personal details, quarter, location (home/abroad), and directory visibility options.
              </CardDescription>
            </div>
            <Button size="sm" variant="outline" onClick={() => setEditingProfile(!editingProfile)}>
              {editingProfile ? 'Cancel' : 'Edit Profile'}
            </Button>
          </CardHeader>
          <CardContent className="space-y-6">
            {editingProfile ? (
              <div className="space-y-4 rounded-lg border p-4 bg-muted/20">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Quarter / Akoda</Label>
                    <Input value={quarter} onChange={(e) => setQuarter(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Household / Family Name</Label>
                    <Input value={family} onChange={(e) => setFamily(e.target.value)} />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Location Type (FR-MEM-01)</Label>
                  <Select value={location} onValueChange={(v: string) => setLocation(v as LocationType)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="home">Home Member (Ile-Ife / Nigeria)</SelectItem>
                      <SelectItem value="abroad">Abroad / Diaspora Member</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button size="sm" onClick={handleSaveProfile} className="w-full bg-primary font-bold">
                  Save Profile Changes
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border p-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase">Full Name</p>
                  <p className="text-base font-medium mt-1">{user.name}</p>
                </div>

                <div className="rounded-lg border p-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase">Quarter & Household</p>
                  <p className="text-base font-medium mt-1">
                    {profile?.quarter || 'Not specified'} • {profile?.family || 'Indigene'}
                  </p>
                </div>

                <div className="rounded-lg border p-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5" /> Email
                  </p>
                  <p className="text-sm font-medium mt-1 truncate">{user.email || 'Not provided'}</p>
                </div>

                <div className="rounded-lg border p-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1">
                    {profile?.location === 'abroad' ? <Globe className="h-3.5 w-3.5 text-sky-600" /> : <Home className="h-3.5 w-3.5 text-emerald-600" />} Location
                  </p>
                  <p className="text-sm font-medium mt-1">
                    {profile?.location === 'abroad' ? 'Diaspora (Abroad)' : 'Home (Ile-Ife)'}
                  </p>
                </div>
              </div>
            )}

            {/* FR-MEM-10 Directory Privacy Settings Toggles */}
            {profile && (
              <div className="rounded-lg border p-4 space-y-3 bg-card">
                <h4 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1">
                  <Globe className="h-4 w-4" /> Member Directory Privacy Controls (FR-MEM-10)
                </h4>
                <div className="grid gap-3 sm:grid-cols-2 text-xs">
                  <div className="flex items-center justify-between border-b pb-2">
                    <span>Show in Public Directory</span>
                    <Switch
                      checked={profile.privacy.isPublicInDirectory}
                      onCheckedChange={() => handleTogglePrivacy('isPublicInDirectory')}
                    />
                  </div>
                  <div className="flex items-center justify-between border-b pb-2">
                    <span>Show Email Address</span>
                    <Switch
                      checked={profile.privacy.showEmail}
                      onCheckedChange={() => handleTogglePrivacy('showEmail')}
                    />
                  </div>
                  <div className="flex items-center justify-between border-b pb-2">
                    <span>Show Phone Number</span>
                    <Switch
                      checked={profile.privacy.showPhone}
                      onCheckedChange={() => handleTogglePrivacy('showPhone')}
                    />
                  </div>
                  <div className="flex items-center justify-between border-b pb-2">
                    <span>Show Quarter & Family</span>
                    <Switch
                      checked={profile.privacy.showQuarter}
                      onCheckedChange={() => handleTogglePrivacy('showQuarter')}
                    />
                  </div>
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
                Membership Status
              </CardTitle>
              <CardDescription>
                Union Officer / Palace Admin verified status.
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
                  </div>
                )}
              </div>
            </CardContent>
          </div>

          <CardFooter className="pt-0">
            <Button asChild variant="outline" className="w-full text-xs">
              <Link href="/members">View Member Directory</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>

      {/* Payment History & Outstanding Dues Section (FR-MEM-06) */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Outstanding Unpaid Dues */}
        <Card className="border-amber-500/30 shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-bold text-amber-800 dark:text-amber-400">
              <CreditCard className="h-5 w-5 text-amber-600" />
              Outstanding Unpaid Dues (FR-MEM-06)
            </CardTitle>
            <CardDescription>
              Annual union levies or quarter assessment dues assigned to your account.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {outstandingDues.length === 0 ? (
              <div className="rounded-lg border p-4 text-center text-xs text-emerald-700 bg-emerald-50">
                <CheckCircle2 className="mx-auto h-6 w-6 mb-1 text-emerald-600" />
                All assigned dues are fully paid! You have no outstanding balances.
              </div>
            ) : (
              outstandingDues.map((due) => (
                <div key={due.id} className="rounded-lg border p-4 bg-card flex items-center justify-between gap-3">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold">{due.title}</h4>
                    <p className="text-[11px] text-muted-foreground">Due Date: {due.dueDate}</p>
                    <Badge variant="outline" className="text-[10px] border-amber-500 text-amber-700">
                      UNPAID
                    </Badge>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-sm font-bold text-primary">
                      {due.currency} {due.amount.toLocaleString()}
                    </p>
                    <Button size="sm" className="h-7 text-xs bg-gold text-primary font-bold" asChild>
                      <Link href="/dues">Pay Now</Link>
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Payment History & Receipts */}
        <Card className="border-gold/20 shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-bold">
              <Receipt className="h-5 w-5 text-primary" />
              Payment History & Receipts (FR-MEM-05, FR-MEM-06)
            </CardTitle>
            <CardDescription>
              Confirmed payments and downloadable digital receipts.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {payments.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">No payment history recorded yet.</p>
            ) : (
              payments.map((p) => (
                <div key={p.id} className="rounded-lg border p-3 bg-card flex items-center justify-between text-xs">
                  <div className="space-y-1">
                    <p className="font-bold truncate max-w-[200px]">{p.title}</p>
                    <p className="text-[10px] text-muted-foreground">{new Date(p.createdAt).toLocaleDateString()}</p>
                    <Badge
                      variant="outline"
                      className={
                        p.status === 'CONFIRMED'
                          ? 'border-emerald-500 text-emerald-700 bg-emerald-50'
                          : 'border-amber-500 text-amber-700 bg-amber-50'
                      }
                    >
                      {p.status}
                    </Badge>
                  </div>

                  <div className="text-right space-y-1">
                    <p className="font-bold text-primary font-mono">
                      {p.currency} {p.amount.toLocaleString()}
                    </p>
                    {p.receipt && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelectedReceipt(p.receipt || null)}
                        className="h-6 text-[10px] text-primary"
                      >
                        <Eye className="mr-1 h-3 w-3" /> View Receipt
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Union Officer Admin Controls: Pending Offline Payments & Reminders (FR-MEM-08, FR-MEM-09) */}
      {isOfficerOrAdmin && (
        <Card className="border-primary/30 bg-primary/5 shadow-md space-y-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl font-bold text-primary">
              <ShieldAlert className="h-5 w-5" />
              Union Officer Management Panel (FR-MEM-08, FR-MEM-09)
            </CardTitle>
            <CardDescription>
              Approve bank transfer / offline payments and dispatch unpaid dues reminders via email or SMS.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* FR-MEM-08 Offline Approvals */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Pending Offline / Bank Transfer Approvals (FR-MEM-08)
              </h4>
              {pendingOffline.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">No pending offline payment submissions awaiting approval.</p>
              ) : (
                <div className="space-y-3">
                  {pendingOffline.map((off) => (
                    <div key={off.id} className="rounded-lg border p-4 bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="space-y-1">
                        <p className="font-bold text-foreground">{off.userName} ({off.userEmail})</p>
                        <p className="text-muted-foreground">{off.title}</p>
                        <p className="font-mono font-bold text-primary">{off.currency} {off.amount.toLocaleString()}</p>
                        <p className="text-[11px] bg-muted p-1.5 rounded italic">Proof Note: {off.proofNote || 'N/A'}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleApproveOffline(off.id, 'CONFIRMED')}
                          className="bg-emerald-600 text-white hover:bg-emerald-700 h-8 text-xs font-bold"
                        >
                          Approve & Issue Receipt
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleApproveOffline(off.id, 'FAILED')}
                          className="h-8 text-xs font-bold"
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* FR-MEM-09 Dues Reminder Dispatcher */}
            <div className="space-y-3 border-t pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <Bell className="h-4 w-4 text-amber-600" /> Send Dues Reminders by Email / SMS (FR-MEM-09)
              </h4>
              <p className="text-xs text-muted-foreground">
                Select an unpaid member from the system to send an automated reminder notification.
              </p>
              <div className="flex items-center gap-3">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!!sendingReminderUserId}
                  onClick={() => handleSendReminder('usr_member_01', '2026 Annual Union Levy', 'email')}
                  className="text-xs"
                >
                  <Send className="mr-1.5 h-3.5 w-3.5 text-primary" /> Send Email Reminder to Demo Member
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!!sendingReminderUserId}
                  onClick={() => handleSendReminder('usr_member_01', '2026 Annual Union Levy', 'sms')}
                  className="text-xs"
                >
                  <Phone className="mr-1.5 h-3.5 w-3.5 text-emerald-600" /> Send SMS Reminder to Demo Member
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Digital Receipt Modal Viewer */}
      <Dialog open={!!selectedReceipt} onOpenChange={() => setSelectedReceipt(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-bold">
              <Receipt className="h-5 w-5 text-primary" />
              Digital Payment Receipt
            </DialogTitle>
            <DialogDescription className="text-xs">
              Official digital receipt issued by Ile-Ife Development Union (FR-MEM-05).
            </DialogDescription>
          </DialogHeader>

          {selectedReceipt && (
            <div className="space-y-4 py-2 text-xs font-mono">
              <div className="rounded-lg border p-4 space-y-2 bg-muted/20">
                <div className="flex justify-between border-b pb-1">
                  <span className="text-muted-foreground">Receipt #:</span>
                  <span className="font-bold">{selectedReceipt.receiptNumber}</span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span className="text-muted-foreground">Member:</span>
                  <span>{selectedReceipt.userName}</span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span className="text-muted-foreground">Title:</span>
                  <span className="truncate max-w-[200px]">{selectedReceipt.title}</span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span className="text-muted-foreground">Amount:</span>
                  <span className="font-bold text-emerald-700">
                    {selectedReceipt.currency} {selectedReceipt.amount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span className="text-muted-foreground">Provider:</span>
                  <span className="uppercase">{selectedReceipt.provider}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Issued At:</span>
                  <span>{new Date(selectedReceipt.issuedAt).toLocaleDateString()}</span>
                </div>
              </div>
              <Button onClick={() => setSelectedReceipt(null)} className="w-full">
                Close Receipt
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
