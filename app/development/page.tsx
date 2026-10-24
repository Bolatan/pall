'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp, Campaign } from '@/lib/app-context';
import { useLanguage } from '@/components/language-provider';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { HandHeart, Target, Calendar, CreditCard, CheckCircle2, AlertCircle, Clock, Globe, ArrowRight } from 'lucide-react';

export default function DevelopmentPage() {
  const { t, language } = useLanguage();
  const { currentUser, campaigns, processOnlinePayment, verifyPaymentWebhook } = useApp();

  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [amount, setAmount] = useState('10000');
  const [currency, setCurrency] = useState<'NGN' | 'USD' | 'GBP' | 'EUR'>('NGN');
  const [paymentStep, setPaymentStep] = useState<'form' | 'provider_checkout' | 'callback_pending' | 'success' | 'failed'>('form');
  const [currentPaymentId, setCurrentPaymentId] = useState<string | null>(null);

  const publishedCampaigns = campaigns.filter((c) => c.status === 'published' || c.status === 'closed');

  const handleOpenDonate = (cmp: Campaign) => {
    setSelectedCampaign(cmp);
    setCurrency(cmp.currency);
    setPaymentStep('form');
    setPaymentModalOpen(true);
  };

  const handleProceedToPayment = () => {
    if (!selectedCampaign || !amount || Number(amount) <= 0) return;

    // Process payment entry
    const res = processOnlinePayment({
      userId: currentUser?.id || 'guest-1',
      userName: currentUser?.name || 'Diaspora Donor',
      campaignId: selectedCampaign.id,
      campaignTitle: selectedCampaign.title,
      amount: Number(amount),
      currency,
      status: 'pending', // Starts pending until webhook verification
    });

    setCurrentPaymentId(res.paymentId);
    setPaymentStep('provider_checkout');
  };

  const handleSimulateWebhookSuccess = () => {
    if (currentPaymentId) {
      verifyPaymentWebhook(currentPaymentId);
    }
    setPaymentStep('success');
  };

  const handleSimulateWebhookFailure = () => {
    setPaymentStep('failed');
  };

  const handleSimulateDelayedWebhook = () => {
    setPaymentStep('callback_pending');
  };

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative min-h-[40vh] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=800&w=1600"
            alt="Development Union"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-secondary/85 via-secondary/60 to-background" />
        </div>
        <div className="absolute right-0 top-0 h-full w-2 bg-kente opacity-60" />

        <div className="container relative z-10 mx-auto flex min-h-[40vh] flex-col justify-end px-4 pb-12 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <Badge className="mb-4 w-fit border-gold/40 bg-gold/10 text-gold backdrop-blur-sm">
                <HandHeart className="mr-1.5 h-3.5 w-3.5" />
                Ile-Ife Development Union
              </Badge>
              <h1 className="font-display text-4xl font-bold tracking-tight text-secondary-foreground sm:text-5xl lg:text-6xl">
                Dues, Donations & Campaigns
              </h1>
              <p className="mt-4 max-w-2xl text-lg text-secondary-foreground/85">
                Support community progress from anywhere in the world in your local currency.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline" className="border-gold/40 bg-secondary-foreground/10 text-secondary-foreground">
                <Link href="/dashboard/payments">My Payment Dashboard (US-14)</Link>
              </Button>
              {currentUser && ['UnionOfficer', 'SuperAdmin'].includes(currentUser.role) && (
                <>
                  <Button asChild className="bg-gold text-gold-foreground font-semibold">
                    <Link href="/admin/campaigns">Manage Campaigns (US-15)</Link>
                  </Button>
                  <Button asChild variant="secondary">
                    <Link href="/admin/offline-payments">Offline Ledger (US-16)</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Campaigns list */}
      <section className="container mx-auto px-4 py-16 lg:px-8">
        <div className="mb-8">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Active Community Campaigns</h2>
          <p className="mt-2 text-muted-foreground">Select a project campaign to contribute or fulfill annual levies.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {publishedCampaigns.map((campaign) => {
            const percent = Math.min(100, Math.round((campaign.raisedAmount / campaign.targetAmount) * 100));
            const isClosed = campaign.status === 'closed' || new Date(campaign.deadline) < new Date();

            return (
              <Card key={campaign.id} className="p-6 border-border/60 shadow-md flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <Badge variant="outline" className="border-primary/30 text-primary">
                      {campaign.currency} Campaign
                    </Badge>
                    {isClosed ? (
                      <Badge variant="secondary">Closed</Badge>
                    ) : (
                      <Badge className="bg-green-700">Accepting Contributions</Badge>
                    )}
                  </div>

                  <h3 className="font-display text-xl font-bold">{campaign.title}</h3>
                  <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{campaign.description}</p>

                  {/* Progress bar */}
                  <div className="mt-6 space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Raised: {campaign.currency} {campaign.raisedAmount.toLocaleString()}</span>
                      <span>Target: {campaign.currency} {campaign.targetAmount.toLocaleString()}</span>
                    </div>
                    <div className="h-2.5 w-full bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary to-gold rounded-full"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-muted-foreground">
                      <span>{percent}% Completed</span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Deadline: {campaign.deadline}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t flex items-center justify-between gap-4">
                  <Button
                    onClick={() => handleOpenDonate(campaign)}
                    disabled={isClosed}
                    className="w-full bg-primary font-semibold"
                  >
                    <CreditCard className="mr-2 h-4 w-4" />
                    {isClosed ? 'Campaign Closed' : `Donate in ${campaign.currency} or Local Currency`}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Multi-Currency Payment Modal (US-13) */}
      <Dialog open={paymentModalOpen} onOpenChange={setPaymentModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              Diaspora Payment Gateway
            </DialogTitle>
          </DialogHeader>

          {paymentStep === 'form' && selectedCampaign && (
            <div className="space-y-4 py-2">
              <p className="text-xs text-muted-foreground">
                Contributing to: <strong>{selectedCampaign.title}</strong>
              </p>

              <div>
                <Label htmlFor="pay-currency">Select Your Local Currency</Label>
                <Select value={currency} onValueChange={(v) => setCurrency(v as any)}>
                  <SelectTrigger id="pay-currency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NGN">NGN - Nigerian Naira (₦)</SelectItem>
                    <SelectItem value="USD">USD - US Dollar ($)</SelectItem>
                    <SelectItem value="GBP">GBP - British Pound (£)</SelectItem>
                    <SelectItem value="EUR">EUR - Euro (€)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="pay-amount">Contribution Amount ({currency})</Label>
                <Input
                  id="pay-amount"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="1"
                  required
                />
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setPaymentModalOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleProceedToPayment} className="bg-gold text-gold-foreground font-semibold">
                  Proceed to Secure Checkout
                </Button>
              </DialogFooter>
            </div>
          )}

          {paymentStep === 'provider_checkout' && (
            <div className="space-y-4 py-4 text-center">
              <div className="p-4 bg-muted rounded-lg text-xs font-mono space-y-1">
                <div>Provider: Secure Global Payments Ltd</div>
                <div>Amount: {currency} {Number(amount).toLocaleString()}</div>
                <div>Status: Redirecting to Payment Provider...</div>
              </div>

              <p className="text-xs text-muted-foreground">
                Simulate Payment Outcome:
              </p>

              <div className="flex flex-col gap-2">
                <Button onClick={handleSimulateWebhookSuccess} className="bg-green-700 hover:bg-green-800 text-white text-xs">
                  <CheckCircle2 className="mr-1.5 h-4 w-4" /> Simulate Successful Payment & Webhook
                </Button>
                <Button onClick={handleSimulateDelayedWebhook} variant="outline" className="text-xs border-amber-500 text-amber-700">
                  <Clock className="mr-1.5 h-4 w-4" /> Simulate Callback Success without Webhook (Pending)
                </Button>
                <Button onClick={handleSimulateWebhookFailure} variant="destructive" className="text-xs">
                  <AlertCircle className="mr-1.5 h-4 w-4" /> Simulate Payment Failure / Cancellation
                </Button>
              </div>
            </div>
          )}

          {paymentStep === 'success' && (
            <div className="text-center py-6 space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="font-display text-xl font-bold text-green-800">Payment Successful!</h3>
              <p className="text-xs text-muted-foreground">
                Webhook verified. Your transaction of <strong>{currency} {Number(amount).toLocaleString()}</strong> was confirmed. A receipt has been emailed to you.
              </p>
              <Button onClick={() => setPaymentModalOpen(false)} className="bg-primary">
                Done
              </Button>
            </div>
          )}

          {paymentStep === 'callback_pending' && (
            <div className="text-center py-6 space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <Clock className="h-6 w-6" />
              </div>
              <h3 className="font-display text-xl font-bold text-amber-800">Payment Pending Verification</h3>
              <p className="text-xs text-muted-foreground">
                Your browser shows payment success, but the payment provider's official webhook verification has not arrived yet. The payment status will remain <strong className="text-foreground">Pending</strong> until verified.
              </p>
              <Button onClick={() => setPaymentModalOpen(false)} variant="outline">
                Close
              </Button>
            </div>
          )}

          {paymentStep === 'failed' && (
            <div className="text-center py-6 space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h3 className="font-display text-xl font-bold text-destructive">Payment Cancelled or Failed</h3>
              <p className="text-xs text-muted-foreground">
                No charges were processed. You can retry the payment without being charged twice.
              </p>
              <Button onClick={() => setPaymentStep('form')} className="bg-primary">
                Retry Payment
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
