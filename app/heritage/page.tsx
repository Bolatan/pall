'use client';
import {CmsRichText,CmsMediaGallery} from '@/components/cms-content-view';
import {SignedIn} from '@/components/signed-in';
import {HubWorkspace} from '@/components/hub-workspace';
import {LegacyPreview} from '@/components/legacy-preview';

import { HeroBackdrop } from '@/components/hero-backdrop';

import { ifeImages } from '@/lib/ife-theme';
import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Lock,
  Users,
  Globe,
  Sparkles,
  Plus,
  FileText,
  Image as ImageIcon,
  Music,
  Video,
  CheckCircle2,
  ShieldCheck,
  Tag,
  Calendar,
  User,
  Play,
  UploadCloud,
  Check,
  AlertCircle,
} from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { useLanguage } from '@/components/language-provider';
import { useAuth } from '@/components/auth-provider';
import Link from 'next/link';
import { useCommunity } from '@/components/community-provider';
import {
  HeritageItem,
  HeritageCategory,
  HeritageMediaType,
  HeritageConsentStatus,
  HeritageAccessLevel,
} from '@/lib/data';

export default function HeritagePage() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const {
    heritageItems,
    publishedHeritage,
    pendingHeritage,
    addHeritageItem,
    approveHeritageItem,
    rejectHeritageItem,
  } = useCommunity();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [langFilter, setLangFilter] = useState<string>('all');
  const [mediaFilter, setMediaFilter] = useState<string>('all');
  const [tagFilter, setTagFilter] = useState<string>('all');

  const [selectedItem, setSelectedItem] = useState<HeritageItem | null>(null);
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccessMsg, setSubmitSuccessMsg] = useState<string | null>(null);

  // Palace Admin Approval/Rejection State
  const [approvalModalItem, setApprovalModalItem] = useState<HeritageItem | null>(null);
  const [approvalVisibility, setApprovalVisibility] = useState<HeritageAccessLevel>('public');
  const [rejectionModalItem, setRejectionModalItem] = useState<HeritageItem | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // Form State for Submission (US-11)
  const [formCategory, setFormCategory] = useState<HeritageCategory>('oriki');
  const [formMediaType, setFormMediaType] = useState<HeritageMediaType>('audio');
  const [formTitleEn, setFormTitleEn] = useState('');
  const [formTitleYo, setFormTitleYo] = useState('');
  const [formDescEn, setFormDescEn] = useState('');
  const [formDescYo, setFormDescYo] = useState('');
  const [formTextContentEn, setFormTextContentEn] = useState('');
  const [formTextContentYo, setFormTextContentYo] = useState('');
  const [formLanguage, setFormLanguage] = useState<'Yoruba' | 'English' | 'Bilingual'>('Yoruba');
  const [formClan, setFormClan] = useState('');
  const [formConsentStatus, setFormConsentStatus] = useState<HeritageConsentStatus>('family_approved');
  const [formConsentGiver, setFormConsentGiver] = useState('');
  const [formConsentForm, setFormConsentForm] = useState('');
  const [formAccess, setFormAccess] = useState<HeritageAccessLevel>('public');
  const [formMediaUrl, setFormMediaUrl] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formTags, setFormTags] = useState('');

  const isPalaceAdmin = user && ['PALACE_ADMIN','SUPER_ADMIN','UNION_OFFICER'].includes(user.role);
  const isMember = user?.membershipStatus === 'APPROVED';

  // Items to display: For public visitors, published items. For Palace Admin, published items + pending section.
  const displayablePublishedItems = useMemo(() => {
    return publishedHeritage;
  }, [publishedHeritage]);

  // Extract unique tags from published items
  const allTags = useMemo(() => {
    const set = new Set<string>();
    publishedHeritage.forEach((h) => h.tags?.forEach((tag) => set.add(tag)));
    return Array.from(set);
  }, [publishedHeritage]);

  const filteredItems = useMemo(() => {
    return publishedHeritage.filter((h) => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        h.title.en.toLowerCase().includes(q) ||
        h.title.yo.toLowerCase().includes(q) ||
        h.description.en.toLowerCase().includes(q) ||
        h.description.yo.toLowerCase().includes(q) ||
        (h.textContent?.en && h.textContent.en.toLowerCase().includes(q)) ||
        (h.textContent?.yo && h.textContent.yo.toLowerCase().includes(q)) ||
        h.clan.en.toLowerCase().includes(q) ||
        h.clan.yo.toLowerCase().includes(q) ||
        h.contributor.toLowerCase().includes(q) ||
        h.tags.some((tag) => tag.toLowerCase().includes(q));

      const matchesCat = categoryFilter === 'all' || h.categoryKey === categoryFilter;
      const matchesLang =
        langFilter === 'all' ||
        (langFilter === 'Yoruba' && (h.language.en === 'Yoruba' || h.language.yo === 'Yorùbá')) ||
        (langFilter === 'English' && h.language.en === 'English') ||
        (langFilter === 'Bilingual' && h.language.en === 'Bilingual');
      const matchesMedia = mediaFilter === 'all' || h.mediaType === mediaFilter;
      const matchesTag = tagFilter === 'all' || h.tags.includes(tagFilter);

      return matchesSearch && matchesCat && matchesLang && matchesMedia && matchesTag;
    });
  }, [publishedHeritage, search, categoryFilter, langFilter, mediaFilter, tagFilter]);

  const getMediaIcon = (mediaType: HeritageMediaType) => {
    switch (mediaType) {
      case 'audio':
        return <Music className="h-3.5 w-3.5" />;
      case 'video':
        return <Video className="h-3.5 w-3.5" />;
      case 'image':
        return <ImageIcon className="h-3.5 w-3.5" />;
      case 'text':
      default:
        return <FileText className="h-3.5 w-3.5" />;
    }
  };

  const getAccessBadge = (access: HeritageAccessLevel) => {
    if (access === 'restricted') {
      return (
        <Badge className="bg-destructive/15 text-destructive border-destructive/20 flex items-center gap-1">
          <Lock className="h-3 w-3" />
          {t('heritage.restricted')}
        </Badge>
      );
    }
    if (access === 'members') {
      return (
        <Badge className="bg-primary/15 text-primary border-primary/20 flex items-center gap-1">
          <Users className="h-3 w-3" />
          {t('heritage.membersOnly')}
        </Badge>
      );
    }
    return (
      <Badge className="bg-success/15 text-success border-success/20 flex items-center gap-1">
        <Globe className="h-3 w-3" />
        {t('heritage.access.public')}
      </Badge>
    );
  };

  const getConsentBadge = (consent: HeritageConsentStatus) => {
    switch (consent) {
      case 'palace_approved':
        return (
          <Badge variant="outline" className="border-gold/50 bg-gold/10 text-gold flex items-center gap-1 text-[11px]">
            <ShieldCheck className="h-3 w-3" />
            {t('heritage.consent.palace_approved')}
          </Badge>
        );
      case 'family_approved':
        return (
          <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary flex items-center gap-1 text-[11px]">
            <CheckCircle2 className="h-3 w-3" />
            {t('heritage.consent.family_approved')}
          </Badge>
        );
      case 'contributor_approved':
      default:
        return (
          <Badge variant="outline" className="border-slate-300 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 flex items-center gap-1 text-[11px]">
            <CheckCircle2 className="h-3 w-3" />
            {t('heritage.consent.contributor_approved')}
          </Badge>
        );
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    // Basic fields validation
    if (!formTitleEn || !formTitleYo || !formDescEn || !formDescYo) {
      setSubmitError(language === 'en' ? 'Please fill in all required title and description fields.' : 'Jọwọ̀ kọ gbogbo àwọn orúkọ àti àlàyé mímọ́.');
      return;
    }

    // US-11 Consent Validation: "Given I upload audio or video, when I complete the metadata, then I must also record who gave consent and in what form. Given I submit without consent details, when I save, then submission is blocked with a message."
    if (!formConsentGiver.trim() || !formConsentForm.trim()) {
      setSubmitError(
        language === 'en'
          ? 'Submission blocked: You must record who gave consent and in what form (e.g. written, audio recorded, or verbal agreement).'
          : 'Ìbéèrè rẹ kò le lọ: O níláti kọ ẹni tí ó fi ìfọwọ́sí sílẹ̀ àti bi a ṣe gba ìfọwọ́sí rẹ̀.'
      );
      return;
    }

    const newCategoryBilingual = {
      oriki: { en: 'Oriki', yo: 'Oríkì' },
      proverb: { en: 'Proverb', yo: 'Òwe' },
      story: { en: 'Story', yo: 'Ìtàn' },
      festival: { en: 'Festival', yo: 'Àjọyọ̀' },
    }[formCategory];

    const newLangBilingual = {
      Yoruba: { en: 'Yoruba', yo: 'Yorùbá' },
      English: { en: 'English', yo: 'Èdè Gẹ̀ẹ́sì' },
      Bilingual: { en: 'Bilingual', yo: 'Èdè Méjì' },
    }[formLanguage];

    // Create item via provider (sets status: 'pending_review' and saves to state)
    addHeritageItem({
      type: newCategoryBilingual,
      categoryKey: formCategory,
      mediaType: formMediaType,
      title: { en: formTitleEn, yo: formTitleYo },
      description: { en: formDescEn, yo: formDescYo },
      textContent:
        formTextContentEn || formTextContentYo
          ? { en: formTextContentEn || formDescEn, yo: formTextContentYo || formDescYo }
          : undefined,
      audioUrl:
        formMediaType === 'audio'
          ? formMediaUrl || 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
          : undefined,
      videoUrl:
        formMediaType === 'video'
          ? formMediaUrl || 'https://www.youtube.com/embed/dQw4w9WgXcQ'
          : undefined,
      contributor: user?.name || 'Member Contributor',
      contributorId: user?.id,
      language: newLangBilingual,
      clan: { en: formClan || 'Ile-Ife Indigene', yo: formClan || 'Ọmọ Ile-Ife' },
      image:
        formImageUrl ||
        'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      access: formAccess,
      consentStatus: formConsentStatus,
      consentGiver: formConsentGiver.trim(),
      consentForm: formConsentForm.trim(),
      tags: formTags
        ? formTags.split(',').map((s) => s.trim()).filter(Boolean)
        : ['Heritage', 'UserSubmitted'],
    });

    setSubmitSuccessMsg(
      language === 'en'
        ? 'Submission saved successfully! Status is Pending Review and it will not be public until approved by Palace Admin.'
        : 'A ti gbà ìbéèrè rẹ! Ó ń dúró de àyẹ̀wò Láṣẹ Ilé Ọba kí ó tó jáde sí gbogbo ènìyàn.'
    );

    // Reset form
    setFormTitleEn('');
    setFormTitleYo('');
    setFormDescEn('');
    setFormDescYo('');
    setFormTextContentEn('');
    setFormTextContentYo('');
    setFormClan('');
    setFormConsentGiver('');
    setFormConsentForm('');
    setFormMediaUrl('');
    setFormImageUrl('');
    setFormTags('');

    setTimeout(() => {
      setIsSubmitOpen(false);
      setSubmitSuccessMsg(null);
    }, 2500);
  };

  const handleApproveConfirm = () => {
    if (!approvalModalItem) return;
    approveHeritageItem(approvalModalItem.id, approvalVisibility);
    setApprovalModalItem(null);
  };

  const handleRejectConfirm = () => {
    if (!rejectionModalItem) return;
    if (!rejectionReason.trim()) return;
    rejectHeritageItem(rejectionModalItem.id, rejectionReason.trim());
    setRejectionModalItem(null);
    setRejectionReason('');
  };

  return (
    <div>
      <div data-legacy-preview className="flex flex-col">
      <LegacyPreview module="museum"/>
      {/* Hero */}
      <section className="hero-section relative min-h-[40vh] overflow-hidden">
        <HeroBackdrop src={ifeImages.oranmiyan} alt="Opa Oranmiyan at the Oranmiyan grove" />

        <div className="container relative z-10 mx-auto flex min-h-[40vh] flex-col justify-end px-4 pb-12 pt-12 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Badge className="mb-4 w-fit border-[#d6b86e] bg-[#10382a] text-[#f7e4b3] hover:bg-[#10382a]">
                <BookOpen className="mr-1.5 h-3.5 w-3.5" />
                {language === 'en' ? 'Heritage Archive' : 'Àkójọ́ Àṣà'}
              </Badge>
              <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
                {t('heritage.title')}
              </h1>
              <p className="mt-4 max-w-2xl text-lg text-white">{t('heritage.subtitle')}</p>
            </div>

            <Button
              asChild
              className="bg-[#e0b65e] text-[#142a20] hover:bg-[#efc97b] font-semibold shadow-lg hover:scale-105 transition-all"
            >
              <Link href={isPalaceAdmin?'/admin/content?section=heritageItems':'/hub/museum'}><Plus className="mr-2 h-4 w-4"/>{isPalaceAdmin?'Manage heritage content':t('heritage.submit.title')}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Main Content & Filters */}
      <section className="container mx-auto px-4 py-12 lg:px-8">
        {/* Search Bar */}
        <div className="mb-6 flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={t('heritage.search')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-11"
            />
          </div>
        </div>

        {/* Filter Controls Grid */}
        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {/* Category Filter */}
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              {language === 'en' ? 'Category' : 'Ẹ̀ka'}
            </label>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t('heritage.filter.all')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('heritage.filter.all')}</SelectItem>
                <SelectItem value="oriki">{t('heritage.category.oriki')}</SelectItem>
                <SelectItem value="proverb">{t('heritage.category.proverb')}</SelectItem>
                <SelectItem value="story">{t('heritage.category.story')}</SelectItem>
                <SelectItem value="festival">{t('heritage.category.festival')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Media Format Filter */}
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              {language === 'en' ? 'Media Format' : 'Iru Mọ́díà'}
            </label>
            <Select value={mediaFilter} onValueChange={setMediaFilter}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t('heritage.filter.allMedia')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('heritage.filter.allMedia')}</SelectItem>
                <SelectItem value="text">{t('heritage.media.text')}</SelectItem>
                <SelectItem value="image">{t('heritage.media.image')}</SelectItem>
                <SelectItem value="audio">{t('heritage.media.audio')}</SelectItem>
                <SelectItem value="video">{t('heritage.media.video')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Language Filter */}
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              {t('common.language')}
            </label>
            <Select value={langFilter} onValueChange={setLangFilter}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t('heritage.filter.allLang')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('heritage.filter.allLang')}</SelectItem>
                <SelectItem value="Yoruba">Yorùbá</SelectItem>
                <SelectItem value="English">English</SelectItem>
                <SelectItem value="Bilingual">Bilingual</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tag Filter */}
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              {language === 'en' ? 'Tags' : 'Àwọn Àmì'}
            </label>
            <Select value={tagFilter} onValueChange={setTagFilter}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t('heritage.filter.allTags')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('heritage.filter.allTags')}</SelectItem>
                {allTags.map((tag) => (
                  <SelectItem key={tag} value={tag}>
                    {tag}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* US-12: Palace Admin Pending Approvals Desk */}
        {isPalaceAdmin && pendingHeritage.length > 0 && (
          <div className="mb-10 rounded-2xl border border-gold/40 bg-gold/5 p-6 shadow-md space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold/20 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-gold" />
                <h2 className="font-display text-xl font-bold text-foreground">
                  {language === 'en' ? 'Palace Admin Approval Desk (US-12)' : 'Ìfọwọ́sí Àkóónú Àṣà Ilé Ọba'}
                </h2>
              </div>
              <Badge className="bg-amber-500 text-white font-bold">
                {pendingHeritage.length} {language === 'en' ? 'Pending Review' : 'Ìdúró De Ìfọwọ́sí'}
              </Badge>
            </div>

            <p className="text-xs text-muted-foreground">
              {language === 'en'
                ? 'Review oral knowledge audio/video submissions, verify consent records, and approve visibility (Public, Members only, or Restricted) or reject with feedback.'
                : 'Ayẹ̀wò àwọn ohùn/fídíò àṣà, ìmúdánilójú ìfọwọ́sí, àti ìpinnu ìpín àyè láṣẹ ọba.'}
            </p>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {pendingHeritage.map((pItem) => (
                <Card key={pItem.id} className="border-gold/30 bg-card p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge className="bg-gold/80 text-gold-foreground text-[10px] mb-1">
                        {pItem.type[language]} • {pItem.mediaType}
                      </Badge>
                      <h3 className="font-bold text-sm text-foreground">{pItem.title[language]}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {pItem.contributor} ({pItem.clan[language]})
                      </p>
                    </div>
                    <Badge variant="outline" className="border-amber-500 text-amber-600 bg-amber-50 dark:bg-amber-950 text-[10px]">
                      Pending Review
                    </Badge>
                  </div>

                  <p className="text-xs text-muted-foreground line-clamp-2">{pItem.description[language]}</p>

                  <div className="rounded-md bg-muted/60 p-2 text-[11px] space-y-1">
                    <p className="font-medium text-foreground">
                      <span className="text-muted-foreground">{language === 'en' ? 'Consent Giver:' : 'Ẹni Tí Ó Fọwọ́sí:'}</span>{' '}
                      {pItem.consentGiver || 'Not specified'}
                    </p>
                    <p className="font-medium text-foreground">
                      <span className="text-muted-foreground">{language === 'en' ? 'Consent Form:' : 'Iru Ìfọwọ́sí:'}</span>{' '}
                      {pItem.consentForm || 'Not specified'}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1 border-t border-border/40">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-destructive/40 text-destructive hover:bg-destructive/10 text-xs h-8"
                      onClick={() => {
                        setRejectionModalItem(pItem);
                        setRejectionReason('');
                      }}
                    >
                      Reject Submission
                    </Button>
                    <Button
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs h-8"
                      onClick={() => {
                        setApprovalModalItem(pItem);
                        setApprovalVisibility(pItem.access || 'public');
                      }}
                    >
                      Review & Approve
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Live Counters */}
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <Badge variant="outline" className="border-primary/30 text-primary px-3 py-1">
            <Sparkles className="mr-1.5 h-3.5 w-3.5" />
            {filteredItems.length} {language === 'en' ? 'published items' : 'àwọn ohun ní ìsàlẹ̀'}
          </Badge>
          <Badge variant="outline" className="border-success/30 text-success px-3 py-1">
            <Globe className="mr-1.5 h-3.5 w-3.5" />
            {publishedHeritage.filter((h) => h.access === 'public').length} {t('heritage.access.public')}
          </Badge>
          <Badge variant="outline" className="border-primary/30 text-primary px-3 py-1">
            <Users className="mr-1.5 h-3.5 w-3.5" />
            {publishedHeritage.filter((h) => h.access === 'members').length} {t('heritage.membersOnly')}
          </Badge>
          <Badge variant="outline" className="border-destructive/30 text-destructive px-3 py-1">
            <Lock className="mr-1.5 h-3.5 w-3.5" />
            {publishedHeritage.filter((h) => h.access === 'restricted').length} {t('heritage.restricted')}
          </Badge>
        </div>

        {/* Results Grid */}
        {filteredItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border py-20 text-center bg-card/50">
            <BookOpen className="mx-auto h-12 w-12 text-muted-foreground/40" />
            <p className="mt-4 text-base font-medium text-muted-foreground">{publishedHeritage.length?t('heritage.noResults'):'No published heritage items yet.'}</p><Link href={isPalaceAdmin?'/admin/content?section=heritageItems':'/palace'} className="mt-3 inline-block text-primary underline">{isPalaceAdmin?'Add heritage content':'Explore the palace'}</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const isMembersOnly = item.access === 'members';
              const isRestricted = item.access === 'restricted';
              const isAuthorizedRestricted =
                isRestricted && user && (user.role === 'PALACE_ADMIN' || user.role === 'CHIEF' || user.role === 'SUPER_ADMIN');
              const canViewFull =
                item.access === 'public' || (isMembersOnly && isMember) || isAuthorizedRestricted;

              return (
                <Card
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className="group cursor-pointer flex flex-col overflow-hidden border-border/60 shadow-md transition-all hover:-translate-y-1 hover:border-gold/40 hover:shadow-xl relative"
                >
                  <div className="relative aspect-video overflow-hidden bg-muted">
                    <img
                      src={item.image}
                      alt={item.title[language]}
                      className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-105 ${
                        !canViewFull ? 'blur-[3px] grayscale brightness-75' : ''
                      }`}
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                    {/* Top Left Badges - TYPE SHOWN HERE (US-10) */}
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5 z-10">
                      <Badge className="bg-gold text-gold-foreground backdrop-blur-sm flex items-center gap-1 font-bold shadow-md">
                        {item.type[language]}
                      </Badge>
                      <Badge variant="secondary" className="bg-black/70 text-white backdrop-blur-sm flex items-center gap-1 font-medium">
                        {getMediaIcon(item.mediaType)}
                        <span className="capitalize">{item.mediaType}</span>
                      </Badge>
                    </div>

                    {/* Top Right Access Badge */}
                    <div className="absolute right-3 top-3 z-10">
                      {getAccessBadge(item.access)}
                    </div>

                    {/* Lock / Restrict Overlay */}
                    {!canViewFull && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 p-4 text-center text-white backdrop-blur-[2px] z-10">
                        <Lock className="h-8 w-8 text-gold mb-1.5 animate-pulse" />
                        <p className="text-xs font-bold uppercase tracking-wider">
                          {isMembersOnly ? t('heritage.membersOnly') : t('heritage.restricted')}
                        </p>
                        <p className="text-[11px] text-slate-200 mt-1 max-w-[200px]">
                          {isMembersOnly
                            ? language === 'en'
                              ? 'Log in as a Member to view'
                              : 'Jọwọ̀ wọlé gẹ́gẹ́ bí ọmọ ẹgbẹ́'
                            : language === 'en'
                            ? 'Palace Authorization Required'
                            : 'Ìfọwọ́sí Ilé Ọba Nílò'}
                        </p>
                      </div>
                    )}

                    {/* Play overlay for audio/video */}
                    {canViewFull && (item.mediaType === 'audio' || item.mediaType === 'video') && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/90 text-gold-foreground shadow-lg transition-transform group-hover:scale-110">
                          <Play weight="fill" className="h-5 w-5 fill-current ml-0.5" />
                        </div>
                      </div>
                    )}

                    {/* Bottom overlay: Consent badge */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-10">
                      <div>{getConsentBadge(item.consentStatus)}</div>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    {/* Tone marks maintained on titles and descriptions (US-10) */}
                    <h3 className="font-display text-lg font-bold leading-snug transition-colors group-hover:text-primary">
                      {item.title[language]}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground line-clamp-3">
                      {item.description[language]}
                    </p>

                    {/* Tags */}
                    <div className="mt-3 flex flex-wrap gap-1">
                      {item.tags.map((tag) => (
                        <span key={tag} className="inline-flex items-center text-[10px] bg-muted px-2 py-0.5 rounded text-muted-foreground font-medium">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    {/* Metadata Footer */}
                    <div className="mt-4 space-y-1.5 border-t border-border/40 pt-3 text-xs text-muted-foreground">
                      <div className="flex items-center justify-between">
                        <span className="font-medium flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {t('common.contributor')}
                        </span>
                        <span className="truncate max-w-[150px] font-medium text-foreground">{item.contributor}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-medium flex items-center gap-1">
                          <Globe className="h-3 w-3" />
                          {t('common.language')}
                        </span>
                        <span>{item.language[language]}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-medium flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {language === 'en' ? 'Clan / Quarter' : 'Ìdílé / Àdúgbò'}
                        </span>
                        <span>{item.clan[language]}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Item Detail Modal */}
      <Dialog open={!!selectedItem} onOpenChange={(open) => !open && setSelectedItem(null)}>
        {selectedItem && (
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Badge className="bg-gold text-gold-foreground font-semibold">
                  {selectedItem.type[language]}
                </Badge>
                {getAccessBadge(selectedItem.access)}
                {getConsentBadge(selectedItem.consentStatus)}
              </div>
              <DialogTitle className="font-display text-2xl font-bold">
                {selectedItem.title[language]}
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">
                {selectedItem.contributor} • {selectedItem.clan[language]} ({selectedItem.date})
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              {/* Media Player or Cover Image */}
              {selectedItem.mediaType === 'video' && selectedItem.videoUrl ? (
                <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
                  <iframe
                    src={selectedItem.videoUrl}
                    title={selectedItem.title[language]}
                    className="h-full w-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : selectedItem.mediaType === 'audio' && selectedItem.audioUrl ? (
                <div className="space-y-2">
                  <div className="relative aspect-video overflow-hidden rounded-lg">
                    <img
                      src={selectedItem.image}
                      alt={selectedItem.title[language]}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <Music className="h-12 w-12 text-gold animate-pulse" />
                    </div>
                  </div>
                  <div className="rounded-lg bg-muted p-3">
                    <p className="mb-2 text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                      <Music className="h-4 w-4 text-primary" />
                      {t('heritage.detail.audioPlay')}
                    </p>
                    <audio controls className="w-full">
                      <source src={selectedItem.audioUrl} type="audio/mpeg" />
                      Your browser does not support the audio element.
                    </audio>
                  </div>
                </div>
              ) : (
                <div className="relative aspect-video overflow-hidden rounded-lg">
                  <img
                    src={selectedItem.image}
                    alt={selectedItem.title[language]}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
              )}

              {/* Description */}
              <div>
                <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {language === 'en' ? 'Description' : 'Àlàyé'}
                </h4>
                <CmsRichText html={(selectedItem as any).cmsRichText?.["description."+language]} fallback={selectedItem.description[language]}/>
              </div>

              {/* Text Content (if available) */}
              {selectedItem.textContent && (
                <div className="rounded-lg border border-gold/30 bg-gold/5 p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gold flex items-center gap-1.5">
                    <FileText className="h-4 w-4" />
                    {language === 'en' ? 'Sacred Verse / Full Text' : 'Ọ̀rọ̀ / Oríkì Kíkún'}
                  </h4>
                  <CmsRichText html={(selectedItem as any).cmsRichText?.["textContent."+language]} fallback={selectedItem.textContent[language]}/>
                </div>
              )}

              <CmsMediaGallery media={(selectedItem as any).cmsMedia}/>
              {(selectedItem as any).cmsSlug&&<Link className="text-primary underline" href={"/content/"+encodeURIComponent((selectedItem as any).cmsSlug)}>Open full heritage record</Link>}
              {/* Metadata details */}
              <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted/50 p-3 text-xs">
                <div>
                  <span className="font-semibold text-muted-foreground">{t('common.contributor')}:</span>
                  <p className="font-medium">{selectedItem.contributor}</p>
                </div>
                <div>
                  <span className="font-semibold text-muted-foreground">{language === 'en' ? 'Clan / Quarter' : 'Ìdílé / Àdúgbò'}:</span>
                  <p className="font-medium">{selectedItem.clan[language]}</p>
                </div>
                <div>
                  <span className="font-semibold text-muted-foreground">{t('common.language')}:</span>
                  <p className="font-medium">{selectedItem.language[language]}</p>
                </div>
                <div>
                  <span className="font-semibold text-muted-foreground">{t('heritage.detail.consentLabel')}:</span>
                  <p className="font-medium capitalize">{selectedItem.consentStatus.replace('_', ' ')}</p>
                </div>
              </div>

              {/* Tags */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground mb-1.5 flex items-center gap-1">
                  <Tag className="h-3.5 w-3.5" />
                  {t('heritage.detail.tags')}
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedItem.tags.map((t) => (
                    <Badge key={t} variant="secondary" className="text-xs">
                      #{t}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedItem(null)}>
                {t('heritage.detail.close')}
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

      {/* US-12 Approval Dialog Modal */}
      <Dialog open={!!approvalModalItem} onOpenChange={(open) => !open && setApprovalModalItem(null)}>
        {approvalModalItem && (
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display text-lg font-bold flex items-center gap-2 text-emerald-600">
                <CheckCircle2 className="h-5 w-5" />
                {language === 'en' ? 'Approve Heritage Content (US-12)' : 'Fọwọ́sí Àkóónú Àṣà'}
              </DialogTitle>
              <DialogDescription className="text-xs">
                {language === 'en'
                  ? `Choose visibility access level for "${approvalModalItem.title.en}".`
                  : `Yàn ipò ìpín àyè fún "${approvalModalItem.title.yo}".`}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="rounded-lg bg-muted p-3 text-xs space-y-1">
                <p className="font-semibold text-foreground">{approvalModalItem.title[language]}</p>
                <p className="text-muted-foreground">{approvalModalItem.contributor} • {approvalModalItem.clan[language]}</p>
                <p className="text-muted-foreground">Consent: {approvalModalItem.consentGiver || 'Recorded'}</p>
              </div>

              <div>
                <Label className="text-xs font-bold mb-1.5 block">
                  {language === 'en' ? 'Select Visibility Access Level:' : 'Yàn Ipò Ìpín Àyè:'}
                </Label>
                <Select
                  value={approvalVisibility}
                  onValueChange={(val: HeritageAccessLevel) => setApprovalVisibility(val)}
                >
                  <SelectTrigger className="w-full text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public" className="text-xs">
                      Public (Anyone can view)
                    </SelectItem>
                    <SelectItem value="members" className="text-xs">
                      Members Only (Verified indigenes log in)
                    </SelectItem>
                    <SelectItem value="restricted" className="text-xs">
                      Restricted (Palace Admin / Council authorization)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" size="sm" onClick={() => setApprovalModalItem(null)}>
                {language === 'en' ? 'Cancel' : 'Fagilee'}
              </Button>
              <Button
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                onClick={handleApproveConfirm}
              >
                {language === 'en' ? 'Confirm Approval' : 'Fọwọ́sí Nísinsìnyí'}
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

      {/* US-12 Rejection Dialog Modal */}
      <Dialog open={!!rejectionModalItem} onOpenChange={(open) => !open && setRejectionModalItem(null)}>
        {rejectionModalItem && (
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display text-lg font-bold flex items-center gap-2 text-destructive">
                <AlertCircle className="h-5 w-5" />
                {language === 'en' ? 'Reject Heritage Submission (US-12)' : 'Kọ̀ Ìbéèrè Àkóónú Àṣà'}
              </DialogTitle>
              <DialogDescription className="text-xs">
                {language === 'en'
                  ? `Provide a reason to notify contributor ${rejectionModalItem.contributor}.`
                  : `Kọ ìdí tí a kò fi fọwọ́sí fún ${rejectionModalItem.contributor}.`}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="rounded-lg bg-muted p-3 text-xs space-y-1">
                <p className="font-semibold text-foreground">{rejectionModalItem.title[language]}</p>
                <p className="text-muted-foreground">{rejectionModalItem.contributor}</p>
              </div>

              <div>
                <Label htmlFor="rejReason" className="text-xs font-bold mb-1.5 block">
                  {language === 'en' ? 'Reason for Rejection *' : 'Ìdí fún Ìkọ̀ *'}
                </Label>
                <Textarea
                  id="rejReason"
                  rows={3}
                  required
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder={
                    language === 'en'
                      ? 'e.g. Incomplete consent documentation or inaccurate lineage details.'
                      : 'Kọ ìdí kíkún pẹ̀lú àmì ohùn...'
                  }
                  className="text-xs"
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" size="sm" onClick={() => setRejectionModalItem(null)}>
                {language === 'en' ? 'Cancel' : 'Fagilee'}
              </Button>
              <Button
                size="sm"
                variant="destructive"
                disabled={!rejectionReason.trim()}
                onClick={handleRejectConfirm}
              >
                {language === 'en' ? 'Confirm Rejection & Notify' : 'Fi Ìkọ̀ Ránṣẹ́'}
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

      {/* Submission Form Modal */}
      <Dialog open={isSubmitOpen} onOpenChange={setIsSubmitOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold flex items-center gap-2">
              <UploadCloud className="h-5 w-5 text-primary" />
              {t('heritage.submit.title')}
            </DialogTitle>
            <DialogDescription>{t('heritage.submit.subtitle')}</DialogDescription>
          </DialogHeader>

          {submitError && (
            <div className="my-2 rounded-lg bg-destructive/15 border border-destructive/30 p-3 text-xs text-destructive flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          {submitSuccessMsg ? (
            <div className="my-6 rounded-lg bg-success/15 border border-success/30 p-4 text-center text-success flex flex-col items-center gap-2">
              <Check className="h-8 w-8 text-success" />
              <p className="font-semibold text-sm">{submitSuccessMsg}</p>
            </div>
          ) : (
            <form onSubmit={handleCreateSubmit} className="space-y-4 py-2">
              {!user && (
                <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-700 dark:text-amber-300 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{t('heritage.submit.loginReq')}</span>
                  </div>
                  <Link href="/login" className="font-bold underline text-primary">
                    {language === 'en' ? 'Log In' : 'Wọlé'}
                  </Link>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Category */}
                <div>
                  <Label htmlFor="cat">{t('heritage.submit.category')}</Label>
                  <Select value={formCategory} onValueChange={(v) => setFormCategory(v as HeritageCategory)}>
                    <SelectTrigger id="cat" className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="oriki">{t('heritage.category.oriki')}</SelectItem>
                      <SelectItem value="proverb">{t('heritage.category.proverb')}</SelectItem>
                      <SelectItem value="story">{t('heritage.category.story')}</SelectItem>
                      <SelectItem value="festival">{t('heritage.category.festival')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Media Format */}
                <div>
                  <Label htmlFor="media">{t('heritage.submit.mediaType')}</Label>
                  <Select value={formMediaType} onValueChange={(v) => setFormMediaType(v as HeritageMediaType)}>
                    <SelectTrigger id="media" className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="text">{t('heritage.media.text')}</SelectItem>
                      <SelectItem value="image">{t('heritage.media.image')}</SelectItem>
                      <SelectItem value="audio">{t('heritage.media.audio')}</SelectItem>
                      <SelectItem value="video">{t('heritage.media.video')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Titles */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="tEn">{t('heritage.submit.itemTitleEn')} *</Label>
                  <Input
                    id="tEn"
                    required
                    value={formTitleEn}
                    onChange={(e) => setFormTitleEn(e.target.value)}
                    placeholder="e.g. Oriki of Oduduwa"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="tYo">{t('heritage.submit.itemTitleYo')} *</Label>
                  <Input
                    id="tYo"
                    required
                    value={formTitleYo}
                    onChange={(e) => setFormTitleYo(e.target.value)}
                    placeholder="e.g. Oríkì Odùduwà"
                    className="mt-1"
                  />
                </div>
              </div>

              {/* Descriptions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="dEn">{t('heritage.submit.itemDescEn')} *</Label>
                  <Textarea
                    id="dEn"
                    required
                    rows={2}
                    value={formDescEn}
                    onChange={(e) => setFormDescEn(e.target.value)}
                    placeholder="Brief description in English"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="dYo">{t('heritage.submit.itemDescYo')} *</Label>
                  <Textarea
                    id="dYo"
                    required
                    rows={2}
                    value={formDescYo}
                    onChange={(e) => setFormDescYo(e.target.value)}
                    placeholder="Àlàyé pẹ̀lú àmì ohùn Yorùbá"
                    className="mt-1"
                  />
                </div>
              </div>

              {/* Text Content */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="tcEn">{t('heritage.submit.textContentEn')}</Label>
                  <Textarea
                    id="tcEn"
                    rows={3}
                    value={formTextContentEn}
                    onChange={(e) => setFormTextContentEn(e.target.value)}
                    placeholder="Full verse or transcript in English..."
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="tcYo">{t('heritage.submit.textContentYo')}</Label>
                  <Textarea
                    id="tcYo"
                    rows={3}
                    value={formTextContentYo}
                    onChange={(e) => setFormTextContentYo(e.target.value)}
                    placeholder="Ọ̀rọ̀ tabi oríkì kíkún pẹ̀lú àmì ohùn..."
                    className="mt-1"
                  />
                </div>
              </div>

              {/* Clan & Language */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="clan">{t('heritage.submit.clan')}</Label>
                  <Input
                    id="clan"
                    value={formClan}
                    onChange={(e) => setFormClan(e.target.value)}
                    placeholder="e.g. Iremo Quarter / Royal Lineage"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="lang">{t('heritage.submit.language')}</Label>
                  <Select value={formLanguage} onValueChange={(v) => setFormLanguage(v as 'Yoruba' | 'English' | 'Bilingual')}>
                    <SelectTrigger id="lang" className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Yoruba">Yorùbá</SelectItem>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Bilingual">Bilingual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* US-11 Consent Verification Form Section */}
              <div className="rounded-xl border border-gold/40 bg-gold/5 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-gold" />
                  <Label className="font-bold text-xs uppercase tracking-wider text-foreground">
                    {language === 'en' ? 'Oral Knowledge Consent Verification (US-11)' : 'Ìfọwọ́sí Ọ̀rọ̀ Enu & Ìmọ̀ Àgbà'}
                  </Label>
                </div>

                <p className="text-[11px] text-muted-foreground">
                  {language === 'en'
                    ? 'Submissions require recorded consent details explaining who granted permission to share this recording or story and in what form.'
                    : 'A nílò àkọọ́lẹ̀ ẹni tí ó fọwọ́sí àti bí a ṣe gba ìfọwọ́sí rẹ̀.'}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="consentGiver" className="text-xs">
                      {language === 'en' ? 'Who gave consent? *' : 'Ẹni tí ó fọwọ́sí? *'}
                    </Label>
                    <Input
                      id="consentGiver"
                      required
                      value={formConsentGiver}
                      onChange={(e) => setFormConsentGiver(e.target.value)}
                      placeholder="e.g. Elder Pa Adebayo / Olanrewaju Family Council"
                      className="mt-1 text-xs bg-background"
                    />
                  </div>

                  <div>
                    <Label htmlFor="consentForm" className="text-xs">
                      {language === 'en' ? 'In what form was consent given? *' : 'Bí a ṣe gba ìfọwọ́sí? *'}
                    </Label>
                    <Input
                      id="consentForm"
                      required
                      value={formConsentForm}
                      onChange={(e) => setFormConsentForm(e.target.value)}
                      placeholder="e.g. Signed written form / Audio assent recorded"
                      className="mt-1 text-xs bg-background"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div>
                    <Label htmlFor="consent" className="text-xs">{t('heritage.submit.consentStatus')}</Label>
                    <Select value={formConsentStatus} onValueChange={(v) => setFormConsentStatus(v as HeritageConsentStatus)}>
                      <SelectTrigger id="consent" className="mt-1 text-xs bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="contributor_approved">{t('heritage.consent.contributor_approved')}</SelectItem>
                        <SelectItem value="family_approved">{t('heritage.consent.family_approved')}</SelectItem>
                        <SelectItem value="palace_approved">{t('heritage.consent.palace_approved')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="access" className="text-xs">{language === 'en' ? 'Requested Access Level' : 'Ìpín Àyè'}</Label>
                    <Select value={formAccess} onValueChange={(v) => setFormAccess(v as HeritageAccessLevel)}>
                      <SelectTrigger id="access" className="mt-1 text-xs bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="public">{t('heritage.access.public')}</SelectItem>
                        <SelectItem value="members">{t('heritage.membersOnly')}</SelectItem>
                        <SelectItem value="restricted">{t('heritage.restricted')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* URLs & Tags */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="mediaUrl">{t('heritage.submit.mediaUrl')}</Label>
                  <Input
                    id="mediaUrl"
                    value={formMediaUrl}
                    onChange={(e) => setFormMediaUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="imageUrl">{t('heritage.submit.imageUrl')}</Label>
                  <Input
                    id="imageUrl"
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    placeholder="https://images.pexels.com/..."
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="tags">{t('heritage.submit.tags')}</Label>
                <Input
                  id="tags"
                  value={formTags}
                  onChange={(e) => setFormTags(e.target.value)}
                  placeholder="e.g. Oriki, Oduduwa, Royal"
                  className="mt-1"
                />
              </div>

              <DialogFooter className="mt-6">
                <Button type="button" variant="outline" onClick={() => setIsSubmitOpen(false)}>
                  {language === 'en' ? 'Cancel' : 'Fagilee'}
                </Button>
                <Button type="submit" className="bg-primary text-primary-foreground font-semibold">
                  {t('heritage.submit.btn')}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div><SignedIn><HubWorkspace moduleId="museum"/></SignedIn></div>
  );
}
