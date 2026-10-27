'use client';

import React, { useState } from 'react';
import {
  HandHeart,
  CreditCard,
  Building2,
  GraduationCap,
  History,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Send,
  Upload,
  X,
  Lock,
  PlusCircle,
  FileText,
  Calendar,
  MapPin,
  TrendingUp,
  DollarSign,
  Award,
  Filter,
  Search,
  ChevronRight,
  ShieldCheck,
  Image as ImageIcon,
  Check,
  Eye,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
  sampleScholarshipApplications,
} from '@/lib/data';
import type {
  Campaign,
  UserPayment,
  DevelopmentProject,
  ProjectUpdate,
  ScholarshipRecord,
  ScholarshipApplication,
} from '@/lib/data';

function formatCurrency(amount: number, currency: string = 'NGN') {
  const symbols: Record<string, string> = { NGN: '₦', USD: '$', GBP: '£', EUR: '€' };
  const symbol = symbols[currency] || currency;
  return `${symbol}${amount.toLocaleString()}`;
}

export default function DevelopmentPage() {
  const { t, language } = useLanguage();
  const { user } = useAuth();

  // Role check & override toggle for Union Officers
  const isUserOfficer = user?.role === 'UNION_OFFICER' || user?.role === 'PALACE_ADMIN';
  const [officerOverride, setOfficerOverride] = useState(false);
  const isOfficer = isUserOfficer || officerOverride;

  // Primary state for interactive features
  const [activeTab, setActiveTab] = useState('campaigns');
  const [activeCampaignList, setActiveCampaignList] = useState<Campaign[]>(campaigns);
  const [userPaymentsList, setUserPaymentsList] = useState<UserPayment[]>(sampleUserPayments);
  const [projectsList, setProjectsList] = useState<DevelopmentProject[]>(developmentProjects);
  const [scholarshipApplicationsList, setScholarshipApplicationsList] = useState<ScholarshipApplication[]>(
    sampleScholarshipApplications
  );

  // Project Filtering State (FR-PRJ-04)
  const [projectStatusFilter, setProjectStatusFilter] = useState<string>('all');
  const [projectSearch, setProjectSearch] = useState<string>('');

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

  // FR-PRJ-01: Create Project Modal state
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);
  const [newProjTitleEn, setNewProjTitleEn] = useState('');
  const [newProjTitleYo, setNewProjTitleYo] = useState('');
  const [newProjDescEn, setNewProjDescEn] = useState('');
  const [newProjDescYo, setNewProjDescYo] = useState('');
  const [newProjBudget, setNewProjBudget] = useState('');
  const [newProjLocationEn, setNewProjLocationEn] = useState('');
  const [newProjLocationYo, setNewProjLocationYo] = useState('');
  const [newProjStartDate, setNewProjStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [newProjStatus, setNewProjStatus] = useState<'planned' | 'in_progress' | 'completed'>('in_progress');
  const [newProjImage, setNewProjImage] = useState('');
  const [newProjLinkedCampaignId, setNewProjLinkedCampaignId] = useState<string>('none');

  // US-17: Selected Project Modal/View state
  const [selectedProjectForView, setSelectedProjectForView] = useState<DevelopmentProject | null>(null);

  // FR-PRJ-02 & US-18: Post Update Modal state
  const [updatingProject, setUpdatingProject] = useState<DevelopmentProject | null>(null);
  const [upTitleEn, setUpTitleEn] = useState('');
  const [upTitleYo, setUpTitleYo] = useState('');
  const [upDescEn, setUpDescEn] = useState('');
  const [upDescYo, setUpDescYo] = useState('');
  const [upMilestoneEn, setUpMilestoneEn] = useState('');
  const [upMilestoneYo, setUpMilestoneYo] = useState('');
  const [upAmountSpent, setUpAmountSpent] = useState('');
  const [upDate, setUpDate] = useState(new Date().toISOString().split('T')[0]);
  const [upImage, setUpImage] = useState('');
  const [upOverrunNote, setUpOverrunNote] = useState('');
  const [upOverrunError, setUpOverrunError] = useState('');

  // FR-PRJ-05: Scholarship Application Modal state
  const [selectedScholarship, setSelectedScholarship] = useState<ScholarshipRecord | null>(null);
  const [applicantName, setApplicantName] = useState(user?.name || '');
  const [applicantEmail, setApplicantEmail] = useState(user?.email || '');
  const [applicantInstitution, setApplicantInstitution] = useState('');
  const [applicantGpa, setApplicantGpa] = useState('');
  const [applicantQuarter, setApplicantQuarter] = useState(user?.quarter || 'Aga Quarter');
  const [applicantStatement, setApplicantStatement] = useState('');
  const [scholarshipSubmitted, setScholarshipSubmitted] = useState(false);

  // FR-PRJ-05: Scholarship Award Review Modal state
  const [reviewingApp, setReviewingApp] = useState<ScholarshipApplication | null>(null);
  const [awardAmountInput, setAwardAmountInput] = useState<string>('500000');
  const [reviewNotesInput, setReviewNotesInput] = useState<string>('');

  // Handle Online Checkout Simulation
  const handleSimulatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutCampaign) return;

    setIsProcessingPay(true);

    setTimeout(() => {
      const receiptRef = `RCP-2026-${Math.floor(10000 + Math.random() * 90000)}`;
      const newPay: UserPayment = {
        id: `pay-${Date.now()}`,
        payerName: isAnonymous ? 'Anonymous Donor' : user?.name || 'Diaspora Indigene',
        payerEmail: user?.email || 'member@ikorodu.ng',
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

  // Handle FR-PRJ-01: Create Project Submit
  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    const projId = `prj-${Date.now()}`;
    const budgetNum = Number(newProjBudget) || 1000000;

    const newProject: DevelopmentProject = {
      id: projId,
      title: {
        en: newProjTitleEn || 'New Community Infrastructure Project',
        yo: newProjTitleYo || newProjTitleEn || 'Iṣẹ́ Àgbègbè Tuntun',
      },
      description: {
        en: newProjDescEn || 'Development project created by Union Officers.',
        yo: newProjDescYo || newProjDescEn || 'Iṣẹ́ àgbègbè ti àwọn alásẹ́ ṣe.',
      },
      budget: budgetNum,
      spentToDate: 0,
      location: {
        en: newProjLocationEn || 'Ikorodu',
        yo: newProjLocationYo || newProjLocationEn || 'Ilẹ̀ Ifẹ̀',
      },
      startDate: newProjStartDate || new Date().toISOString().split('T')[0],
      status: newProjStatus,
      image:
        newProjImage ||
        'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      linkedCampaignId: newProjLinkedCampaignId !== 'none' ? newProjLinkedCampaignId : undefined,
      updates: [],
    };

    setProjectsList((prev) => [newProject, ...prev]);

    // Link campaign if selected
    if (newProjLinkedCampaignId !== 'none') {
      setActiveCampaignList((prev) =>
        prev.map((c) => (c.id === newProjLinkedCampaignId ? { ...c, linkedProjectId: projId } : c))
      );
    }

    // Reset Form
    setNewProjTitleEn('');
    setNewProjTitleYo('');
    setNewProjDescEn('');
    setNewProjDescYo('');
    setNewProjBudget('');
    setNewProjLocationEn('');
    setNewProjLocationYo('');
    setNewProjLinkedCampaignId('none');
    setIsCreateProjectOpen(false);
  };

  // Handle FR-PRJ-02 & US-18: Post Progress Update Submit
  const handlePostUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!updatingProject) return;

    const addedSpend = Number(upAmountSpent) || 0;
    const newTotalSpend = updatingProject.spentToDate + addedSpend;
    const isOverBudget = newTotalSpend > updatingProject.budget;

    // US-18: Given spend would exceed budget, when I save, then I see a warning and must add a note
    if (isOverBudget && !upOverrunNote.trim()) {
      setUpOverrunError('A note explaining why total spend exceeds the project budget is required.');
      return;
    }

    const updateObj: ProjectUpdate = {
      id: `up-${Date.now()}`,
      date: upDate || new Date().toISOString().split('T')[0],
      title: {
        en: upTitleEn || 'Milestone Update',
        yo: upTitleYo || upTitleEn || 'Ìlọsíwájú Iṣẹ́',
      },
      description: {
        en: upDescEn || 'Progress update submitted by Union Officer.',
        yo: upDescYo || upDescEn || 'Ìròyìn ìlọsíwájú ti alásẹ́.',
      },
      amountSpent: addedSpend,
      milestone: {
        en: upMilestoneEn || 'Phase Update',
        yo: upMilestoneYo || upMilestoneEn || 'Ìgbésẹ̀ Iṣẹ́',
      },
      image: upImage || undefined,
      overrunNote: isOverBudget ? upOverrunNote.trim() : undefined,
    };

    setProjectsList((prev) =>
      prev.map((p) => {
        if (p.id === updatingProject.id) {
          const updatedProj = {
            ...p,
            spentToDate: newTotalSpend,
            updates: [updateObj, ...p.updates],
          };
          if (selectedProjectForView?.id === p.id) {
            setSelectedProjectForView(updatedProj);
          }
          return updatedProj;
        }
        return p;
      })
    );

    // Reset Form
    setUpTitleEn('');
    setUpTitleYo('');
    setUpDescEn('');
    setUpDescYo('');
    setUpMilestoneEn('');
    setUpMilestoneYo('');
    setUpAmountSpent('');
    setUpImage('');
    setUpOverrunNote('');
    setUpOverrunError('');
    setUpdatingProject(null);
  };

  // Handle FR-PRJ-05: Submit Scholarship Application
  const handleScholarshipApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedScholarship) return;

    const newApp: ScholarshipApplication = {
      id: `app-${Date.now()}`,
      scholarshipId: selectedScholarship.id,
      scholarshipTitle: selectedScholarship.title[language],
      applicantName: applicantName || user?.name || 'Academic Applicant',
      applicantEmail: applicantEmail || user?.email || 'applicant@ikorodu.ng',
      institution: applicantInstitution,
      gpa: applicantGpa,
      quarter: applicantQuarter,
      appliedDate: new Date().toISOString().split('T')[0],
      status: 'pending',
    };

    setScholarshipApplicationsList((prev) => [newApp, ...prev]);
    setScholarshipSubmitted(true);
    setTimeout(() => {
      setScholarshipSubmitted(false);
      setSelectedScholarship(null);
      setApplicantInstitution('');
      setApplicantGpa('');
      setApplicantStatement('');
    }, 3000);
  };

  // Handle FR-PRJ-05: Review Scholarship Application (Officer)
  const handleUpdateAppStatus = (appId: string, newStatus: 'pending' | 'under_review' | 'awarded' | 'rejected') => {
    setScholarshipApplicationsList((prev) =>
      prev.map((a) =>
        a.id === appId
          ? {
              ...a,
              status: newStatus,
              amountAwarded:
                newStatus === 'awarded'
                  ? Number(awardAmountInput) || 500000
                  : a.amountAwarded,
              reviewNotes: reviewNotesInput || a.reviewNotes,
            }
          : a
      )
    );
    setReviewingApp(null);
  };

  // Filter projects (FR-PRJ-04)
  const filteredProjects = projectsList.filter((p) => {
    const matchesStatus = projectStatusFilter === 'all' || p.status === projectStatusFilter;
    const query = projectSearch.toLowerCase();
    const matchesSearch =
      !query ||
      p.title.en.toLowerCase().includes(query) ||
      p.title.yo.toLowerCase().includes(query) ||
      p.location.en.toLowerCase().includes(query) ||
      p.location.yo.toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="flex flex-col">
      {/* Hero Banner */}
      <section className="relative min-h-[40vh] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=800&w=1600"
            alt={t('dev.title')}
            className="h-full w-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-secondary/85 via-secondary/65 to-background" />
        </div>
        <div className="absolute right-0 top-0 h-full w-2 bg-kente opacity-60" />

        <div className="container relative z-10 mx-auto flex min-h-[40vh] flex-col justify-end px-4 pb-12 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Badge className="mb-4 w-fit border-gold/40 bg-gold/10 text-gold backdrop-blur-sm">
                <HandHeart className="mr-1.5 h-3.5 w-3.5" />
                {language === 'en' ? 'Development Union & Transparency Hub' : 'Egbe Àgbàlàgbe & Pẹpẹ Aṣojú'}
              </Badge>
              <h1 className="font-display text-4xl font-bold tracking-tight text-secondary-foreground sm:text-5xl lg:text-6xl">
                {t('dev.title')}
              </h1>
              <p className="mt-4 max-w-2xl text-lg text-secondary-foreground/85">{t('dev.subtitle')}</p>
            </div>

            {/* Officer Mode Banner Toggle */}
            <div className="rounded-xl border border-gold/40 bg-background/80 p-4 backdrop-blur-md shadow-lg max-w-xs">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-gold" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider">Union Officer Mode</p>
                    <p className="text-[11px] text-muted-foreground">
                      {isOfficer ? 'Officer Controls Active' : 'Public Viewer Mode'}
                    </p>
                  </div>
                </div>
                {!isUserOfficer && (
                  <Button
                    size="sm"
                    variant={officerOverride ? 'default' : 'outline'}
                    className="text-xs h-8"
                    onClick={() => setOfficerOverride(!officerOverride)}
                  >
                    {officerOverride ? 'Switch to Member' : 'Test as Officer'}
                  </Button>
                )}
              </div>
            </div>
          </div>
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
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold">{t('dev.campaigns.title')}</h2>
                <p className="text-sm text-muted-foreground">
                  {language === 'en'
                    ? 'Pay annual indigene dues or contribute to critical development funds in NGN, USD, GBP, or EUR.'
                    : 'San owó ọdún rẹ tàbí ṣàtìlẹ́yìn fún iṣẹ́ àgbègbè ní NGN, USD, GBP, tàbí EUR.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {activeCampaignList.map((campaign) => {
                const percent = Math.min(Math.round((campaign.raisedAmount / campaign.targetAmount) * 100), 100);
                const linkedProject = projectsList.find((p) => p.id === campaign.linkedProjectId);

                return (
                  <Card
                    key={campaign.id}
                    className="group overflow-hidden border-border/60 shadow-md transition-all hover:border-gold/40 hover:shadow-xl flex flex-col justify-between"
                  >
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

                      {/* FR-PRJ-03: Linked Project Indicator */}
                      {linkedProject && (
                        <div className="mt-4 rounded-lg border border-gold/30 bg-gold/5 p-3 text-xs space-y-1">
                          <div className="flex items-center justify-between text-gold font-semibold">
                            <span className="flex items-center gap-1">
                              <Building2 className="h-3.5 w-3.5" />
                              FR-PRJ-03 Linked Project
                            </span>
                            <Badge variant="outline" className="text-[10px] border-gold/40">
                              {Math.min(Math.round((linkedProject.spentToDate / linkedProject.budget) * 100), 100)}% Complete
                            </Badge>
                          </div>
                          <p className="font-bold text-foreground truncate">{linkedProject.title[language]}</p>
                          <p className="text-muted-foreground text-[11px]">
                            Budget: <strong>{formatCurrency(linkedProject.budget)}</strong> | Spent: <strong>{formatCurrency(linkedProject.spentToDate)}</strong>
                          </p>
                          <Button
                            variant="link"
                            className="p-0 h-auto text-xs text-primary font-semibold flex items-center gap-1 mt-1"
                            onClick={() => {
                              setSelectedProjectForView(linkedProject);
                              setActiveTab('projects');
                            }}
                          >
                            Track Project Milestones & Progress <ChevronRight className="h-3 w-3" />
                          </Button>
                        </div>
                      )}

                      {/* Financial Progress */}
                      <div className="mt-6 space-y-2">
                        <div className="flex justify-between text-xs font-medium">
                          <span>
                            {t('dev.campaigns.raised')}:{' '}
                            <strong className="text-primary">{formatCurrency(campaign.raisedAmount, campaign.currency)}</strong>
                          </span>
                          <span>{percent}%</span>
                        </div>
                        <Progress value={percent} className="h-2 bg-muted" />
                        <div className="flex justify-between text-xs text-muted-foreground pt-1">
                          <span>
                            {t('dev.campaigns.target')}: {formatCurrency(campaign.targetAmount, campaign.currency)}
                          </span>
                          <span>
                            {campaign.donorsCount} {t('dev.campaigns.donors')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 pt-0 border-t border-border/40 flex items-center justify-between">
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
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* TAB 2: PROJECT TRANSPARENCY (FR-PRJ-01, FR-PRJ-02, FR-PRJ-03, FR-PRJ-04) */}
          <TabsContent value="projects" className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold">{t('dev.projects.title')}</h2>
                <p className="text-sm text-muted-foreground">
                  FR-PRJ-04: Real-time transparency tracking budgets versus spend-to-date, percent complete, and milestone updates.
                </p>
              </div>

              {/* FR-PRJ-01: Union Officer Create Project Trigger */}
              {isOfficer && (
                <Button
                  onClick={() => setIsCreateProjectOpen(true)}
                  className="bg-gradient-to-r from-primary to-gold text-primary-foreground shadow-md flex items-center gap-2"
                >
                  <PlusCircle className="h-4 w-4" />
                  Create New Development Project (FR-PRJ-01)
                </Button>
              )}
            </div>

            {/* Filter and Search Bar */}
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-card p-4 rounded-xl border border-border/60 shadow-sm">
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search project title or quarter..."
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  className="pl-9 h-9 text-xs"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
                <Select value={projectStatusFilter} onValueChange={setProjectStatusFilter}>
                  <SelectTrigger className="h-9 text-xs w-full sm:w-44">
                    <SelectValue placeholder="Status Filter" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Projects</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="planned">Planned</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Projects Display Grid / Cards */}
            <div className="space-y-8">
              {filteredProjects.length === 0 ? (
                <Card className="p-12 text-center text-muted-foreground space-y-2">
                  <Building2 className="mx-auto h-12 w-12 text-muted-foreground/60" />
                  <p className="font-medium">No development projects found matching your filter criteria.</p>
                </Card>
              ) : (
                filteredProjects.map((project) => {
                  const percentSpent = Math.min(Math.round((project.spentToDate / project.budget) * 100), 100);
                  const remainingBudget = Math.max(0, project.budget - project.spentToDate);
                  const linkedCampaign = activeCampaignList.find((c) => c.id === project.linkedCampaignId);

                  return (
                    <Card key={project.id} className="overflow-hidden border-border/60 shadow-lg">
                      <div className="grid grid-cols-1 lg:grid-cols-12">
                        {/* Project Header Image & Status Badge */}
                        <div className="relative aspect-video lg:aspect-auto lg:col-span-5 overflow-hidden">
                          <img
                            src={project.image}
                            alt={project.title[language]}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                          <div className="absolute top-3 left-3 flex items-center gap-2">
                            <Badge className="bg-secondary/90 text-secondary-foreground">
                              {project.status === 'in_progress' ? 'IN PROGRESS' : project.status.toUpperCase()}
                            </Badge>
                            <Badge className="bg-gold/90 text-primary font-mono text-[10px]">
                              {percentSpent}% COMPLETE
                            </Badge>
                          </div>
                        </div>

                        {/* Project Details */}
                        <div className="p-6 lg:col-span-7 flex flex-col justify-between">
                          <div>
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <h3 className="font-display text-xl font-bold">{project.title[language]}</h3>
                                <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                                  <span className="flex items-center gap-1 text-gold font-medium">
                                    <MapPin className="h-3.5 w-3.5" />
                                    {project.location[language]}
                                  </span>
                                  <span>•</span>
                                  <span className="flex items-center gap-1">
                                    <Calendar className="h-3.5 w-3.5" />
                                    Start Date: {project.startDate}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-primary/40 text-primary text-xs flex items-center gap-1.5 hover:bg-primary/10"
                                  onClick={() => setSelectedProjectForView(project)}
                                >
                                  <Eye className="h-3.5 w-3.5 text-primary" />
                                  Open Project Details
                                </Button>
                                {isOfficer && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-gold/50 text-xs flex items-center gap-1.5 hover:bg-gold/10"
                                    onClick={() => setUpdatingProject(project)}
                                  >
                                    <PlusCircle className="h-3.5 w-3.5 text-gold" />
                                    Post Progress Update (FR-PRJ-02)
                                  </Button>
                                )}
                              </div>
                            </div>

                            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                              {project.description[language]}
                            </p>

                            {/* FR-PRJ-03: Linked Campaign Banner */}
                            {linkedCampaign && (
                              <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs flex items-center justify-between gap-2">
                                <div className="space-y-0.5">
                                  <span className="font-bold text-primary flex items-center gap-1 text-[11px]">
                                    <CreditCard className="h-3.5 w-3.5" />
                                    Funded by Campaign (FR-PRJ-03): {linkedCampaign.title[language]}
                                  </span>
                                  <p className="text-muted-foreground">
                                    Raised: <strong>{formatCurrency(linkedCampaign.raisedAmount, linkedCampaign.currency)}</strong> of {formatCurrency(linkedCampaign.targetAmount, linkedCampaign.currency)} target ({linkedCampaign.donorsCount} donors)
                                  </p>
                                </div>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-xs h-7 border-primary/30 text-primary"
                                  onClick={() => {
                                    setCheckoutCampaign(linkedCampaign);
                                    setPayAmount(25000);
                                  }}
                                >
                                  Donate
                                </Button>
                              </div>
                            )}

                            {/* FR-PRJ-04: Public Transparency Metrics (Budget vs Spent vs Remaining & Percent Complete) */}
                            <div className="mt-6 grid grid-cols-3 gap-3 rounded-xl border border-border/60 bg-muted/30 p-4">
                              <div>
                                <p className="text-[11px] text-muted-foreground uppercase font-semibold">Total Budget</p>
                                <p className="font-display text-base sm:text-lg font-bold text-primary">
                                  {formatCurrency(project.budget)}
                                </p>
                              </div>
                              <div>
                                <p className="text-[11px] text-muted-foreground uppercase font-semibold">Spent to Date</p>
                                <p className="font-display text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400">
                                  {formatCurrency(project.spentToDate)}
                                </p>
                              </div>
                              <div>
                                <p className="text-[11px] text-muted-foreground uppercase font-semibold">Remaining</p>
                                <p className="font-display text-base sm:text-lg font-bold text-amber-600 dark:text-amber-400">
                                  {formatCurrency(remainingBudget)}
                                </p>
                              </div>
                            </div>

                            <div className="mt-4 space-y-1.5">
                              <div className="flex justify-between text-xs font-semibold">
                                <span>Project Percent Complete / Financial Execution</span>
                                <span className="text-primary font-mono">{percentSpent}%</span>
                              </div>
                              <Progress value={percentSpent} className="h-2.5 bg-muted" />
                            </div>
                          </div>

                          {/* FR-PRJ-02: Project Milestone Photo & Spend Log */}
                          <div className="mt-6 border-t border-border/40 pt-4">
                            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-primary mb-3 flex items-center justify-between">
                              <span>Milestone Updates & Expenditure Log ({project.updates.length})</span>
                              {isOfficer && (
                                <span className="text-[10px] text-amber-600 font-normal">
                                  FR-PRJ-02 Officer Posting Enabled
                                </span>
                              )}
                            </h4>

                            {project.updates.length === 0 ? (
                              <p className="text-xs text-muted-foreground italic">
                                No milestone updates posted yet.
                              </p>
                            ) : (
                              <div className="space-y-3">
                                {project.updates.map((update) => (
                                  <div
                                    key={update.id}
                                    className="rounded-lg border border-border/40 p-3 bg-card text-xs hover:border-gold/30 transition-colors"
                                  >
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 font-semibold">
                                      <span className="text-foreground text-sm">{update.title[language]}</span>
                                      <span className="text-muted-foreground text-[11px]">{update.date}</span>
                                    </div>
                                    <p className="mt-1 text-muted-foreground text-xs leading-relaxed">
                                      {update.description[language]}
                                    </p>

                                    {update.image && (
                                      <div className="mt-2 rounded-md overflow-hidden aspect-video max-h-40 border">
                                        <img
                                          src={update.image}
                                          alt={update.title[language]}
                                          className="h-full w-full object-cover"
                                          loading="lazy"
                                        />
                                      </div>
                                    )}

                                    {update.overrunNote && (
                                      <div className="mt-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-2 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-1.5">
                                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                                        <div>
                                          <span className="font-bold">Budget Overrun Explanation Note: </span>
                                          <span>{update.overrunNote}</span>
                                        </div>
                                      </div>
                                    )}

                                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1 border-t border-border/30 text-muted-foreground">
                                      <Badge variant="outline" className="border-gold/40 text-gold text-[10px]">
                                        Milestone: {update.milestone[language]}
                                      </Badge>
                                      <span>
                                        Amount Spent: <strong>{formatCurrency(update.amountSpent)}</strong>
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })
              )}
            </div>
          </TabsContent>

          {/* TAB 3: SCHOLARSHIPS (FR-PRJ-05) */}
          <TabsContent value="scholarships" className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold">{t('dev.scholarship.title')}</h2>
                <p className="text-sm text-muted-foreground">
                  FR-PRJ-05: Scholarship funds support application, officer review, and public award records.
                </p>
              </div>
            </div>

            {/* Section 1: Active Scholarship Funds */}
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

            {/* Section 2: Officer Scholarship Application Review Panel (FR-PRJ-05) */}
            {isOfficer && (
              <Card className="border-gold/40 shadow-lg p-6 bg-card space-y-4">
                <div className="flex items-center justify-between border-b border-border/60 pb-3">
                  <div className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-gold" />
                    <h3 className="font-display text-lg font-bold">
                      Union Officer Scholarship Review Panel (FR-PRJ-05)
                    </h3>
                  </div>
                  <Badge variant="outline" className="border-gold text-gold text-xs">
                    {scholarshipApplicationsList.length} Applications Total
                  </Badge>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-muted/50 uppercase text-muted-foreground font-semibold">
                      <tr>
                        <th className="p-3">Applicant Name</th>
                        <th className="p-3">Quarter</th>
                        <th className="p-3">Institution & CGPA</th>
                        <th className="p-3">Scholarship Grant</th>
                        <th className="p-3">Date</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Officer Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40">
                      {scholarshipApplicationsList.map((app) => (
                        <tr key={app.id} className="hover:bg-muted/20">
                          <td className="p-3 font-bold text-foreground">
                            {app.applicantName}
                            <p className="text-[10px] text-muted-foreground font-normal">{app.applicantEmail}</p>
                          </td>
                          <td className="p-3">{app.quarter}</td>
                          <td className="p-3">
                            <p className="font-semibold">{app.institution}</p>
                            <p className="text-[10px] text-muted-foreground">CGPA: {app.gpa}</p>
                          </td>
                          <td className="p-3 truncate max-w-[200px]">{app.scholarshipTitle}</td>
                          <td className="p-3">{app.appliedDate}</td>
                          <td className="p-3">
                            {app.status === 'awarded' && (
                              <Badge className="bg-emerald-600 text-white text-[10px]">AWARDED</Badge>
                            )}
                            {app.status === 'under_review' && (
                              <Badge variant="outline" className="border-amber-500 text-amber-700 bg-amber-50 text-[10px]">
                                UNDER REVIEW
                              </Badge>
                            )}
                            {app.status === 'pending' && (
                              <Badge variant="secondary" className="text-[10px]">
                                PENDING
                              </Badge>
                            )}
                            {app.status === 'rejected' && (
                              <Badge variant="destructive" className="text-[10px]">
                                REJECTED
                              </Badge>
                            )}
                          </td>
                          <td className="p-3 text-right space-x-1">
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-[10px] h-7"
                              onClick={() => setReviewingApp(app)}
                            >
                              Review / Award
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {/* Section 3: Public Awarded Scholarships Records (FR-PRJ-05) */}
            <Card className="border-border/60 shadow-md p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  <h3 className="font-display text-lg font-bold">
                    Public Scholarship Award Records & Transparency Log
                  </h3>
                </div>
                <Badge variant="outline" className="border-emerald-500 text-emerald-600 text-xs">
                  Public Verified Ledger
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {scholarshipApplicationsList
                  .filter((a) => a.status === 'awarded')
                  .map((award) => (
                    <div
                      key={award.id}
                      className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <Badge className="bg-emerald-600 text-white text-[10px]">VERIFIED AWARD</Badge>
                        <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                          {formatCurrency(award.amountAwarded || 500000)}
                        </span>
                      </div>
                      <h4 className="font-display text-base font-bold text-foreground">{award.applicantName}</h4>
                      <p className="text-xs text-muted-foreground">{award.scholarshipTitle}</p>
                      <div className="text-[11px] text-muted-foreground space-y-0.5 pt-1 border-t border-emerald-500/20">
                        <p><strong>Quarter:</strong> {award.quarter}</p>
                        <p><strong>Institution:</strong> {award.institution}</p>
                        <p><strong>Awarded On:</strong> {award.appliedDate}</p>
                      </div>
                    </div>
                  ))}
              </div>
            </Card>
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

      {/* MODAL 0: Open Project Details View (US-17) */}
      {selectedProjectForView && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <Card className="relative w-full max-w-3xl border-gold/40 shadow-2xl p-6 bg-card my-8 max-h-[90vh] overflow-y-auto space-y-6">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
              onClick={() => setSelectedProjectForView(null)}
            >
              <X className="h-5 w-5" />
            </Button>

            <div className="space-y-2 pr-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-secondary text-secondary-foreground">
                  {selectedProjectForView.status === 'in_progress' ? 'IN PROGRESS' : selectedProjectForView.status.toUpperCase()}
                </Badge>
                <Badge className="bg-gold/20 text-gold border-gold/30 font-mono text-xs">
                  {Math.min(Math.round((selectedProjectForView.spentToDate / selectedProjectForView.budget) * 100), 100)}% COMPLETE
                </Badge>
              </div>

              <h2 className="font-display text-2xl font-bold">{selectedProjectForView.title[language]}</h2>
              <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1 text-gold font-medium">
                  <MapPin className="h-3.5 w-3.5" />
                  {selectedProjectForView.location[language]}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Start Date: {selectedProjectForView.startDate}
                </span>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-muted-foreground">
              {selectedProjectForView.description[language]}
            </p>

            {/* Main Project Photo */}
            {selectedProjectForView.image && (
              <div className="relative aspect-video rounded-xl overflow-hidden border border-border/60">
                <img
                  src={selectedProjectForView.image}
                  alt={selectedProjectForView.title[language]}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            {/* Financial Overview Cards: Budget, Spent to Date, Percent Complete */}
            <div className="grid grid-cols-3 gap-4 rounded-xl border border-border/60 bg-muted/30 p-4">
              <div>
                <p className="text-xs text-muted-foreground uppercase font-semibold">Total Budget</p>
                <p className="font-display text-base sm:text-lg font-bold text-primary">
                  {formatCurrency(selectedProjectForView.budget)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase font-semibold">Spent to Date</p>
                <p className="font-display text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(selectedProjectForView.spentToDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase font-semibold">Percent Complete</p>
                <p className="font-display text-base sm:text-lg font-bold text-gold">
                  {Math.min(Math.round((selectedProjectForView.spentToDate / selectedProjectForView.budget) * 100), 100)}%
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span>Progress Execution vs Budget</span>
                <span className="text-primary font-mono">
                  {Math.min(Math.round((selectedProjectForView.spentToDate / selectedProjectForView.budget) * 100), 100)}%
                </span>
              </div>
              <Progress
                value={Math.min(Math.round((selectedProjectForView.spentToDate / selectedProjectForView.budget) * 100), 100)}
                className="h-2.5 bg-muted"
              />
            </div>

            {/* Photos & Update Gallery */}
            <div className="border-t border-border/60 pt-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold">
                  Project Milestone Photos & Dated Updates ({selectedProjectForView.updates.length})
                </h3>
                {isOfficer && (
                  <Button
                    size="sm"
                    className="bg-gold/20 text-gold hover:bg-gold/30 border border-gold/40 text-xs flex items-center gap-1.5"
                    onClick={() => {
                      setUpOverrunNote('');
                      setUpOverrunError('');
                      setUpdatingProject(selectedProjectForView);
                    }}
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    Post Update (FR-PRJ-02)
                  </Button>
                )}
              </div>

              {selectedProjectForView.updates.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">No progress updates posted yet for this project.</p>
              ) : (
                <div className="space-y-4">
                  {selectedProjectForView.updates.map((update) => (
                    <div key={update.id} className="rounded-xl border border-border/60 p-4 bg-card text-xs space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 font-semibold">
                        <span className="text-foreground text-sm">{update.title[language]}</span>
                        <Badge variant="outline" className="w-fit text-[11px] text-muted-foreground">
                          {update.date}
                        </Badge>
                      </div>

                      <p className="text-muted-foreground leading-relaxed">{update.description[language]}</p>

                      {update.image && (
                        <div className="rounded-lg overflow-hidden aspect-video max-h-56 border">
                          <img
                            src={update.image}
                            alt={update.title[language]}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}

                      {update.overrunNote && (
                        <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-1.5">
                          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                          <div>
                            <span className="font-bold">Budget Overrun Explanation Note: </span>
                            <span>{update.overrunNote}</span>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-border/40 text-muted-foreground">
                        <Badge variant="outline" className="border-gold/40 text-gold text-[10px]">
                          Milestone: {update.milestone[language]}
                        </Badge>
                        <span>
                          Expenditure Logged: <strong>{formatCurrency(update.amountSpent)}</strong>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* MODAL 1: Create New Development Project (FR-PRJ-01) */}
      {isCreateProjectOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <Card className="relative w-full max-w-2xl border-gold/40 shadow-2xl p-6 bg-card my-8">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
              onClick={() => setIsCreateProjectOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>

            <div className="flex items-center gap-2 mb-4">
              <Building2 className="h-5 w-5 text-gold" />
              <h3 className="font-display text-xl font-bold">Create New Development Project (FR-PRJ-01)</h3>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="pTitleEn">Project Title (English)</Label>
                  <Input
                    id="pTitleEn"
                    required
                    value={newProjTitleEn}
                    onChange={(e) => setNewProjTitleEn(e.target.value)}
                    placeholder="e.g. Aga Solar Borehole Project"
                  />
                </div>
                <div>
                  <Label htmlFor="pTitleYo">Project Title (Yoruba)</Label>
                  <Input
                    id="pTitleYo"
                    value={newProjTitleYo}
                    onChange={(e) => setNewProjTitleYo(e.target.value)}
                    placeholder="e.g. Iṣẹ́ Omi Solar ní Iremo"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="pDescEn">Description (English)</Label>
                  <Textarea
                    id="pDescEn"
                    required
                    rows={2}
                    value={newProjDescEn}
                    onChange={(e) => setNewProjDescEn(e.target.value)}
                    placeholder="Detailed scope of project..."
                  />
                </div>
                <div>
                  <Label htmlFor="pDescYo">Description (Yoruba)</Label>
                  <Textarea
                    id="pDescYo"
                    rows={2}
                    value={newProjDescYo}
                    onChange={(e) => setNewProjDescYo(e.target.value)}
                    placeholder="Àkọọ́lẹ̀ iṣẹ́ ní èdè Yorùbá..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="pBudget">Budget (NGN)</Label>
                  <Input
                    id="pBudget"
                    type="number"
                    required
                    value={newProjBudget}
                    onChange={(e) => setNewProjBudget(e.target.value)}
                    placeholder="15000000"
                  />
                </div>
                <div>
                  <Label htmlFor="pLocEn">Location</Label>
                  <Input
                    id="pLocEn"
                    required
                    value={newProjLocationEn}
                    onChange={(e) => setNewProjLocationEn(e.target.value)}
                    placeholder="Aga Quarter, Ikorodu"
                  />
                </div>
                <div>
                  <Label htmlFor="pStart">Start Date</Label>
                  <Input
                    id="pStart"
                    type="date"
                    required
                    value={newProjStartDate}
                    onChange={(e) => setNewProjStartDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="pStatus">Project Status</Label>
                  <Select value={newProjStatus} onValueChange={(v: any) => setNewProjStatus(v)}>
                    <SelectTrigger id="pStatus">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="planned">Planned</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="pCampaign">Link to Campaign (FR-PRJ-03)</Label>
                  <Select value={newProjLinkedCampaignId} onValueChange={setNewProjLinkedCampaignId}>
                    <SelectTrigger id="pCampaign">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">-- No Linked Campaign --</SelectItem>
                      {activeCampaignList.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.title[language]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="pImage">Header Photo URL</Label>
                <Input
                  id="pImage"
                  placeholder="https://images.pexels.com/..."
                  value={newProjImage}
                  onChange={(e) => setNewProjImage(e.target.value)}
                />
              </div>

              <Button type="submit" className="w-full bg-gradient-to-r from-primary to-gold">
                Create & Publish Project
              </Button>
            </form>
          </Card>
        </div>
      )}

      {/* MODAL 2: Post Project Progress Update (FR-PRJ-02 & US-18) */}
      {updatingProject && (() => {
        const addedSpendNum = Number(upAmountSpent) || 0;
        const newTotalSpendCalc = updatingProject.spentToDate + addedSpendNum;
        const isBudgetExceededCalc = newTotalSpendCalc > updatingProject.budget;
        const excessAmountCalc = newTotalSpendCalc - updatingProject.budget;

        return (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
            <Card className="relative w-full max-w-lg border-gold/40 shadow-2xl p-6 bg-card my-8 space-y-4">
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                onClick={() => {
                  setUpdatingProject(null);
                  setUpOverrunError('');
                }}
              >
                <X className="h-5 w-5" />
              </Button>

              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="h-5 w-5 text-gold" />
                <h3 className="font-display text-xl font-bold">Post Milestone Progress Update (FR-PRJ-02 & US-18)</h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Target Project: <strong>{updatingProject.title[language]}</strong> (Budget: {formatCurrency(updatingProject.budget)} | Spent: {formatCurrency(updatingProject.spentToDate)})
              </p>

              {/* US-18 Overrun Warning Banner */}
              {isBudgetExceededCalc && (
                <div className="rounded-xl border border-amber-500/50 bg-amber-500/10 p-4 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-amber-800 dark:text-amber-300">
                    <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                    <span>Warning: Total Spend Exceeds Project Budget!</span>
                  </div>
                  <p className="leading-relaxed">
                    Current spent to date: <strong>{formatCurrency(updatingProject.spentToDate)}</strong>. Adding <strong>{formatCurrency(addedSpendNum)}</strong> will bring total spend to <strong>{formatCurrency(newTotalSpendCalc)}</strong>, exceeding the project budget of <strong>{formatCurrency(updatingProject.budget)}</strong> by <strong>{formatCurrency(excessAmountCalc)}</strong>.
                  </p>
                  <p className="font-semibold text-amber-800 dark:text-amber-300 pt-1">
                    An overrun note explaining why spend exceeds budget is required before saving.
                  </p>
                </div>
              )}

              <form onSubmit={handlePostUpdate} className="space-y-4">
                <div>
                  <Label htmlFor="uTitle">Update Title (English)</Label>
                  <Input
                    id="uTitle"
                    required
                    value={upTitleEn}
                    onChange={(e) => setUpTitleEn(e.target.value)}
                    placeholder="e.g. Drilling Phase Completed & Tank Mounted"
                  />
                </div>

                <div>
                  <Label htmlFor="uDesc">Update Description</Label>
                  <Textarea
                    id="uDesc"
                    required
                    rows={2}
                    value={upDescEn}
                    onChange={(e) => setUpDescEn(e.target.value)}
                    placeholder="Describe progress, materials delivered, or labor performed..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="uMile">Milestone Name</Label>
                    <Input
                      id="uMile"
                      required
                      value={upMilestoneEn}
                      onChange={(e) => setUpMilestoneEn(e.target.value)}
                      placeholder="e.g. Phase 2: Drilling"
                    />
                  </div>
                  <div>
                    <Label htmlFor="uSpend">Additional Amount Spent (NGN)</Label>
                    <Input
                      id="uSpend"
                      type="number"
                      required
                      value={upAmountSpent}
                      onChange={(e) => {
                        setUpAmountSpent(e.target.value);
                        setUpOverrunError('');
                      }}
                      placeholder="2500000"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="uDate">Update Date</Label>
                    <Input
                      id="uDate"
                      type="date"
                      required
                      value={upDate}
                      onChange={(e) => setUpDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="uImg">Photo Log URL</Label>
                    <Input
                      id="uImg"
                      placeholder="https://..."
                      value={upImage}
                      onChange={(e) => setUpImage(e.target.value)}
                    />
                  </div>
                </div>

                {/* US-18 Overrun Explanation Note Field */}
                {isBudgetExceededCalc && (
                  <div className="space-y-1 pt-1">
                    <Label htmlFor="uOverrunNote" className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-300">
                      <AlertCircle className="h-4 w-4 text-amber-600" />
                      Budget Overrun Explanation Note <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                      id="uOverrunNote"
                      required
                      rows={2}
                      value={upOverrunNote}
                      onChange={(e) => {
                        setUpOverrunNote(e.target.value);
                        if (e.target.value.trim()) setUpOverrunError('');
                      }}
                      placeholder="Required: Explain why total spend exceeds the project budget (e.g. unexpected ground conditions, material inflation)..."
                      className={upOverrunError ? 'border-destructive' : 'border-amber-500/60'}
                    />
                    {upOverrunError && (
                      <p className="text-[11px] font-semibold text-destructive">{upOverrunError}</p>
                    )}
                  </div>
                )}

                <Button type="submit" className="w-full bg-primary text-primary-foreground">
                  Submit Progress Update & Recalculate Spend
                </Button>
              </form>
            </Card>
          </div>
        );
      })()}

      {/* MODAL 3: Online Payment Checkout (Paystack / Flutterwave) */}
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

      {/* MODAL 4: Scholarship Application Form (FR-PRJ-05) */}
      {selectedScholarship && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <Card className="relative w-full max-w-lg border-gold/40 shadow-2xl p-6 bg-card my-8">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
              onClick={() => setSelectedScholarship(null)}
            >
              <X className="h-5 w-5" />
            </Button>

            <h3 className="font-display text-xl font-bold mb-1">{selectedScholarship.title[language]}</h3>
            <p className="text-xs text-muted-foreground mb-4">
              Award Amount: <strong>{formatCurrency(selectedScholarship.amountPerAward)}</strong>
            </p>

            {scholarshipSubmitted ? (
              <div className="space-y-4 text-center py-6">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
                <h4 className="font-display text-lg font-bold">Scholarship Application Transmitted</h4>
                <p className="text-xs text-muted-foreground">
                  Your application has been logged and routed to Union Officers for academic verification.
                </p>
              </div>
            ) : (
              <form onSubmit={handleScholarshipApply} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="schName">Full Name</Label>
                    <Input
                      id="schName"
                      required
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="Oluwaseun Adebayo"
                    />
                  </div>
                  <div>
                    <Label htmlFor="schEmail">Email Address</Label>
                    <Input
                      id="schEmail"
                      type="email"
                      required
                      value={applicantEmail}
                      onChange={(e) => setApplicantEmail(e.target.value)}
                      placeholder="student@university.edu.ng"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="schQuarter">Quarter of Origin</Label>
                    <Select value={applicantQuarter} onValueChange={setApplicantQuarter}>
                      <SelectTrigger id="schQuarter">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Aga Quarter">Aga Quarter</SelectItem>
                        <SelectItem value="Moore Quarter">Moore Quarter</SelectItem>
                        <SelectItem value="Ilode Quarter">Ilode Quarter</SelectItem>
                        <SelectItem value="Okerewe Quarter">Okerewe Quarter</SelectItem>
                        <SelectItem value="Egbedi Quarter">Egbedi Quarter</SelectItem>
                        <SelectItem value="Modakeke Quarter">Modakeke Quarter</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="schGpa">Current CGPA / Grade</Label>
                    <Input
                      id="schGpa"
                      required
                      value={applicantGpa}
                      onChange={(e) => setApplicantGpa(e.target.value)}
                      placeholder="e.g. 4.65 / 5.00"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="schInst">Institution / University</Label>
                  <Input
                    id="schInst"
                    required
                    value={applicantInstitution}
                    onChange={(e) => setApplicantInstitution(e.target.value)}
                    placeholder="Lagos State University (LASU), Ikorodu Campus"
                  />
                </div>

                <div>
                  <Label htmlFor="schStmt">Brief Personal Statement / Academic Purpose</Label>
                  <Textarea
                    id="schStmt"
                    rows={2}
                    value={applicantStatement}
                    onChange={(e) => setApplicantStatement(e.target.value)}
                    placeholder="State how this grant will support your studies..."
                  />
                </div>

                <Button type="submit" className="w-full bg-primary text-primary-foreground">
                  Submit Application for Officer Review
                </Button>
              </form>
            )}
          </Card>
        </div>
      )}

      {/* MODAL 5: Officer Review & Award Scholarship Modal (FR-PRJ-05) */}
      {reviewingApp && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <Card className="relative w-full max-w-md border-gold/40 shadow-2xl p-6 bg-card space-y-4">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
              onClick={() => setReviewingApp(null)}
            >
              <X className="h-5 w-5" />
            </Button>

            <h3 className="font-display text-lg font-bold">Review Application (FR-PRJ-05)</h3>
            <div className="text-xs space-y-1 bg-muted/30 p-3 rounded-lg border">
              <p><strong>Applicant:</strong> {reviewingApp.applicantName}</p>
              <p><strong>Quarter:</strong> {reviewingApp.quarter}</p>
              <p><strong>Institution:</strong> {reviewingApp.institution}</p>
              <p><strong>CGPA:</strong> {reviewingApp.gpa}</p>
              <p><strong>Scholarship:</strong> {reviewingApp.scholarshipTitle}</p>
            </div>

            <div>
              <Label htmlFor="awardAmt">Award Amount (NGN)</Label>
              <Input
                id="awardAmt"
                type="number"
                value={awardAmountInput}
                onChange={(e) => setAwardAmountInput(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="revNotes">Officer Decision Notes</Label>
              <Textarea
                id="revNotes"
                rows={2}
                value={reviewNotesInput}
                onChange={(e) => setReviewNotesInput(e.target.value)}
                placeholder="Notes on academic verification or endorsement..."
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <Button
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
                onClick={() => handleUpdateAppStatus(reviewingApp.id, 'awarded')}
              >
                Approve & Award Grant
              </Button>
              <Button
                variant="outline"
                className="flex-1 text-xs"
                onClick={() => handleUpdateAppStatus(reviewingApp.id, 'under_review')}
              >
                Under Review
              </Button>
              <Button
                variant="destructive"
                className="text-xs"
                onClick={() => handleUpdateAppStatus(reviewingApp.id, 'rejected')}
              >
                Reject
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
