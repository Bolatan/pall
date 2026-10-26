'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  HandHeart,
  CreditCard,
  Building,
  PlusCircle,
  Users,
  CheckCircle2,
  Clock,
  Send,
  FileText,
  DollarSign,
  Globe,
  Sparkles,
  Receipt,
  Eye,
} from 'lucide-react';
import { Campaign, DonorRecord, SupportedCurrency, PaymentProvider, DigitalReceipt, PaymentRecord } from '@/lib/members/types';

export default function DuesAndDonationsPage() {
  const { user, session } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [donors, setDonors] = useState<DonorRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Payment Modal State
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [payAmount, setPayAmount] = useState('');
  const [payCurrency, setPayCurrency] = useState<SupportedCurrency>('NGN');
  const [payProvider, setPayProvider] = useState<PaymentProvider>('paystack');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [proofNote, setProofNote] = useState('');
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<DigitalReceipt | null>(null);

  // Create Campaign Modal State (Union Officer)
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [newCurrency, setNewCurrency] = useState<SupportedCurrency>('NGN');
  const [newDeadline, setNewDeadline] = useState('2026-12-31');
  const [newIsLevy, setNewIsLevy] = useState(true);
  const [creating, setCreating] = useState(false);

  const isOfficerOrAdmin = user?.role === 'UNION_OFFICER' || user?.role === 'PALACE_ADMIN';

  const fetchCampaigns = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/members/campaigns');
      if (res.ok) {
        const data = await res.json();
        setCampaigns(data.campaigns || []);
      }
    } catch {
      // Fallback handled by service
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCampaignDonors = useCallback(async (campaignId: string) => {
    try {
      const res = await fetch(`/api/members/campaigns?id=${campaignId}`);
      if (res.ok) {
        const data = await res.json();
        setDonors(data.donors || []);
      }
    } catch {
      // Fallback
    }
  }, []);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  const openPaymentForCampaign = (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    setPayCurrency(campaign.currency);
    setPayAmount(campaign.isLevy ? '25000' : '10000');
    setPaymentDialogOpen(true);
    fetchCampaignDonors(campaign.id);
  };

  const handleInitiatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaign || !user || !session) return;

    setSubmittingPayment(true);
    try {
      const res = await fetch('/api/members/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({
          campaignId: selectedCampaign.id,
          title: selectedCampaign.title,
          amount: parseFloat(payAmount),
          currency: payCurrency,
          provider: payProvider,
          isAnonymous,
          proofNote,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Payment failed');
      }

      const data = await res.json();
      const payment: PaymentRecord = data.payment;

      // FR-MEM-04: Confirm server-side via simulated provider webhook for online payments
      if (payProvider === 'paystack' || payProvider === 'flutterwave') {
        const webhookRes = await fetch('/api/members/payments/webhook', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transactionRef: payment.transactionRef,
            provider: payProvider,
          }),
        });
        if (webhookRes.ok) {
          const webhookData = await webhookRes.json();
          setActiveReceipt(webhookData.payment.receipt);
        }
      } else {
        // Offline payment submitted for approval (FR-MEM-08)
        alert('Bank transfer / offline payment details recorded! It is now pending Union Officer review and approval.');
        setPaymentDialogOpen(false);
      }

      fetchCampaigns();
      fetchCampaignDonors(selectedCampaign.id);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Payment initiation failed';
      alert(msg);
    } finally {
      setSubmittingPayment(false);
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;

    setCreating(true);
    try {
      const res = await fetch('/api/members/campaigns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({
          title: newTitle,
          description: newDesc,
          targetAmount: parseFloat(newTarget),
          currency: newCurrency,
          deadline: newDeadline,
          isLevy: newIsLevy,
          allowAnonymous: true,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create campaign');
      }

      setCreateDialogOpen(false);
      setNewTitle('');
      setNewDesc('');
      setNewTarget('');
      fetchCampaigns();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Creation failed';
      alert(msg);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 space-y-8">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary via-primary/95 to-gold/90 p-8 text-primary-foreground shadow-xl">
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <HandHeart className="h-6 w-6 text-gold-300" />
              <span className="text-xs font-bold uppercase tracking-wider text-gold-200">
                FR-MEM-02 & FR-MEM-03 Union Development Portal
              </span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Campaigns, Levies & Diaspora Donations
            </h1>
            <p className="max-w-2xl text-sm opacity-90">
              Support Ile-Ife development projects, pay mandatory annual union levies, and contribute via Paystack or Flutterwave in NGN, USD, GBP, or EUR.
            </p>
          </div>

          {isOfficerOrAdmin && (
            <Button
              onClick={() => setCreateDialogOpen(true)}
              className="bg-gold text-primary hover:bg-gold/90 font-bold shadow-md shrink-0"
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Create Campaign / Levy
            </Button>
          )}
        </div>
      </div>

      {/* Campaigns Grid */}
      {loading ? (
        <div className="flex justify-center p-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : campaigns.length === 0 ? (
        <Card className="text-center p-8">
          <CardContent className="space-y-3">
            <HandHeart className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-bold">No Active Campaigns</h3>
            <p className="text-sm text-muted-foreground">Check back soon for upcoming development union levies.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {campaigns.map((c) => {
            const pct = Math.min(100, Math.round((c.currentAmount / c.targetAmount) * 100));
            return (
              <Card key={c.id} className="border-gold/20 shadow-md flex flex-col justify-between">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant={c.isLevy ? 'default' : 'secondary'} className="text-[10px]">
                      {c.isLevy ? 'MANDATORY LEVY' : 'VOLUNTARY CAMPAIGN'}
                    </Badge>
                    <Badge variant="outline" className="font-mono text-xs">
                      {c.currency}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl font-bold pt-2">{c.title}</CardTitle>
                  <CardDescription className="text-xs line-clamp-3">{c.description}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* FR-MEM-07: Progress Bar & Target Display */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-muted-foreground">Progress ({pct}%)</span>
                      <span>
                        {c.currency} {c.currentAmount.toLocaleString()} / {c.currency} {c.targetAmount.toLocaleString()}
                      </span>
                    </div>
                    <Progress value={pct} className="h-2.5 bg-muted" />
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> Deadline: {c.deadline}
                    </span>
                    <span className="flex items-center gap-1">
                      <Globe className="h-3.5 w-3.5" /> NGN, USD, GBP, EUR Supported
                    </span>
                  </div>
                </CardContent>

                <CardFooter className="border-t pt-4 bg-muted/10 flex gap-2">
                  <Button
                    onClick={() => openPaymentForCampaign(c)}
                    className="w-full bg-gradient-to-r from-primary to-gold font-bold shadow"
                  >
                    <CreditCard className="mr-2 h-4 w-4" />
                    {c.isLevy ? 'Pay Levy Online / Bank' : 'Donate to Campaign'}
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal: Pay Dues / Donate (FR-MEM-03, FR-MEM-04, FR-MEM-07, FR-MEM-08) */}
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-bold">
              <CreditCard className="h-5 w-5 text-primary" />
              {selectedCampaign?.isLevy ? 'Pay Annual Levy' : 'Donate to Development Campaign'}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {selectedCampaign?.title} • Server-side confirmed payments (FR-MEM-04) with digital email receipt (FR-MEM-05).
            </DialogDescription>
          </DialogHeader>

          {activeReceipt ? (
            /* Digital Receipt Display (FR-MEM-05) */
            <div className="space-y-6 py-4">
              <div className="rounded-xl border-2 border-emerald-500/40 bg-emerald-50/50 p-6 text-center space-y-3">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                <Badge className="bg-emerald-600">CONFIRMED SERVER-SIDE</Badge>
                <h3 className="text-xl font-bold text-foreground">Digital Payment Receipt Issued</h3>
                <p className="text-xs text-muted-foreground">
                  A digital receipt has been transmitted to <strong>{activeReceipt.userEmail}</strong>.
                </p>
              </div>

              <div className="rounded-lg border p-4 space-y-2 bg-card text-xs font-mono">
                <div className="flex justify-between border-b pb-1">
                  <span className="text-muted-foreground">Receipt Number:</span>
                  <span className="font-bold">{activeReceipt.receiptNumber}</span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span className="text-muted-foreground">Member:</span>
                  <span>{activeReceipt.userName}</span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span className="text-muted-foreground">Item / Campaign:</span>
                  <span className="truncate max-w-[250px]">{activeReceipt.title}</span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span className="text-muted-foreground">Amount Paid:</span>
                  <span className="font-bold text-emerald-700">
                    {activeReceipt.currency} {activeReceipt.amount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span className="text-muted-foreground">Provider:</span>
                  <span className="uppercase">{activeReceipt.provider}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Transaction Reference:</span>
                  <span>{activeReceipt.transactionRef}</span>
                </div>
              </div>

              <DialogFooter>
                <Button
                  onClick={() => {
                    setActiveReceipt(null);
                    setPaymentDialogOpen(false);
                  }}
                  className="w-full"
                >
                  Done & Close Receipt
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <form onSubmit={handleInitiatePayment} className="space-y-6 py-2">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Payment Amount</Label>
                  <Input
                    type="number"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    required
                    min="1"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Currency (FR-MEM-03)</Label>
                  <Select value={payCurrency} onValueChange={(v: string) => setPayCurrency(v as SupportedCurrency)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NGN">NGN (Nigerian Naira)</SelectItem>
                      <SelectItem value="USD">USD (US Dollar)</SelectItem>
                      <SelectItem value="GBP">GBP (British Pound)</SelectItem>
                      <SelectItem value="EUR">EUR (Euro)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold">Payment Gateway or Method</Label>
                <div className="grid gap-3 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setPayProvider('paystack')}
                    className={`p-3 rounded-lg border text-left flex flex-col justify-between transition-all ${
                      payProvider === 'paystack'
                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                        : 'hover:border-border'
                    }`}
                  >
                    <span className="text-xs font-bold">Paystack</span>
                    <span className="text-[10px] text-muted-foreground">Card, Transfer, USSD</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPayProvider('flutterwave')}
                    className={`p-3 rounded-lg border text-left flex flex-col justify-between transition-all ${
                      payProvider === 'flutterwave'
                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                        : 'hover:border-border'
                    }`}
                  >
                    <span className="text-xs font-bold">Flutterwave</span>
                    <span className="text-[10px] text-muted-foreground">International Cards</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPayProvider('bank_transfer')}
                    className={`p-3 rounded-lg border text-left flex flex-col justify-between transition-all ${
                      payProvider === 'bank_transfer'
                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                        : 'hover:border-border'
                    }`}
                  >
                    <span className="text-xs font-bold">Bank / Offline</span>
                    <span className="text-[10px] text-muted-foreground">Requires Approval</span>
                  </button>
                </div>
              </div>

              {/* FR-MEM-08 Offline Proof Note */}
              {payProvider === 'bank_transfer' && (
                <div className="space-y-2 rounded-lg border p-4 bg-muted/30">
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Bank Transfer / Cash Proof Note (FR-MEM-08)</Label>
                    <Textarea
                      placeholder="Enter bank reference number, depositor name, or transfer date..."
                      value={proofNote}
                      onChange={(e) => setProofNote(e.target.value)}
                      required
                      className="text-xs"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Bank Account: <strong>Ile-Ife Development Union (First Bank 2039102931)</strong>. Submitted records require approval by a Union Officer.
                  </p>
                </div>
              )}

              {/* FR-MEM-07 Anonymous Option */}
              <div className="flex items-center space-x-2 pt-2">
                <Checkbox id="anon" checked={isAnonymous} onCheckedChange={(v) => setIsAnonymous(!!v)} />
                <Label htmlFor="anon" className="text-xs cursor-pointer">
                  Make my donation anonymous on the public donor list (FR-MEM-07)
                </Label>
              </div>

              {/* FR-MEM-07 Public Donor List Section */}
              <div className="space-y-2 border-t pt-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> Recent Campaign Donors
                </h4>
                {donors.length === 0 ? (
                  <p className="text-xs text-muted-foreground italic">Be the first donor to contribute to this campaign.</p>
                ) : (
                  <div className="max-h-32 overflow-y-auto space-y-1 rounded-lg border p-2 text-xs">
                    {donors.map((d) => (
                      <div key={d.id} className="flex justify-between py-1 border-b last:border-0">
                        <span className="font-medium">{d.isAnonymous ? 'Anonymous Donor' : d.donorName}</span>
                        <span className="font-mono text-primary font-bold">
                          {d.currency} {d.amount.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <DialogFooter className="pt-4 border-t">
                <Button type="button" variant="outline" onClick={() => setPaymentDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submittingPayment} className="bg-gradient-to-r from-primary to-gold font-bold">
                  {submittingPayment ? 'Processing...' : `Confirm & Pay ${payCurrency} ${parseFloat(payAmount || '0').toLocaleString()}`}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal: Create Levy / Campaign (Union Officers FR-MEM-02) */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <PlusCircle className="h-5 w-5 text-primary" />
              Create Union Levy or Campaign (FR-MEM-02)
            </DialogTitle>
            <DialogDescription className="text-xs">
              Union Officers can issue mandatory levies or voluntary fundraising campaigns.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateCampaign} className="space-y-4">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Title</Label>
              <Input
                placeholder="e.g. 2026 Annual Infrastructure Levy"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Description</Label>
              <Textarea
                placeholder="Details on project scope, target quarter, or union objectives..."
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Target Amount</Label>
                <Input
                  type="number"
                  placeholder="e.g. 50000000"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Currency</Label>
                <Select value={newCurrency} onValueChange={(v: string) => setNewCurrency(v as SupportedCurrency)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NGN">NGN</SelectItem>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="GBP">GBP</SelectItem>
                    <SelectItem value="EUR">EUR</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Deadline</Label>
                <Input
                  type="date"
                  value={newDeadline}
                  onChange={(e) => setNewDeadline(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Category Type</Label>
                <Select value={newIsLevy ? 'levy' : 'voluntary'} onValueChange={(v: string) => setNewIsLevy(v === 'levy')}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="levy">Mandatory Levy</SelectItem>
                    <SelectItem value="voluntary">Voluntary Campaign</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter className="pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={creating}>
                {creating ? 'Creating...' : 'Publish Campaign'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
