'use client';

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
} from 'lucide-react';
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
import {
  heritageItems as initialItems,
  HeritageItem,
  HeritageCategory,
  HeritageMediaType,
  HeritageConsentStatus,
  HeritageAccessLevel,
} from '@/lib/data';

export default function HeritagePage() {
  const { t, language } = useLanguage();
  const { user } = useAuth();

  const [items, setItems] = useState<HeritageItem[]>(initialItems);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [langFilter, setLangFilter] = useState<string>('all');
  const [mediaFilter, setMediaFilter] = useState<string>('all');
  const [tagFilter, setTagFilter] = useState<string>('all');

  const [selectedItem, setSelectedItem] = useState<HeritageItem | null>(null);
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [submitSuccessMsg, setSubmitSuccessMsg] = useState<string | null>(null);

  // Form State for Submission
  const [formCategory, setFormCategory] = useState<HeritageCategory>('oriki');
  const [formMediaType, setFormMediaType] = useState<HeritageMediaType>('text');
  const [formTitleEn, setFormTitleEn] = useState('');
  const [formTitleYo, setFormTitleYo] = useState('');
  const [formDescEn, setFormDescEn] = useState('');
  const [formDescYo, setFormDescYo] = useState('');
  const [formTextContentEn, setFormTextContentEn] = useState('');
  const [formTextContentYo, setFormTextContentYo] = useState('');
  const [formLanguage, setFormLanguage] = useState<'Yoruba' | 'English' | 'Bilingual'>('Yoruba');
  const [formClan, setFormClan] = useState('');
  const [formConsentStatus, setFormConsentStatus] = useState<HeritageConsentStatus>('contributor_approved');
  const [formAccess, setFormAccess] = useState<HeritageAccessLevel>('public');
  const [formMediaUrl, setFormMediaUrl] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formTags, setFormTags] = useState('');

  // Extract unique filters
  const allTags = useMemo(() => {
    const set = new Set<string>();
    items.forEach((h) => h.tags?.forEach((tag) => set.add(tag)));
    return Array.from(set);
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((h) => {
      const matchesSearch =
        !search ||
        h.title[language].toLowerCase().includes(search.toLowerCase()) ||
        h.description[language].toLowerCase().includes(search.toLowerCase()) ||
        h.clan[language].toLowerCase().includes(search.toLowerCase()) ||
        h.contributor.toLowerCase().includes(search.toLowerCase()) ||
        h.tags.some((tag) => tag.toLowerCase().includes(search.toLowerCase()));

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
  }, [items, search, categoryFilter, langFilter, mediaFilter, tagFilter, language]);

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
    if (!formTitleEn || !formTitleYo || !formDescEn || !formDescYo) {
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

    const newItem: HeritageItem = {
      id: `h_sub_${Date.now()}`,
      type: newCategoryBilingual,
      categoryKey: formCategory,
      mediaType: formMediaType,
      title: { en: formTitleEn, yo: formTitleYo },
      description: { en: formDescEn, yo: formDescYo },
      textContent: formTextContentEn || formTextContentYo ? { en: formTextContentEn || formDescEn, yo: formTextContentYo || formDescYo } : undefined,
      audioUrl: formMediaType === 'audio' ? formMediaUrl || 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' : undefined,
      videoUrl: formMediaType === 'video' ? formMediaUrl || 'https://www.youtube.com/embed/dQw4w9WgXcQ' : undefined,
      contributor: user?.name || 'Authorized Contributor',
      language: newLangBilingual,
      clan: { en: formClan || 'Ile-Ife Indigene', yo: formClan || 'Ọmọ Ilẹ̀ Ifẹ̀' },
      date: new Date().toISOString().split('T')[0],
      image: formImageUrl || 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      access: formAccess,
      consentStatus: formConsentStatus,
      tags: formTags ? formTags.split(',').map((s) => s.trim()).filter(Boolean) : ['Heritage', 'UserSubmitted'],
      status: 'published',
    };

    setItems((prev) => [newItem, ...prev]);
    setSubmitSuccessMsg(t('heritage.submit.success'));

    // Reset form
    setFormTitleEn('');
    setFormTitleYo('');
    setFormDescEn('');
    setFormDescYo('');
    setFormTextContentEn('');
    setFormTextContentYo('');
    setFormClan('');
    setFormMediaUrl('');
    setFormImageUrl('');
    setFormTags('');

    setTimeout(() => {
      setIsSubmitOpen(false);
      setSubmitSuccessMsg(null);
    }, 2000);
  };

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative min-h-[40vh] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=800&w=1600"
            alt={t('heritage.title')}
            className="h-full w-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-secondary/90 via-secondary/70 to-background" />
        </div>
        <div className="absolute right-0 top-0 h-full w-2 bg-kente opacity-60" />

        <div className="container relative z-10 mx-auto flex min-h-[40vh] flex-col justify-end px-4 pb-12 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Badge className="mb-4 w-fit border-gold/40 bg-gold/10 text-gold backdrop-blur-sm">
                <BookOpen className="mr-1.5 h-3.5 w-3.5" />
                {language === 'en' ? 'Heritage Archive' : 'Àkójọ́ Àṣà'}
              </Badge>
              <h1 className="font-display text-4xl font-bold tracking-tight text-secondary-foreground sm:text-5xl lg:text-6xl">
                {t('heritage.title')}
              </h1>
              <p className="mt-4 max-w-2xl text-lg text-secondary-foreground/85">{t('heritage.subtitle')}</p>
            </div>

            <Button
              onClick={() => setIsSubmitOpen(true)}
              className="bg-gradient-to-r from-primary to-gold font-semibold text-primary-foreground shadow-lg hover:scale-105 transition-all"
            >
              <Plus className="mr-2 h-4 w-4" />
              {t('heritage.submit.title')}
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

        {/* Live Counters */}
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <Badge variant="outline" className="border-primary/30 text-primary px-3 py-1">
            <Sparkles className="mr-1.5 h-3.5 w-3.5" />
            {filteredItems.length} {language === 'en' ? 'items found' : 'àwọn ohun ní ìsàlẹ̀'}
          </Badge>
          <Badge variant="outline" className="border-success/30 text-success px-3 py-1">
            <Globe className="mr-1.5 h-3.5 w-3.5" />
            {items.filter((h) => h.access === 'public').length} {t('heritage.access.public')}
          </Badge>
          <Badge variant="outline" className="border-primary/30 text-primary px-3 py-1">
            <Users className="mr-1.5 h-3.5 w-3.5" />
            {items.filter((h) => h.access === 'members').length} {t('heritage.membersOnly')}
          </Badge>
          <Badge variant="outline" className="border-destructive/30 text-destructive px-3 py-1">
            <Lock className="mr-1.5 h-3.5 w-3.5" />
            {items.filter((h) => h.access === 'restricted').length} {t('heritage.restricted')}
          </Badge>
        </div>

        {/* Results Grid */}
        {filteredItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border py-20 text-center bg-card/50">
            <BookOpen className="mx-auto h-12 w-12 text-muted-foreground/40" />
            <p className="mt-4 text-base font-medium text-muted-foreground">{t('heritage.noResults')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <Card
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className="group cursor-pointer flex flex-col overflow-hidden border-border/60 shadow-md transition-all hover:-translate-y-1 hover:border-gold/40 hover:shadow-xl"
              >
                <div className="relative aspect-video overflow-hidden bg-muted">
                  <img
                    src={item.image}
                    alt={item.title[language]}
                    className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-105 ${
                      item.access !== 'public' && !user ? 'group-hover:blur-[2px]' : ''
                    }`}
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

                  {/* Top Left Badges */}
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <Badge className="bg-gold/90 text-gold-foreground backdrop-blur-sm flex items-center gap-1 font-semibold">
                      {item.type[language]}
                    </Badge>
                    <Badge variant="secondary" className="bg-black/60 text-white backdrop-blur-sm flex items-center gap-1">
                      {getMediaIcon(item.mediaType)}
                      <span className="capitalize">{item.mediaType}</span>
                    </Badge>
                  </div>

                  {/* Top Right Access Badge */}
                  <div className="absolute right-3 top-3">
                    {getAccessBadge(item.access)}
                  </div>

                  {/* Play overlay for audio/video */}
                  {(item.mediaType === 'audio' || item.mediaType === 'video') && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/90 text-gold-foreground shadow-lg transition-transform group-hover:scale-110">
                        <Play className="h-5 w-5 fill-current ml-0.5" />
                      </div>
                    </div>
                  )}

                  {/* Bottom overlay: Title & Consent */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <div>{getConsentBadge(item.consentStatus)}</div>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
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
            ))}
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
                <p className="mt-1 text-base leading-relaxed text-foreground">
                  {selectedItem.description[language]}
                </p>
              </div>

              {/* Text Content (if available) */}
              {selectedItem.textContent && (
                <div className="rounded-lg border border-gold/30 bg-gold/5 p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gold flex items-center gap-1.5">
                    <FileText className="h-4 w-4" />
                    {language === 'en' ? 'Sacred Verse / Full Text' : 'Ọ̀rọ̀ / Oríkì Kíkún'}
                  </h4>
                  <p className="mt-2 font-serif text-lg leading-relaxed text-foreground italic">
                    {selectedItem.textContent[language]}
                  </p>
                </div>
              )}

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

          {submitSuccessMsg ? (
            <div className="my-6 rounded-lg bg-success/15 border border-success/30 p-4 text-center text-success flex flex-col items-center gap-2">
              <Check className="h-8 w-8 text-success" />
              <p className="font-semibold">{submitSuccessMsg}</p>
            </div>
          ) : (
            <form onSubmit={handleCreateSubmit} className="space-y-4 py-2">
              {!user && (
                <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-700 dark:text-amber-300 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{t('heritage.submit.loginReq')}</span>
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

              {/* Consent & Access */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="consent">{t('heritage.submit.consentStatus')}</Label>
                  <Select value={formConsentStatus} onValueChange={(v) => setFormConsentStatus(v as HeritageConsentStatus)}>
                    <SelectTrigger id="consent" className="mt-1">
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
                  <Label htmlFor="access">{language === 'en' ? 'Access Level' : 'Ìpín Àyè'}</Label>
                  <Select value={formAccess} onValueChange={(v) => setFormAccess(v as HeritageAccessLevel)}>
                    <SelectTrigger id="access" className="mt-1">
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
    </div>
  );
}
