'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/app-context';
import { Forbidden403 } from '@/components/forbidden-403';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CreditCard, CheckCircle2, ShieldAlert, AlertCircle, Plus, Lock, Clock } from 'lucide-react';

export default function OfflinePaymentsAdminPage() {
  const { currentUser, campaigns, payments, recordOfflinePayment, approveOfflinePayment } = useApp();

  const allowedRoles = ['UnionOfficer', 'SuperAdmin'];
  if (!currentUser || !allowedRoles.includes(currentUser.role)) {
    return <Forbidden403 requiredRole="UnionOfficer or SuperAdmin" />;
  }

  const [userName, setUserName] = useState('');
  const [amount, setAmount] = useState('25000');
  const [currency, setCurrency] = useState('NGN');
  const [campaignId, setCampaignId] = useState(campaigns[0]?.id || 'cmp1');
  const [proof, setProof] = useState('Bank Transfer Ref #TRX-908122');

  const [recordMsg, setRecordMsg] = useState(false);
  const [approvalError, setApprovalError] = useState<{ [id: string]: string }>({});

  const offlinePendingPayments = payments.filter((p) => p.paymentType === 'offline' && p.status === 'pending');
  const offlineApprovedPayments = payments.filter((p) => p.paymentType === 'offline' && p.status === 'successful');

  const handleRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !amount) return;

    const cmp = campaigns.find((c) => c.id === campaignId);

    recordOfflinePayment({
      userId: `user-off-${Date.now()}`,
      userName,
      campaignId,
      campaignTitle: cmp?.title || 'Union Levy',
      amount: Number(amount),
      currency,
      recordedBy: currentUser.name,
      proofOfPayment: proof,
    });

    setUserName('');
    setRecordMsg(true);
    setTimeout(() => setRecordMsg(false), 3000);
  };

  const handleApprove = (paymentId: string) => {
    setApprovalError((prev) => ({ ...prev, [paymentId]: '' }));
    const res = approveOfflinePayment(paymentId, currentUser.name);

    if (!res.success) {
      setApprovalError((prev) => ({ ...prev, [paymentId]: res.error || 'Approval failed' }));
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 lg:px-8 max-w-5xl">
      <div className="mb-8">
        <Badge variant="outline" className="mb-2 border-gold/40 text-primary">
          <ShieldAlert className="mr-1.5 h-3.5 w-3.5" />
          Maker-Checker Offline Ledger (US-16)
        </Badge>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Record & Approve Cash / Bank Transfers
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Record offline cash payments. Dual control rule enforced: the officer who records a payment cannot approve it.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Record Payment Form */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Plus className="h-5 w-5 text-primary" />
              <h2 className="font-display text-lg font-bold">Record Offline Payment</h2>
            </div>

            {recordMsg && (
              <div className="mb-4 p-3 bg-amber-100 text-amber-800 text-xs rounded-md flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Payment recorded! Status: Pending Second Officer Approval.
              </div>
            )}

            <form onSubmit={handleRecord} className="space-y-4">
              <div>
                <Label htmlFor="payer-name">Payer Full Name</Label>
                <Input
                  id="payer-name"
                  placeholder="e.g. Chief Babatunde Omoleye"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="cmp-select">Campaign / Levy</Label>
                <Select value={campaignId} onValueChange={setCampaignId}>
                  <SelectTrigger id="cmp-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {campaigns.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="off-curr">Currency</Label>
                  <Input id="off-curr" value={currency} onChange={(e) => setCurrency(e.target.value)} required />
                </div>
                <div>
                  <Label htmlFor="off-amt">Amount Paid</Label>
                  <Input
                    id="off-amt"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="proof">Proof of Payment Details</Label>
                <Input
                  id="proof"
                  placeholder="e.g. Cash Teller #8901 / FirstBank Transfer"
                  value={proof}
                  onChange={(e) => setProof(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" className="w-full bg-primary font-semibold">
                Submit for Approval (Maker)
              </Button>
            </form>
          </Card>
        </div>

        {/* Approval Queue */}
        <div className="lg:col-span-3 space-y-4">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Lock className="h-5 w-5 text-amber-600" />
            Pending Officer Approvals ({offlinePendingPayments.length})
          </h2>

          {offlinePendingPayments.map((p) => {
            const isMaker = p.recordedBy === currentUser.name;

            return (
              <Card key={p.id} className="p-5 border-amber-200/60 bg-amber-50/10">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-base">{p.userName}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {p.campaignTitle} | {p.currency} {p.amount.toLocaleString()}
                    </p>
                  </div>
                  <Badge variant="outline" className="border-amber-500 text-amber-800">
                    Pending 2nd Officer
                  </Badge>
                </div>

                <div className="text-xs text-muted-foreground mt-3 bg-background/80 p-3 rounded-md border">
                  <div>Proof: <strong>{p.proofOfPayment}</strong></div>
                  <div>Recorded By: <strong>{p.recordedBy}</strong></div>
                </div>

                {approvalError[p.id] && (
                  <div className="mt-3 p-3 bg-destructive/10 border border-destructive/30 text-destructive text-xs rounded-md flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <div>{approvalError[p.id]}</div>
                  </div>
                )}

                <div className="mt-4 pt-3 border-t flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">
                    {isMaker ? '⚠️ You recorded this payment. Another officer must approve.' : 'Ready for approval'}
                  </span>

                  <Button
                    onClick={() => handleApprove(p.id)}
                    size="sm"
                    className="bg-green-700 hover:bg-green-800 text-white font-semibold"
                  >
                    <CheckCircle2 className="mr-1 h-4 w-4" />
                    Approve Payment (Checker)
                  </Button>
                </div>
              </Card>
            );
          })}

          {/* Approved Offline Records */}
          <div className="mt-8 pt-6 border-t">
            <h3 className="font-display font-medium text-sm mb-3">Approved Offline Records ({offlineApprovedPayments.length})</h3>
            <div className="space-y-2">
              {offlineApprovedPayments.map((p) => (
                <div key={p.id} className="p-3 bg-muted/20 border rounded-md text-xs flex justify-between items-center">
                  <div>
                    <strong>{p.userName}</strong> — {p.currency} {p.amount.toLocaleString()} ({p.campaignTitle})
                  </div>
                  <Badge className="bg-green-700">Approved by {p.approvedBy}</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
