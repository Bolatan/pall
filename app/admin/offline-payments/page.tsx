'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/app-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle2, ShieldAlert, Plus, Lock, ArrowLeft, Receipt } from 'lucide-react';

export default function OfflinePaymentsPage() {
  const { currentUser, campaigns, offlinePayments, recordOfflinePayment, approveOfflinePayment } = useApp();

  const [payerName, setPayerName] = useState('');
  const [amount, setAmount] = useState('100000');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [proofUrl, setProofUrl] = useState('https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=650&w=940');
  const [campaignId, setCampaignId] = useState(campaigns[0]?.id || 'c1');

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!currentUser) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  // RBAC Check (Union Officer & Super Admin)
  const isAuthorized = currentUser.role === 'union_officer' || currentUser.role === 'super_admin';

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
              Offline payment ledger processing is restricted to Union Officers and Super Administrators.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>Current role: <Badge variant="outline" className="font-mono">{currentUser.role}</Badge></p>
            <Button asChild className="w-full">
              <Link href="/roles">Switch Role</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleRecord = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!payerName.trim() || !amount) {
      setError('Payer name and amount are required.');
      return;
    }

    const amt = parseFloat(amount) || 0;
    const res = recordOfflinePayment(payerName.trim(), amt, date, proofUrl, campaignId);

    if (res.success) {
      setSuccessMsg('Offline payment recorded! Status is Pending Approval by a second officer under the Maker-Checker rule.');
      setPayerName('');
    }
  };

  const handleApprove = (offId: string) => {
    setError('');
    setSuccessMsg('');

    const res = approveOfflinePayment(offId);
    if (!res.success) {
      setError(res.message || 'Approval failed.');
      return;
    }

    setSuccessMsg('Payment successfully approved and credited to campaign ledger!');
  };

  return (
    <div className="container mx-auto px-4 py-10 lg:px-8 max-w-5xl space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-1">
            <Link href="/development"><ArrowLeft className="mr-1 h-4 w-4" /> Development Union</Link>
          </Button>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Offline Payments Ledger (Maker-Checker Control)
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Record cash or bank transfers. Dual control rule enforces that the officer recording a payment cannot approve it.
          </p>
        </div>
        <Badge className="bg-primary text-primary-foreground px-3 py-1 text-xs self-start md:self-auto">
          Current Officer: {currentUser.name}
        </Badge>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600">
          <ShieldAlert className="h-5 w-5 shrink-0 text-red-500 mt-0.5" />
          <div>
            <p className="font-bold">Rule Constraint / Error</p>
            <p>{error}</p>
          </div>
        </div>
      )}

      {successMsg && (
        <div className="flex items-start gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
          <p>{successMsg}</p>
        </div>
      )}

      {/* Record Form */}
      <Card className="border-gold/30">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Plus className="h-5 w-5 text-primary" /> Record Cash / Bank Transfer Entry
          </CardTitle>
          <CardDescription>
            Recorded entries require approval by a second officer before appearing in the campaign ledger.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRecord} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="payer">Payer Name</Label>
                <Input
                  id="payer"
                  placeholder="e.g. Chief Kofoworola Salami"
                  value={payerName}
                  onChange={(e) => setPayerName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="amt">Amount (NGN)</Label>
                <Input
                  id="amt"
                  type="number"
                  placeholder="100000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dt">Payment Date</Label>
                <Input
                  id="dt"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="camp">Campaign</Label>
                <Select value={campaignId} onValueChange={setCampaignId}>
                  <SelectTrigger id="camp"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {campaigns.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button type="submit" className="bg-gradient-to-r from-primary to-gold font-semibold">
              Record Payment Entry
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Pending Offline Approvals */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Receipt className="h-5 w-5 text-primary" /> Pending & Historical Offline Receipts ({offlinePayments.length})
        </h2>

        {offlinePayments.length === 0 ? (
          <Card className="p-8 text-center border-dashed">
            <p className="text-muted-foreground text-sm">No offline payments recorded yet.</p>
          </Card>
        ) : (
          <div className="grid gap-4">
            {offlinePayments.map((rec) => {
              const isMaker = rec.recordedByUserId === currentUser.id;
              return (
                <Card key={rec.id} className="p-5 border-border">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-lg">{rec.payerName}</span>
                        <Badge
                          variant="outline"
                          className={
                            rec.status === 'approved'
                              ? 'bg-emerald-500/10 text-emerald-700 border-emerald-300'
                              : 'bg-amber-500/10 text-amber-700 border-amber-300'
                          }
                        >
                          {rec.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-sm font-mono font-bold text-primary">NGN {rec.amount.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">
                        Recorded by: <strong>{rec.recordedByUserName}</strong> on {rec.date}
                        {rec.approvedByUserName && ` • Approved by: ${rec.approvedByUserName}`}
                      </p>
                    </div>

                    {rec.status === 'pending_approval' && (
                      <div className="flex flex-col items-end gap-1">
                        <Button
                          onClick={() => handleApprove(rec.id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                        >
                          Approve Payment
                        </Button>
                        {isMaker && (
                          <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                            Note: You recorded this entry (Maker). A second officer must approve it.
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
