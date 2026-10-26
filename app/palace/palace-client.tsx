'use client';

import React, { useState, useMemo } from 'react';
import {
  Crown,
  Sparkles,
  MapPin,
  BookOpen,
  Calendar,
  Search,
  Video,
  Image as ImageIcon,
  FileText,
  Send,
  CheckCircle2,
  AlertCircle,
  Play,
  X,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Building2,
  Clock,
  Mail,
  Phone,
  MessageCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { useLanguage } from '@/components/language-provider';
import {
  royalLineage,
  quarters,
  galleryItems,
  palaceStatements,
  siteConfig,
} from '@/lib/data';
import type { PalaceStatement, GalleryItem } from '@/lib/data';

function formatDate(dateStr: string, lang: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString(lang === 'yo' ? 'yo-NG' : 'en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function PalacePageClient() {
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState('profile');

  // Lineage search
  const [lineageSearch, setLineageSearch] = useState('');

  // Statements filter & modal
  const [statementCategory, setStatementCategory] = useState<string>('all');
  const [selectedStatement, setSelectedStatement] = useState<PalaceStatement | null>(null);

  // Gallery filter & media modal
  const [galleryEvent, setGalleryEvent] = useState<string>('all');
  const [galleryMediaType, setGalleryMediaType] = useState<'all' | 'photo' | 'video'>('all');
  const [selectedGalleryItem, setSelectedGalleryItem] = useState<GalleryItem | null>(null);

  // Audience Form State
  const [audienceForm, setAudienceForm] = useState({
    name: '',
    titleRole: '',
    contact: '',
    category: 'courtesy',
    preferredDate: '',
    letter: '',
  });
  const [audienceErrors, setAudienceErrors] = useState<Record<string, string>>({});
  const [audienceSubmitted, setAudienceSubmitted] = useState(false);
  const [audienceRef, setAudienceRef] = useState('');

  // Lineage filtered list
  const filteredLineage = useMemo(() => {
    if (!lineageSearch.trim()) return royalLineage;
    const query = lineageSearch.toLowerCase();
    return royalLineage.filter(
      (entry) =>
        entry.name.toLowerCase().includes(query) ||
        entry.reign.toLowerCase().includes(query) ||
        (entry.dynasty && entry.dynasty.toLowerCase().includes(query)) ||
        (entry.note && entry.note.toLowerCase().includes(query))
    );
  }, [lineageSearch]);

  // Filtered Palace Statements
  const filteredStatements = useMemo(() => {
    if (statementCategory === 'all') return palaceStatements;
    return palaceStatements.filter((s) => s.category === statementCategory);
  }, [statementCategory]);

  // Filtered Gallery Items
  const filteredGallery = useMemo(() => {
    return galleryItems.filter((item) => {
      const matchesEvent = galleryEvent === 'all' || item.event === galleryEvent;
      const matchesMedia = galleryMediaType === 'all' || item.type === galleryMediaType;
      return matchesEvent && matchesMedia;
    });
  }, [galleryEvent, galleryMediaType]);

  // Audience Form Handler
  const handleAudienceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!audienceForm.name.trim()) errors.name = t('contact.audience.error.name');
    if (!audienceForm.contact.trim()) errors.contact = t('contact.audience.error.contact');
    if (!audienceForm.letter.trim()) errors.letter = t('contact.audience.error.purpose');

    if (Object.keys(errors).length > 0) {
      setAudienceErrors(errors);
      return;
    }

    const ref = `PAL-SEC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setAudienceRef(ref);
    setAudienceSubmitted(true);
    setAudienceErrors({});
  };

  const resetAudienceForm = () => {
    setAudienceForm({
      name: '',
      titleRole: '',
      contact: '',
      category: 'courtesy',
      preferredDate: '',
      letter: '',
    });
    setAudienceSubmitted(false);
    setAudienceRef('');
  };

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative min-h-[50vh] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/38192538/pexels-photo-38192538.jpeg?auto=compress&cs=tinysrgb&h=800&w=1600"
            alt={t('palace.title')}
            className="h-full w-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-secondary/85 via-secondary/60 to-background" />
        </div>
        <div className="absolute right-0 top-0 h-full w-2 bg-kente opacity-60" />

        <div className="container relative z-10 mx-auto flex min-h-[50vh] flex-col justify-end px-4 pb-12 lg:px-8">
          <Badge className="mb-4 w-fit border-gold/40 bg-gold/10 text-gold backdrop-blur-sm">
            <Crown className="mr-1.5 h-3.5 w-3.5" />
            {t('palace.oni.role')}
          </Badge>
          <h1 className="font-display text-4xl font-bold tracking-tight text-secondary-foreground sm:text-5xl lg:text-6xl">
            {t('palace.title')}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-secondary-foreground/85">{t('palace.subtitle')}</p>
        </div>
      </section>

      {/* Navigation Tabs Header */}
      <section className="sticky top-16 z-30 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex overflow-x-auto py-3 no-scrollbar">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="h-auto bg-transparent p-0 gap-1 sm:gap-2 flex-nowrap">
                <TabsTrigger
                  value="profile"
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium"
                >
                  <Crown className="mr-2 h-4 w-4" />
                  {t('palace.tab.profile')}
                </TabsTrigger>
                <TabsTrigger
                  value="lineage"
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium"
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  {t('palace.tab.lineage')}
                </TabsTrigger>
                <TabsTrigger
                  value="history"
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium"
                >
                  <BookOpen className="mr-2 h-4 w-4" />
                  {t('palace.tab.history')}
                </TabsTrigger>
                <TabsTrigger
                  value="quarters"
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium"
                >
                  <MapPin className="mr-2 h-4 w-4" />
                  {t('palace.tab.quarters')}
                </TabsTrigger>
                <TabsTrigger
                  value="announcements"
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium"
                >
                  <FileText className="mr-2 h-4 w-4" />
                  {t('palace.tab.announcements')}
                </TabsTrigger>
                <TabsTrigger
                  value="gallery"
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium"
                >
                  <ImageIcon className="mr-2 h-4 w-4" />
                  {t('palace.tab.gallery')}
                </TabsTrigger>
                <TabsTrigger
                  value="audience"
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium"
                >
                  <Send className="mr-2 h-4 w-4" />
                  {t('palace.tab.audience')}
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>
      </section>

      {/* Main Tab Content Container */}
      <div className="container mx-auto px-4 py-12 lg:px-8">
        {/* TAB 1: AYANGBUREN PROFILE (FR-PAL-01) */}
        {activeTab === 'profile' && (
          <div className="space-y-12">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-5 items-center">
              <div className="lg:col-span-2">
                <div className="relative">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl shadow-2xl">
                    <img
                      src="https://images.pexels.com/photos/31779717/pexels-photo-31779717.jpeg?auto=compress&cs=tinysrgb&h=800&w=640"
                      alt={t('palace.oni.title')}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="absolute -left-4 -top-4 h-24 w-24 rounded-tl-2xl border-l-4 border-t-4 border-gold" />
                  <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-br-2xl border-b-4 border-r-4 border-gold" />
                </div>
              </div>

              <div className="lg:col-span-3">
                <Badge variant="outline" className="mb-3 border-gold/30 text-primary">
                  <Crown className="mr-1.5 h-3.5 w-3.5" />
                  {t('home.oni.current')}
                </Badge>
                <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('palace.oni.title')}</h2>
                <p className="mt-1 text-sm font-medium uppercase tracking-wider text-gold/80">{t('palace.oni.role')}</p>
                <p className="mt-6 text-base leading-relaxed text-muted-foreground">{t('palace.oni.bio')}</p>

                <div className="mt-8 grid grid-cols-2 gap-4">
                  <div className="rounded-xl border border-border/60 bg-muted/30 p-4">
                    <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      {t('palace.oni.reignLabel')}
                    </div>
                    <div className="mt-1 font-display text-lg font-bold text-primary">{t('palace.oni.reignValue')}</div>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-muted/30 p-4">
                    <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      {t('palace.oni.dynastyLabel')}
                    </div>
                    <div className="mt-1 font-display text-lg font-bold text-primary">{t('palace.oni.dynastyValue')}</div>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-4">
                  <Button onClick={() => setActiveTab('audience')} size="lg" className="bg-gradient-to-r from-primary to-gold text-white">
                    <Send className="mr-2 h-4 w-4" />
                    {t('cta.audience')}
                  </Button>
                  <Button onClick={() => setActiveTab('lineage')} variant="outline" size="lg" className="border-primary/30">
                    <Sparkles className="mr-2 h-4 w-4" />
                    {t('palace.lineage.title')}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ROYAL LINEAGE & PAST AYANGBURENS (FR-PAL-01) */}
        {activeTab === 'lineage' && (
          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <Badge variant="outline" className="mb-3 border-primary/30 text-primary">
                <Crown className="mr-1.5 h-3.5 w-3.5" />
                {language === 'en' ? 'Royal Heritage' : 'Àṣà Ọba'}
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('palace.lineage.title')}</h2>
              <p className="mt-2 text-muted-foreground">{t('palace.lineage.subtitle')}</p>
            </div>

            {/* Lineage Search Bar */}
            <div className="max-w-md mx-auto relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t('palace.lineage.searchPlaceholder')}
                value={lineageSearch}
                onChange={(e) => setLineageSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Lineage Timeline / Grid */}
            <div className="relative mx-auto max-w-3xl pt-4">
              <div className="absolute left-4 top-0 h-full w-0.5 bg-gradient-to-b from-gold via-primary to-gold/30 sm:left-6" />

              {filteredLineage.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground border border-dashed rounded-xl">
                  {language === 'en' ? 'No monarchs found matching your search.' : 'Kò sí ọba tí ó bá ìbéèrè rẹ.'}
                </div>
              ) : (
                filteredLineage.map((entry) => (
                  <div key={entry.order} className="relative mb-8 flex items-start gap-4 sm:gap-6">
                    <div
                      className={`relative z-10 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold shadow-lg sm:h-12 sm:w-12 sm:text-sm ${
                        entry.isCurrent
                          ? 'bg-gold text-black ring-4 ring-gold/30 animate-pulse'
                          : 'bg-gradient-to-br from-primary to-gold text-primary-foreground'
                      }`}
                    >
                      {entry.order}
                    </div>

                    <Card className={`flex-1 border-border/60 p-5 shadow-sm transition-all hover:border-gold/40 hover:shadow-md ${entry.isCurrent ? 'border-gold/60 bg-gold/5' : ''}`}>
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <h3 className="font-display text-lg font-bold flex items-center gap-2">
                            {entry.name}
                            {entry.isCurrent && (
                              <Badge className="bg-gold text-black text-[10px] uppercase font-bold">
                                {t('home.oni.current')}
                              </Badge>
                            )}
                          </h3>
                          {entry.dynasty && (
                            <p className="text-xs text-primary font-medium">{entry.dynasty}</p>
                          )}
                        </div>
                        <span className="flex-shrink-0 text-xs font-semibold text-gold sm:text-sm">{entry.reign}</span>
                      </div>
                      {entry.note && (
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{entry.note}</p>
                      )}
                    </Card>
                  </div>
                ))
              )}
            </div>

            <p className="mx-auto max-w-2xl rounded-lg bg-gold/5 p-4 text-center text-xs text-muted-foreground border border-gold/20">
              {t('palace.lineage.note')}
            </p>
          </div>
        )}

        {/* TAB 3: FOUNDING STORY & HISTORY (FR-PAL-02) */}
        {activeTab === 'history' && (
          <div className="max-w-4xl mx-auto space-y-12">
            {/* Founding Story */}
            <Card className="border-border/60 p-6 sm:p-8 shadow-md bg-gradient-to-br from-card to-secondary/10">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/15 text-gold">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div>
                  <Badge variant="outline" className="border-gold/30 text-gold mb-1">
                    {language === 'en' ? 'Cosmology & Creation' : 'Ìdásílẹ̀ Ayé'}
                  </Badge>
                  <h2 className="font-display text-2xl font-bold sm:text-3xl">{t('palace.founding.title')}</h2>
                </div>
              </div>

              <div className="prose prose-lg max-w-none space-y-4 text-muted-foreground leading-relaxed">
                <p>{t('palace.founding.body1')}</p>
                <p>{t('palace.founding.body2')}</p>
              </div>
            </Card>

            {/* Historical Evolution */}
            <Card className="border-border/60 p-6 sm:p-8 shadow-md">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <BookOpen className="h-6 w-6" />
                </div>
                <div>
                  <Badge variant="outline" className="border-primary/30 text-primary mb-1">
                    {language === 'en' ? 'Heritage & Artistry' : 'Ìtàn & Ọnà'}
                  </Badge>
                  <h2 className="font-display text-2xl font-bold sm:text-3xl">{t('palace.history.title')}</h2>
                </div>
              </div>

              <div className="prose prose-lg max-w-none space-y-4 text-muted-foreground leading-relaxed">
                <p>{t('palace.history.body1')}</p>
                <p>{t('palace.history.body2')}</p>
              </div>
            </Card>
          </div>
        )}

        {/* TAB 4: THE QUARTERS OF IKORODU (FR-PAL-02) */}
        {activeTab === 'quarters' && (
          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <Badge variant="outline" className="mb-3 border-primary/30 text-primary">
                <MapPin className="mr-1.5 h-3.5 w-3.5" />
                {language === 'en' ? 'Traditional Quarters' : 'Àwọn Àdúgbò'}
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('palace.quarters.title')}</h2>
              <p className="mt-2 text-muted-foreground">{t('palace.quarters.subtitle')}</p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {quarters.map((q, i) => (
                <Card
                  key={q.id}
                  className="group border-border/60 p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-gold/40 hover:shadow-lg"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-gold/10 font-display text-lg font-bold text-primary transition-all group-hover:from-primary group-hover:to-gold group-hover:text-primary-foreground">
                      {i + 1}
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-display text-xl font-bold">{q.name[language]}</h3>
                      <div className="text-xs font-semibold text-primary">
                        <span className="text-muted-foreground font-normal">{t('palace.quarters.chiefTitle')}: </span>
                        {q.chief[language]}
                      </div>
                      <div className="text-xs text-gold font-medium flex items-center gap-1">
                        <MapPin className="h-3 w-3 flex-shrink-0" />
                        <span>{q.landmark[language]}</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{q.description[language]}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: PALACE ANNOUNCEMENTS & OFFICIAL STATEMENTS (FR-PAL-03) */}
        {activeTab === 'announcements' && (
          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <Badge variant="outline" className="mb-3 border-primary/30 text-primary">
                <FileText className="mr-1.5 h-3.5 w-3.5" />
                {t('palace.announcements.title')}
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('palace.announcements.title')}</h2>
              <p className="mt-2 text-muted-foreground">{t('palace.announcements.subtitle')}</p>
            </div>

            {/* Filter Category Tabs */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {[
                { key: 'all', label: t('palace.announcements.filterAll') },
                { key: 'decree', label: t('palace.announcements.filterDecree') },
                { key: 'press_release', label: t('palace.announcements.filterPress') },
                { key: 'statement', label: t('palace.announcements.filterStatement') },
              ].map((filter) => (
                <Button
                  key={filter.key}
                  variant={statementCategory === filter.key ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatementCategory(filter.key)}
                  className="rounded-full"
                >
                  {filter.label}
                </Button>
              ))}
            </div>

            {/* List of Statements */}
            <div className="grid grid-cols-1 gap-6">
              {filteredStatements.map((stmt) => (
                <Card key={stmt.id} className={`border-border/60 p-6 shadow-md transition-all hover:border-gold/40 ${stmt.urgent ? 'border-l-4 border-l-destructive bg-destructive/5' : ''}`}>
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className="bg-primary/10 text-primary border-primary/20 capitalize">
                          {stmt.category.replace('_', ' ')}
                        </Badge>
                        {stmt.urgent && (
                          <Badge variant="destructive" className="animate-pulse">
                            {language === 'en' ? 'Urgent Decree' : 'Ìkéde Pàtàkì'}
                          </Badge>
                        )}
                        <span className="text-xs font-mono text-muted-foreground">{t('palace.announcements.ref')}: {stmt.refNumber}</span>
                      </div>

                      <h3 className="font-display text-xl font-bold leading-snug">{stmt.title[language]}</h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">{stmt.excerpt[language]}</p>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-2">
                        <span>{formatDate(stmt.date, language)}</span>
                        <span>•</span>
                        <span className="font-medium text-primary">{stmt.issuedBy[language]}</span>
                      </div>
                    </div>

                    <Button
                      onClick={() => setSelectedStatement(stmt)}
                      variant="outline"
                      size="sm"
                      className="border-primary/30 flex-shrink-0 self-start md:self-center"
                    >
                      {t('palace.announcements.readFull')}
                      <ChevronRight className="ml-1.5 h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>

            {/* Dialog Modal for Full Statement */}
            <Dialog open={!!selectedStatement} onOpenChange={(open) => !open && setSelectedStatement(null)}>
              {selectedStatement && (
                <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
                  <DialogHeader>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className="bg-gold/15 text-primary border-gold/30 capitalize">
                        {selectedStatement.category.replace('_', ' ')}
                      </Badge>
                      <span className="text-xs font-mono text-muted-foreground">{selectedStatement.refNumber}</span>
                    </div>
                    <DialogTitle className="font-display text-2xl font-bold leading-snug">
                      {selectedStatement.title[language]}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground pt-1">
                      {selectedStatement.issuedBy[language]} • {formatDate(selectedStatement.date, language)}
                    </DialogDescription>
                  </DialogHeader>

                  <div className="mt-4 border-t border-border pt-4 text-sm leading-relaxed space-y-4 text-muted-foreground">
                    <p className="font-medium text-foreground">{selectedStatement.excerpt[language]}</p>
                    <p className="whitespace-pre-line">{selectedStatement.body[language]}</p>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <Button onClick={() => setSelectedStatement(null)} variant="outline">
                      {t('palace.announcements.close')}
                    </Button>
                  </div>
                </DialogContent>
              )}
            </Dialog>
          </div>
        )}

        {/* TAB 6: EVENT PHOTO & VIDEO GALLERY (FR-PAL-04) */}
        {activeTab === 'gallery' && (
          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <Badge variant="outline" className="mb-3 border-primary/30 text-primary">
                <ImageIcon className="mr-1.5 h-3.5 w-3.5" />
                {t('palace.gallery.title')}
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('palace.gallery.title')}</h2>
              <p className="mt-2 text-muted-foreground">{t('palace.gallery.subtitle')}</p>
            </div>

            {/* Gallery Event Filters & Media Filters */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/60 pb-4">
              {/* Event Filter */}
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { key: 'all', label: t('palace.gallery.filterAllEvents') },
                  { key: 'olojo', label: t('palace.gallery.filterOlojo') },
                  { key: 'edi', label: t('palace.gallery.filterEdi') },
                  { key: 'audience', label: t('palace.gallery.filterAudience') },
                  { key: 'heritage', label: t('palace.gallery.filterHeritage') },
                  { key: 'youth', label: t('palace.gallery.filterYouth') },
                ].map((ev) => (
                  <Button
                    key={ev.key}
                    variant={galleryEvent === ev.key ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setGalleryEvent(ev.key)}
                    className="rounded-full text-xs"
                  >
                    {ev.label}
                  </Button>
                ))}
              </div>

              {/* Media Type Filter */}
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <Button
                  variant={galleryMediaType === 'all' ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => setGalleryMediaType('all')}
                  className="text-xs"
                >
                  {t('palace.gallery.filterAllMedia')}
                </Button>
                <Button
                  variant={galleryMediaType === 'photo' ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => setGalleryMediaType('photo')}
                  className="text-xs"
                >
                  <ImageIcon className="mr-1 h-3.5 w-3.5" />
                  {t('palace.gallery.filterPhotos')}
                </Button>
                <Button
                  variant={galleryMediaType === 'video' ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => setGalleryMediaType('video')}
                  className="text-xs"
                >
                  <Video className="mr-1 h-3.5 w-3.5" />
                  {t('palace.gallery.filterVideos')}
                </Button>
              </div>
            </div>

            {/* Gallery Grid */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredGallery.map((item) => (
                <Card
                  key={item.id}
                  onClick={() => setSelectedGalleryItem(item)}
                  className="group relative cursor-pointer overflow-hidden border-border/60 shadow-md transition-all hover:-translate-y-1 hover:border-gold/40 hover:shadow-xl"
                >
                  <div className="relative aspect-video overflow-hidden bg-black">
                    <img
                      src={item.src}
                      alt={item.title[language]}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-90"
                      loading="lazy"
                    />

                    {/* Media Type Badge */}
                    <div className="absolute left-3 top-3">
                      <Badge className="bg-black/70 text-white backdrop-blur-sm border-white/20">
                        {item.type === 'video' ? (
                          <>
                            <Video className="mr-1 h-3 w-3 text-gold" />
                            {language === 'en' ? 'Video' : 'Fídíò'}
                          </>
                        ) : (
                          <>
                            <ImageIcon className="mr-1 h-3 w-3 text-gold" />
                            {language === 'en' ? 'Photo' : 'Fọ́tò'}
                          </>
                        )}
                      </Badge>
                    </div>

                    {/* Play Button Overlay for Videos */}
                    {item.type === 'video' && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gold/90 text-black shadow-lg transition-transform group-hover:scale-110">
                          <Play className="h-6 w-6 fill-current ml-0.5" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-4 space-y-1">
                    <Badge variant="outline" className="text-[10px] border-primary/30 text-primary">
                      {item.eventName[language]}
                    </Badge>
                    <h3 className="font-display text-base font-bold leading-snug transition-colors group-hover:text-primary">
                      {item.title[language]}
                    </h3>
                    <p className="text-xs text-muted-foreground">{formatDate(item.date, language)}</p>
                  </div>
                </Card>
              ))}
            </div>

            {/* Gallery Item Modal */}
            <Dialog open={!!selectedGalleryItem} onOpenChange={(open) => !open && setSelectedGalleryItem(null)}>
              {selectedGalleryItem && (
                <DialogContent className="max-w-3xl">
                  <DialogHeader>
                    <Badge className="w-fit mb-1 bg-gold/15 text-primary border-gold/30">
                      {selectedGalleryItem.eventName[language]}
                    </Badge>
                    <DialogTitle className="font-display text-xl font-bold">
                      {selectedGalleryItem.title[language]}
                    </DialogTitle>
                  </DialogHeader>

                  <div className="mt-2 space-y-4">
                    {selectedGalleryItem.type === 'video' ? (
                      <div className="relative aspect-video overflow-hidden rounded-xl bg-black shadow-lg">
                        <iframe
                          src={selectedGalleryItem.videoUrl || 'https://www.youtube.com/embed/dQw4w9WgXcQ'}
                          title={selectedGalleryItem.title[language]}
                          className="h-full w-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    ) : (
                      <div className="relative aspect-video overflow-hidden rounded-xl bg-muted">
                        <img
                          src={selectedGalleryItem.src}
                          alt={selectedGalleryItem.title[language]}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </div>
                    )}

                    {selectedGalleryItem.description && (
                      <p className="text-sm text-muted-foreground">{selectedGalleryItem.description[language]}</p>
                    )}
                  </div>
                </DialogContent>
              )}
            </Dialog>
          </div>
        )}

        {/* TAB 7: AUDIENCE REQUEST FORM ROUTED TO PALACE SECRETARY (FR-PAL-05) */}
        {activeTab === 'audience' && (
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="text-center">
              <Badge variant="outline" className="mb-3 border-gold/40 text-primary">
                <Send className="mr-1.5 h-3.5 w-3.5" />
                {t('palace.audience.title')}
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('palace.audience.title')}</h2>
              <p className="mt-2 text-muted-foreground">{t('palace.audience.subtitle')}</p>
            </div>

            {/* Routing Notice */}
            <div className="flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-primary">
              <ShieldCheck className="h-5 w-5 flex-shrink-0 text-gold" />
              <span>{t('palace.audience.routedInfo')}</span>
            </div>

            <Card className="border-border/60 p-6 sm:p-8 shadow-lg">
              {audienceSubmitted ? (
                <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="font-display text-2xl font-bold">{t('palace.audience.successTitle')}</h3>
                  <p className="max-w-md text-sm text-muted-foreground leading-relaxed">
                    {t('palace.audience.successBody')}
                  </p>
                  <div className="rounded-xl border border-gold/40 bg-gold/5 px-6 py-3">
                    <span className="text-xs uppercase tracking-wider text-muted-foreground block">{t('palace.audience.refCode')}</span>
                    <span className="font-display text-xl font-bold text-primary">{audienceRef}</span>
                  </div>
                  <Button onClick={resetAudienceForm} variant="outline" className="mt-4 border-primary/30">
                    {t('contact.audience.success.another')}
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleAudienceSubmit} className="space-y-4" noValidate>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="audience-name" className="mb-1.5 block text-sm font-medium">
                        {t('palace.audience.name')} <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="audience-name"
                        value={audienceForm.name}
                        onChange={(e) => setAudienceForm({ ...audienceForm, name: e.target.value })}
                        className={audienceErrors.name ? 'border-destructive' : ''}
                      />
                      {audienceErrors.name && (
                        <p className="mt-1 text-xs text-destructive flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          {audienceErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="audience-contact" className="mb-1.5 block text-sm font-medium">
                        {t('palace.audience.contact')} <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="audience-contact"
                        value={audienceForm.contact}
                        onChange={(e) => setAudienceForm({ ...audienceForm, contact: e.target.value })}
                        className={audienceErrors.contact ? 'border-destructive' : ''}
                      />
                      {audienceErrors.contact && (
                        <p className="mt-1 text-xs text-destructive flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          {audienceErrors.contact}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="audience-title" className="mb-1.5 block text-sm font-medium">
                        {t('palace.audience.titleRole')}
                      </Label>
                      <Input
                        id="audience-title"
                        placeholder="e.g. Chief, Dr., Ambassador"
                        value={audienceForm.titleRole}
                        onChange={(e) => setAudienceForm({ ...audienceForm, titleRole: e.target.value })}
                      />
                    </div>

                    <div>
                      <Label htmlFor="audience-category" className="mb-1.5 block text-sm font-medium">
                        {t('palace.audience.category')}
                      </Label>
                      <Select
                        value={audienceForm.category}
                        onValueChange={(val) => setAudienceForm({ ...audienceForm, category: val })}
                      >
                        <SelectTrigger id="audience-category">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="courtesy">{t('palace.audience.catCourtesy')}</SelectItem>
                          <SelectItem value="research">{t('palace.audience.catResearch')}</SelectItem>
                          <SelectItem value="diplomatic">{t('palace.audience.catDiplomatic')}</SelectItem>
                          <SelectItem value="community">{t('palace.audience.catCommunity')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="audience-date" className="mb-1.5 block text-sm font-medium">
                      {t('palace.audience.preferredDate')}
                    </Label>
                    <Input
                      id="audience-date"
                      type="date"
                      value={audienceForm.preferredDate}
                      onChange={(e) => setAudienceForm({ ...audienceForm, preferredDate: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="audience-letter" className="mb-1.5 block text-sm font-medium">
                      {t('palace.audience.letter')} <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                      id="audience-letter"
                      rows={5}
                      value={audienceForm.letter}
                      onChange={(e) => setAudienceForm({ ...audienceForm, letter: e.target.value })}
                      className={audienceErrors.letter ? 'border-destructive' : ''}
                      placeholder="Specify meeting objectives, delegation members, and agenda..."
                    />
                    {audienceErrors.letter && (
                      <p className="mt-1 text-xs text-destructive flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {audienceErrors.letter}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full bg-gradient-to-r from-primary to-gold font-semibold shadow-md shadow-primary/20 hover:shadow-lg"
                  >
                    {t('palace.audience.submitBtn')}
                    <Send className="ml-2 h-4 w-4" />
                  </Button>
                </form>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}