'use client';

import React, { useState } from 'react';
import {
  HandHeart,
  CreditCard,
  Building2,
  GraduationCap,
  History,
  CheckCircle2,
  DollarSign,
  AlertCircle,
  FileCheck,
  ShieldAlert,
  ArrowRight,
  Send,
  Upload,
  User,
  X,
  Lock,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useLanguage } from '@/components/language-provider';
import { useAuth } from '@/components/auth-provider';
import {
  campaigns,
  developmentProjects,
  scholarshipRecords,
  sampleUserPayments,
} from '@/lib/data';
import type { Campaign, UserPayment, DevelopmentProject, ScholarshipRecord } from '@/lib/data';

function formatCurrency(amount: number, currency: string = 'NGN') {
  const symbols: Record<string, string> = { NGN: '₦', USD: '$', GBP: '£', EUR: '€' };
  const symbol = symbols[currency] || currency;
  return `${symbol}${amount.toLocaleString()}`;
}

export default function DevelopmentPage() {
  const { t, language } = useLanguage();
  const { user } = useAuth();

  // Local state for interactive features
  const [activeTab, setActiveTab] = useState('campaigns');
  const [activeCampaignList, setActiveCampaignList] = useState<Campaign[]>(campaigns);
  const [userPaymentsList, setUserPaymentsList] = useState<UserPayment[]>(sampleUserPayments);
  const [projectsList] = useState<DevelopmentProject[]>(developmentProjects);

  // Online Checkout Modal state
  const [checkoutCampaign, setCheckoutCampaign] = useState<Campaign | null>(null);
  const [payAmount, setPayAmount] = useState<number>(10000);
  const [payCurrency, setPayCurrency] = useState<'NGN' | 'USD' | 'GBP' | 'EUR'>('NGN');
  const [payProvider, setPayProvider] = useState<'PAYSTACK' | 'FLUTTERWAVE'>('PAYSTACK');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isProcessingPay, setIsProcessingPay] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState<UserPayment | null>(null);

  // Offline Payment Recording state
  const [offlinePayerName, setOfflinePayerName] = useState(user?.name || '');
  const [offlineAmount, setOfflineAmount] = useState('');
  const [offlineCampaignId, setOfflineCampaignId] = useState(campaigns[0].id);
  const [offlineProof, setOfflineProof] = useState<File | null>(null);
  const [offlineSubmittedMsg, setOfflineSubmittedMsg] = useState(false);

  // Scholarship Modal state
  const [selectedScholarship, setSelectedScholarship] = useState<ScholarshipRecord | null>(null);
  const [applicantInstitution, setApplicantInstitution] = useState('');
  const [applicantGpa, setApplicantGpa] = useState('');
  const [scholarshipSubmitted, setScholarshipSubmitted] = useState(false);

  // Handle Online Checkout Simulation (FR-MEM-03, FR-MEM-04, FR-MEM-05)
  const handleSimulatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutCampaign) return;

    setIsProcessingPay(true);

    setTimeout(() => {
      const receiptRef = `RCP-2026-${Math.floor(10000 + Math.random() * 90000)}`;
      const newPay: UserPayment = {
        id: `pay-${Date.now()}`,
        payerName: isAnonymous ? 'Anonymous Donor' : user?.name || 'Diaspora Indigene',
        payerEmail: user?.email || 'member@ileife.ng',
        amount: Number(payAmount),
        currency: payCurrency,
        campaignTitle: checkoutCampaign.title[language],
        date: new Date().toISOString().split('T')[0],
        status: 'SUCCESSFUL',
        method: payProvider,
        receiptRef,
        isAnonymous,
      };

      // Update campaigns raised amount
      setActiveCampaignList((prev) =>
        prev.map((c) =>
          c.id === checkoutCampaign.id
            ? {
                ...c,
                raisedAmount: c.raisedAmount + Number(payAmount),
                donorsCount: c.donorsCount + 1,
              }
            : c
        )
      );

      setUserPaymentsList((prev) => [newPay, ...prev]);
      setIsProcessingPay(false);
      setPaymentSuccess(newPay);
    }, 1500);
  };

  // Handle Offline Payment Recording (FR-MEM-08)
  const handleRecordOfflinePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setOfflineSubmittedMsg(true);
    setTimeout(() => {
      setOfflineSubmittedMsg(false);
      setOfflineAmount('');
      setOfflineProof(null);
    }, 5000);
  };

  // Handle Scholarship Application Submit
  const handleScholarshipApply = (e: React.FormEvent) => {
    e.preventDefault();
    setScholarshipSubmitted(true);
    setTimeout(() => {
      setScholarshipSubmitted(false);
      setSelectedScholarship(null);
    }, 4000);
  };

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative min-h-[40vh] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=800&w=1600"
            alt={t('dev.title')}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-secondary/85 via-secondary/65 to-background" />
        </div>
        <div className="absolute right-0 top-0 h-full w-2 bg-kente opacity-60" />

        <div className="container relative z-10 mx-auto flex min-h-[40vh] flex-col justify-end px-4 pb-12 lg:px-8">
          <Badge className="mb-4 w-fit border-gold/40 bg-gold/10 text-gold backdrop-blur-sm">
            <HandHeart className="mr-1.5 h-3.5 w-3.5" />
            {language === 'en' ? 'Development Union' : 'Egbe Àgbàlàgbe'}
          </Badge>
          <h1 className="font-display text-4xl font-bold tracking-tight text-secondary-foreground sm:text-5xl lg:text-6xl">
            {t('dev.title')}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-secondary-foreground/85">{t('dev.subtitle')}</p>
        </div>
      </section>

      {/* Main Tabs Container */}
      <section className="container mx-auto px-4 py-12 lg:px-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-8 grid w-full grid-cols-2 lg:grid-cols-5 h-auto p-1 bg-muted/60">
            <TabsTrigger value="campaigns" className="py-2.5 flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              <span>{t('dev.tab.campaigns')}</span>
            </TabsTrigger>
            <TabsTrigger value="projects" className="py-2.5 flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              <span>{t('dev.tab.projects')}</span>
            </TabsTrigger>
            <TabsTrigger value="scholarships" className="py-2.5 flex items-center gap-2">
              <GraduationCap className="h-4 w-4" />
              <span>{t('dev.tab.scholarships')}</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="py-2.5 flex items-center gap-2">
              <History className="h-4 w-4" />
              <span>{t('dev.tab.history')}</span>
            </TabsTrigger>
            <TabsTrigger value="offline" className="py-2.5 flex items-center gap-2">
              <Upload className="h-4 w-4" />
              <span>{t('dev.tab.offline')}</span>
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: DUES & CAMPAIGNS */}
          <TabsContent value="campaigns" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold">{t('dev.campaigns.title')}</h2>
                <p className="text-sm text-muted-foreground">
                  {language === 'en'
                    ? 'Pay your annual indigene dues or contribute to critical development funds in NGN, USD, GBP, or EUR.'
                    : 'San owó ọdún rẹ tàbí ṣàtìlẹ́yìn fún iṣẹ́ àgbègbè ní NGN, USD, GBP, tàbí EUR.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {activeCampaignList.map((campaign) => {
                const percent = Math.min(Math.round((campaign.raisedAmount / campaign.targetAmount) * 100), 100);
                return (
                  <Card key={campaign.id} className="group overflow-hidden border-border/60 shadow-md transition-all hover:border-gold/40 hover:shadow-xl">
                    <div className="p-6">
                      <div className="mb-3 flex items-center justify-between">
                        <Badge className="bg-gold/15 text-primary border-gold/30">
                          {campaign.category.toUpperCase().replace('_', ' ')}
                        </Badge>
                        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          {campaign.status.toUpperCase()}
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-bold leading-snug">{campaign.title[language]}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground line-clamp-3">
                        {campaign.description[language]}
                      </p>

                      {/* Financial Progress */}
                      <div className="mt-6 space-y-2">
                        <div className="flex justify-between text-xs font-medium">
                          <span>{t('dev.campaigns.raised')}: <strong className="text-primary">{formatCurrency(campaign.raisedAmount, campaign.currency)}</strong></span>
                          <span>{percent}%</span>
                        </div>
                        <Progress value={percent} className="h-2 bg-muted" />
                        <div className="flex justify-between text-xs text-muted-foreground pt-1">
                          <span>{t('dev.campaigns.target')}: {formatCurrency(campaign.targetAmount, campaign.currency)}</span>
                          <span>{campaign.donorsCount} {t('dev.campaigns.donors')}</span>
                        </div>
                      </div>

                      <div className="mt-6 border-t border-border/40 pt-4 flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                          {t('dev.campaigns.deadline')}: {campaign.deadline}
                        </span>
                        <Button
                          size="sm"
                          className="bg-gradient-to-r from-primary to-gold text-primary-foreground shadow-md hover:scale-105 transition-transform"
                          onClick={() => {
                            setCheckoutCampaign(campaign);
                            setPayAmount(campaign.category === 'annual_dues' ? 25000 : 50000);
                            setPaymentSuccess(null);
                          }}
                        >
                          {t('dev.campaigns.payBtn')}
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* TAB 2: PROJECT TRANSPARENCY */}
          <TabsContent value="projects" className="space-y-8">
            <div>
              <h2 className="font-display text-2xl font-bold">{t('dev.projects.title')}</h2>
              <p className="text-sm text-muted-foreground">
                {language === 'en'
                  ? 'Real-time transparency tracking budgets, spend-to-date, milestone photo logs, and progress metrics.'
                  : 'Àkọọ́lẹ̀ òótọ́ lórí àpò owó, owó tí a ná, fọ́tò, àti ìlọsíwájú iṣẹ́.'}
              </p>
            </div>

            <div className="space-y-8">
              {projectsList.map((project) => {
                const percent = Math.min(Math.round((project.spentToDate / project.budget) * 100), 100);
                return (
                  <Card key={project.id} className="overflow-hidden border-border/60 shadow-lg">
                    <div className="grid grid-cols-1 lg:grid-cols-12">
                      <div className="relative aspect-video lg:aspect-auto lg:col-span-5 overflow-hidden">
                        <img
                          src={project.image}
                          alt={project.title[language]}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute top-3 left-3">
                          <Badge className="bg-secondary/90 text-secondary-foreground">
                            {project.status === 'in_progress' ? 'IN PROGRESS' : project.status.toUpperCase()}
                          </Badge>
                        </div>
                      </div>

                      <div className="p-6 lg:col-span-7 flex flex-col justify-between">
                        <div>
                          <h3 className="font-display text-xl font-bold">{project.title[language]}</h3>
                          <p className="mt-1 text-xs text-gold font-medium">{project.location[language]}</p>
                          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                            {project.description[language]}
                          </p>

                          {/* Budget Stats */}
                          <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-border/60 bg-muted/30 p-4">
                            <div>
                              <p className="text-xs text-muted-foreground uppercase">{t('dev.projects.budget')}</p>
                              <p className="font-display text-lg font-bold text-primary">{formatCurrency(project.budget)}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground uppercase">{t('dev.projects.spent')}</p>
                              <p className="font-display text-lg font-bold text-emerald-600 dark:text-emerald-400">
                                {formatCurrency(project.spentToDate)}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 space-y-1.5">
                            <div className="flex justify-between text-xs font-semibold">
                              <span>{t('dev.projects.progress')}</span>
                              <span>{percent}%</span>
                            </div>
                            <Progress value={percent} className="h-2.5 bg-muted" />
                          </div>
                        </div>

                        {/* Project Milestone Updates */}
                        <div className="mt-6 border-t border-border/40 pt-4">
                          <h4 className="font-display text-sm font-bold uppercase tracking-wider text-primary mb-3">
                            {t('dev.projects.updates')}
                          </h4>
                          <div className="space-y-3">
                            {project.updates.map((update) => (
                              <div key={update.id} className="rounded-lg border border-border/40 p-3 bg-card text-xs">
                                <div className="flex items-center justify-between font-semibold">
                                  <span className="text-foreground">{update.title[language]}</span>
                                  <span className="text-muted-foreground">{update.date}</span>
                                </div>
                                <p className="mt-1 text-muted-foreground">{update.description[language]}</p>
                                <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                                  <span className="font-medium text-amber-700 dark:text-amber-400">{update.milestone[language]}</span>
                                  <span>Amount Spent: <strong>{formatCurrency(update.amountSpent)}</strong></span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* TAB 3: SCHOLARSHIPS */}
          <TabsContent value="scholarships" className="space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold">{t('dev.scholarship.title')}</h2>
              <p className="text-sm text-muted-foreground">
                {language === 'en'
                  ? 'Supporting higher education and technological literacy for indigenes across Ife quarters.'
                  : 'Ṣàtìlẹ́yìn fún ẹ̀kọ́ fáfitì àti ìmọ̀-ẹrọ fún àwọn ọmọ Ilẹ̀ Ifẹ̀.'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {scholarshipRecords.map((sch) => (
                <Card key={sch.id} className="p-6 border-border/60 shadow-md flex flex-col justify-between">
                  <div>
                    <Badge className="mb-3 bg-primary/10 text-primary border-primary/20">
                      {sch.fieldOfStudy[language]}
                    </Badge>
                    <h3 className="font-display text-lg font-bold">{sch.title[language]}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {sch.description[language]}
                    </p>

                    <div className="mt-6 rounded-lg border border-gold/30 bg-gold/5 p-4 flex items-center justify-between">
                      <div>
                        <p className="text-xs uppercase text-muted-foreground">{t('dev.scholarship.award')}</p>
                        <p className="font-display text-xl font-bold text-gold">{formatCurrency(sch.amountPerAward)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs uppercase text-muted-foreground">Deadline</p>
                        <p className="text-sm font-semibold">{sch.deadline}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-border/40 pt-4">
                    <Button
                      className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                      onClick={() => setSelectedScholarship(sch)}
                    >
                      {t('dev.scholarship.applyBtn')}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* TAB 4: MY PAYMENT HISTORY */}
          <TabsContent value="history" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold">Member Payment History & Digital Receipts</h2>
                <p className="text-sm text-muted-foreground">
                  View verified online transactions, receipts, and outstanding dues.
                </p>
              </div>
            </div>

            <Card className="overflow-hidden border-border/60 shadow-md">
              <div className="p-6">
                <div className="space-y-4">
                  {userPaymentsList.map((pay) => (
                    <div
                      key={pay.id}
                      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-border/60 p-4 hover:border-gold/30 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <span className="font-display text-base font-bold">{pay.campaignTitle}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          <span>Ref: <strong>{pay.receiptRef}</strong></span>
                          <span>•</span>
                          <span>Method: <strong>{pay.method}</strong></span>
                          <span>•</span>
                          <span>Date: {pay.date}</span>
                        </div>
                      </div>

                      <div className="text-left sm:text-right">
                        <div className="font-display text-lg font-bold text-primary">
                          {formatCurrency(pay.amount, pay.currency)}
                        </div>
                        <Badge variant="outline" className="border-emerald-500/40 text-emerald-600 dark:text-emerald-400 text-[10px]">
                          VERIFIED RECEIPT
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* TAB 5: RECORD OFFLINE PAYMENT (FR-MEM-08) */}
          <TabsContent value="offline" className="space-y-6">
            <Card className="max-w-2xl mx-auto p-6 border-gold/30 shadow-xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold">Record Bank Transfer or Cash Payment</h3>
                  <p className="text-xs text-muted-foreground">
                    FR-MEM-08: Dual-officer approval workflow. Recorded offline payments require confirmation by a second Union Officer.
                  </p>
                </div>
              </div>

              {offlineSubmittedMsg ? (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center space-y-3">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                  <h4 className="font-display text-lg font-bold text-emerald-800 dark:text-emerald-300">
                    Offline Payment Submitted for Approval
                  </h4>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400">
                    Your offline payment record and proof document have been submitted. It is now in the queue for 2nd Officer approval and audit verification.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleRecordOfflinePayment} className="space-y-4">
                  <div>
                    <Label htmlFor="payer">Payer Full Name</Label>
                    <Input
                      id="payer"
                      required
                      value={offlinePayerName}
                      onChange={(e) => setOfflinePayerName(e.target.value)}
                      placeholder="e.g., Chief Olabisi Adeyemi"
                    />
                  </div>

                  <div>
                    <Label htmlFor="cmp">Select Campaign / Levy</Label>
                    <Select value={offlineCampaignId} onValueChange={setOfflineCampaignId}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {campaigns.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.title[language]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="offAmount">Amount (NGN)</Label>
                      <Input
                        id="offAmount"
                        type="number"
                        required
                        value={offlineAmount}
                        onChange={(e) => setOfflineAmount(e.target.value)}
                        placeholder="50000"
                      />
                    </div>
                    <div>
                      <Label htmlFor="offMethod">Payment Type</Label>
                      <Select defaultValue="BANK_TRANSFER">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="BANK_TRANSFER">Bank Transfer (NIP/Wire)</SelectItem>
                          <SelectItem value="CASH">Cash at Union Secretariat</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="proof">Proof of Payment Document / Receipt Photo</Label>
                    <Input
                      id="proof"
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => setOfflineProof(e.target.files?.[0] || null)}
                    />
                  </div>

                  <Button type="submit" className="w-full bg-gradient-to-r from-primary to-gold">
                    <Send className="mr-2 h-4 w-4" />
                    Submit Offline Record for 2nd Officer Review
                  </Button>
                </form>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </section>

      {/* MODAL: Online Payment Checkout (Paystack / Flutterwave) */}
      {checkoutCampaign && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <Card className="relative w-full max-w-lg border-gold/40 shadow-2xl p-6 bg-card">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
              onClick={() => setCheckoutCampaign(null)}
            >
              <X className="h-5 w-5" />
            </Button>

            <div className="flex items-center gap-2 mb-4">
              <Lock className="h-5 w-5 text-emerald-600" />
              <h3 className="font-display text-xl font-bold">Secure Online Payment</h3>
            </div>

            <p className="text-xs text-muted-foreground mb-4">
              Campaign: <strong>{checkoutCampaign.title[language]}</strong>
            </p>

            {paymentSuccess ? (
              <div className="space-y-4 text-center py-4">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
                <h4 className="font-display text-lg font-bold">Payment Confirmed via Server Webhook</h4>
                <p className="text-xs text-muted-foreground">
                  Digital Receipt Reference: <strong>{paymentSuccess.receiptRef}</strong>
                </p>
                <div className="rounded-lg border border-border p-4 text-left text-xs space-y-1 bg-muted/30">
                  <p><strong>Payer:</strong> {paymentSuccess.payerName}</p>
                  <p><strong>Amount Paid:</strong> {formatCurrency(paymentSuccess.amount, paymentSuccess.currency)}</p>
                  <p><strong>Gateway:</strong> {paymentSuccess.method}</p>
                  <p><strong>Receipt Emailed To:</strong> {paymentSuccess.payerEmail}</p>
                </div>
                <Button className="w-full bg-primary" onClick={() => setCheckoutCampaign(null)}>
                  Close & View Receipt
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSimulatePayment} className="space-y-4">
                <div>
                  <Label htmlFor="payAmt">Select or Enter Amount</Label>
                  <div className="grid grid-cols-3 gap-2 my-2">
                    {[10000, 25000, 50000].map((amt) => (
                      <Button
                        key={amt}
                        type="button"
                        variant={payAmount === amt ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setPayAmount(amt)}
                      >
                        {formatCurrency(amt, payCurrency)}
                      </Button>
                    ))}
                  </div>
                  <Input
                    id="payAmt"
                    type="number"
                    value={payAmount}
                    onChange={(e) => setPayAmount(Number(e.target.value))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Currency</Label>
                    <Select value={payCurrency} onValueChange={(v: any) => setPayCurrency(v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NGN">NGN (₦)</SelectItem>
                        <SelectItem value="USD">USD ($)</SelectItem>
                        <SelectItem value="GBP">GBP (£)</SelectItem>
                        <SelectItem value="EUR">EUR (€)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Payment Gateway</Label>
                    <Select value={payProvider} onValueChange={(v: any) => setPayProvider(v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PAYSTACK">Paystack Webhook</SelectItem>
                        <SelectItem value="FLUTTERWAVE">Flutterwave Direct</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="anon"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="rounded border-border"
                  />
                  <Label htmlFor="anon" className="text-xs cursor-pointer">
                    Hide my name on public donor list (Anonymous Donation)
                  </Label>
                </div>

                <Button
                  type="submit"
                  disabled={isProcessingPay}
                  className="w-full bg-gradient-to-r from-primary to-gold text-primary-foreground h-11"
                >
                  {isProcessingPay ? 'Verifying Webhook...' : `Pay ${formatCurrency(payAmount, payCurrency)} Now`}
                </Button>
              </form>
            )}
          </Card>
        </div>
      )}

      {/* MODAL: Scholarship Application */}
      {selectedScholarship && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <Card className="relative w-full max-w-lg border-gold/40 shadow-2xl p-6 bg-card">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
              onClick={() => setSelectedScholarship(null)}
            >
              <X className="h-5 w-5" />
            </Button>

            <h3 className="font-display text-xl font-bold mb-2">{selectedScholarship.title[language]}</h3>
            <p className="text-xs text-muted-foreground mb-4">
              Award Amount: <strong>{formatCurrency(selectedScholarship.amountPerAward)}</strong>
            </p>

            {scholarshipSubmitted ? (
              <div className="space-y-4 text-center py-6">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
                <h4 className="font-display text-lg font-bold">Application Transmitted</h4>
                <p className="text-xs text-muted-foreground">
                  Your scholarship application has been received and routed to the Palace Education Board for review.
                </p>
              </div>
            ) : (
              <form onSubmit={handleScholarshipApply} className="space-y-4">
                <div>
                  <Label htmlFor="schName">Full Name</Label>
                  <Input id="schName" required defaultValue={user?.name || ''} placeholder="Oluwaseun Adebayo" />
                </div>
                <div>
                  <Label htmlFor="schInst">University / Institution</Label>
                  <Input
                    id="schInst"
                    required
                    value={applicantInstitution}
                    onChange={(e) => setApplicantInstitution(e.target.value)}
                    placeholder="Obafemi Awolowo University (OAU), Ile-Ife"
                  />
                </div>
                <div>
                  <Label htmlFor="schGpa">Current CGPA or Academic Grade</Label>
                  <Input
                    id="schGpa"
                    required
                    value={applicantGpa}
                    onChange={(e) => setApplicantGpa(e.target.value)}
                    placeholder="4.50 / 5.00"
                  />
                </div>
                <Button type="submit" className="w-full bg-primary text-primary-foreground">
                  Submit Scholarship Application
                </Button>
              </form>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
