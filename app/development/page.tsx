'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/app-context';
import { useLanguage } from '@/components/language-provider';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { HandHeart, ShieldCheck, CheckCircle2, Clock, AlertCircle, ArrowRight, Building2, ExternalLink } from 'lucide-react';

export default function DevelopmentUnionPage() {
  const { currentUser, campaigns, processOnlinePayment, verifyWebhookPayment } = useApp();
  const { t } = useLanguage();

  const [selectedCampaignId, setSelectedCampaignId] = useState<string>('');
  const [customAmount, setCustomAmount] = useState<string>('50000');
  const [currency, setCurrency] = useState<string>('NGN');

  // Checkout simulation states
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [pendingRef, setPendingRef] = useState<string>('');
  const [paymentState, setPaymentState] = useState<'checkout' | 'pending_webhook' | 'success' | 'failed'>('checkout');

  const activeCampaigns = campaigns.filter((c) => c.status === 'published');

  const handleStartCheckout = (campaignId: string) => {
    setSelectedCampaignId(campaignId);
    setPaymentState('checkout');
    setCheckoutModalOpen(true);
  };

  const handleSimulatePayment = (mode: 'success' | 'fail' | 'delayed_webhook') => {
    const amt = parseFloat(customAmount) || 10000;
    const res = processOnlinePayment(selectedCampaignId, amt, currency);

    if (!res.success) {
      alert('This campaign is closed or unavailable.');
      return;
    }

    setPendingRef(res.ref);

    if (mode === 'delayed_webhook') {
      // Browser callback shows success but webhook has NOT arrived yet -> Pending state
      setPaymentState('pending_webhook');
    } else if (mode === 'success') {
      // Webhook arrives immediately
      verifyWebhookPayment(res.ref);
      setPaymentState('success');
    } else {
      setPaymentState('failed');
    }
  };

  const handleManualWebhookVerify = () => {
    if (pendingRef) {
      verifyWebhookPayment(pendingRef);
      setPaymentState('success');
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 lg:px-8 max-w-6xl space-y-10">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-primary via-primary/95 to-gold p-8 text-primary-foreground shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <Badge className="bg-gold/20 text-white border-gold/40 text-xs">
            Ile-Ife Development Union
          </Badge>
          <h1 className="font-display text-3xl lg:text-4xl font-bold tracking-tight">
            Building Infrastructure & Empowering Community
          </h1>
          <p className="text-primary-foreground/80 text-sm leading-relaxed">
            Support town development levies, diaspora fundraising campaigns, and community infrastructure projects with full ledger transparency.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button asChild size="lg" className="bg-white text-primary hover:bg-gold/10 hover:text-white font-bold shadow-md">
            <Link href="/development/projects">
              View Projects <Building2 className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          {(currentUser?.role === 'union_officer' || currentUser?.role === 'super_admin') && (
            <Button asChild size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10">
              <Link href="/admin/campaigns">Manage Campaigns</Link>
            </Button>
          )}
        </div>
      </div>

      {/* Campaigns Listing */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold flex items-center gap-2">
              <HandHeart className="h-6 w-6 text-primary" /> Active Development Campaigns
            </h2>
            <p className="text-sm text-muted-foreground">Select a campaign to contribute via local or diaspora currency.</p>
          </div>
          <Badge variant="outline" className="text-xs">
            {activeCampaigns.length} Active Campaigns
          </Badge>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {activeCampaigns.map((camp) => {
            const percent = Math.min(100, Math.round((camp.currentAmount / camp.targetAmount) * 100));
            return (
              <Card key={camp.id} className="border-gold/30 hover:border-gold/60 transition-all shadow-md flex flex-col justify-between">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="font-display text-xl font-bold">{camp.title}</CardTitle>
                    <Badge className="bg-emerald-500/10 text-emerald-700 border-emerald-300">
                      Active
                    </Badge>
                  </div>
                  <CardDescription className="text-sm leading-relaxed">{camp.description}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Raised: {camp.currency} {camp.currentAmount.toLocaleString()}</span>
                      <span className="text-primary font-mono">{percent}% of {camp.currency} {camp.targetAmount.toLocaleString()}</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary to-gold transition-all"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border">
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Deadline: {camp.deadline}</span>
                    {camp.linkedProjectId && (
                      <Link href="/development/projects" className="text-primary hover:underline font-medium flex items-center gap-1">
                        Linked Project <ExternalLink className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                </CardContent>

                <CardFooter className="bg-muted/20 border-t border-border pt-4">
                  <Button
                    onClick={() => handleStartCheckout(camp.id)}
                    className="w-full bg-gradient-to-r from-primary to-gold font-semibold text-primary-foreground shadow"
                  >
                    Contribute to Campaign <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Online Payment Modal */}
      <Dialog open={checkoutModalOpen} onOpenChange={(open) => !open && setCheckoutModalOpen(false)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-primary font-display text-xl">
              <ShieldCheck className="h-5 w-5" /> Secure Checkout Gateway
            </DialogTitle>
            <DialogDescription>
              Select currency (local or diaspora) and amount to proceed.
            </DialogDescription>
          </DialogHeader>

          {paymentState === 'checkout' && (
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label htmlFor="curr">Currency</Label>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger id="curr">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NGN">NGN — Nigerian Naira (₦)</SelectItem>
                    <SelectItem value="USD">USD — US Dollar ($)</SelectItem>
                    <SelectItem value="GBP">GBP — British Pound (£)</SelectItem>
                    <SelectItem value="EUR">EUR — Euro (€)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="amt">Contribution Amount ({currency})</Label>
                <Input
                  id="amt"
                  type="number"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                />
              </div>

              <p className="text-xs text-muted-foreground border-t border-border pt-2">
                Simulate Payment Provider Webhook Outcome:
              </p>

              <div className="grid grid-cols-1 gap-2">
                <Button onClick={() => handleSimulatePayment('success')} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">
                  Pay Now (Success & Webhook Verified)
                </Button>
                <Button onClick={() => handleSimulatePayment('delayed_webhook')} variant="outline" className="border-amber-300 text-amber-700 hover:bg-amber-50">
                  Pay Now (Success Callback, Webhook Pending)
                </Button>
                <Button onClick={() => handleSimulatePayment('fail')} variant="destructive">
                  Simulate Failed / Cancelled Payment
                </Button>
              </div>
            </div>
          )}

          {paymentState === 'pending_webhook' && (
            <div className="text-center py-6 space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600">
                <Clock className="h-6 w-6 animate-spin" />
              </div>
              <Badge variant="outline" className="bg-amber-500/10 text-amber-700 border-amber-300">
                Payment Status: Pending Verification
              </Badge>
              <p className="text-sm text-muted-foreground">
                Your payment provider callback was received, but the webhook verification payload has not arrived yet. Payment status remains <strong>Pending</strong> on your ledger until verified.
              </p>
              <p className="text-xs font-mono text-muted-foreground">Ref: {pendingRef}</p>

              <Button onClick={handleManualWebhookVerify} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">
                Simulate Webhook Arrival
              </Button>
            </div>
          )}

          {paymentState === 'success' && (
            <div className="text-center py-6 space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="font-display text-xl font-bold">Payment Successful & Verified!</h3>
              <p className="text-sm text-muted-foreground">
                Your transaction has been confirmed by webhook. A digital receipt has been issued to your member record.
              </p>
              <div className="rounded-lg border border-gold/30 bg-gold/5 p-3 text-xs font-mono">
                Transaction Ref: {pendingRef}
              </div>
              <Button onClick={() => setCheckoutModalOpen(false)} className="w-full bg-gradient-to-r from-primary to-gold">
                Close
              </Button>
            </div>
          )}

          {paymentState === 'failed' && (
            <div className="text-center py-6 space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10 text-red-600">
                <AlertCircle className="h-8 w-8" />
              </div>
              <h3 className="font-display text-xl font-bold text-red-600">Payment Cancelled or Failed</h3>
              <p className="text-sm text-muted-foreground">
                Your payment was not charged. You can safely retry without being charged twice.
              </p>
              <Button onClick={() => setPaymentState('checkout')} variant="outline" className="w-full">
                Retry Payment
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
