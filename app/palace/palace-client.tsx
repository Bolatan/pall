'use client';
import {quarterChiefPlacement,quarterPlacementKey} from '@/lib/chief-placement';
import {useCommunity} from '@/components/community-provider';
import {RoyalImageCredit} from '@/components/royal-portrait';
import {asText} from '@/lib/cms';
import {IfeShowcase} from '@/components/ife-showcase';
import {QuarterLocationDetails} from '@/components/quarter-location-details';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {palaceTab,type PalaceTab} from '@/lib/palace-tabs';
import {cmsUrl,safeMediaUrl} from '@/lib/cms';
import {CulturalLineage} from '@/components/cultural-lineage';
import {GalleryLightbox,type GalleryAsset} from '@/components/gallery-lightbox';
import {RoyalAudienceForm} from '@/components/royal-audience-form';

import { HeroBackdrop } from '@/components/hero-backdrop';

import { ifeImages } from '@/lib/ife-theme';
import React, { useState, useMemo, useEffect } from 'react';
import {
  Crown,
  ArrowRight,
  Sparkles,
  MapPin,
  BookOpen,
  Calendar,
  Search,
  Video,
  Image as ImageIcon,
  FileText,
  Send,
  Play,
  X,
  ExternalLink,
  ChevronRight,
  Building2,
  Clock,
  Mail,
  Phone,
  MessageCircle,
} from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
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

export function PalacePageClient({initialTab='profile'}:{initialTab?:PalaceTab}) {
  const { t, language } = useLanguage();
  const {publishedChiefs}=useCommunity();
  const router=useRouter();
  const [activeTab, setActiveTab] = useState<PalaceTab>(initialTab);
  useEffect(()=>setActiveTab(initialTab),[initialTab]);
  function selectTab(value:string){
    const tab=palaceTab(value);setActiveTab(tab);
    const query=new URLSearchParams(window.location.search);
    if(tab==='profile')query.delete('tab');else query.set('tab',tab);
    router.replace('/palace'+(query.size?'?'+query.toString():''),{scroll:false});
  }

  // Lineage search
  const [lineageSearch, setLineageSearch] = useState('');

  // Statements filter & modal
  const [statementCategory, setStatementCategory] = useState<string>('all');
  const [selectedStatement, setSelectedStatement] = useState<PalaceStatement | null>(null);

  // Gallery filter & media modal
  const [galleryEvent, setGalleryEvent] = useState<string>('all');
  const [galleryMediaType, setGalleryMediaType] = useState<'all' | 'photo' | 'video'>('all');
  const [selectedGalleryItem, setSelectedGalleryItem] = useState<GalleryItem | null>(null);


  // Lineage filtered list
  const filteredLineage = useMemo(() => {
    if (!lineageSearch.trim()) return royalLineage;
    const query = lineageSearch.toLowerCase();
    return royalLineage.filter(
      (entry) =>
        String(entry.name||'').toLowerCase().includes(query) ||
        String(entry.reign||'').toLowerCase().includes(query) ||
        String((entry as any).successionNumber||'')===query ||
        (entry.dynasty && entry.dynasty.toLowerCase().includes(query)) ||
        (entry.note && entry.note.toLowerCase().includes(query))
    );
  }, [lineageSearch]);

  // Filtered Palace Statements
  const filteredStatements = useMemo(() => {
    return palaceStatements.filter(s => statementCategory === 'all' || s.category === statementCategory).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
  }, [statementCategory]);

  // Filtered Gallery Items
  const filteredGallery = useMemo(() => {
    return galleryItems.filter((item) => {
      const matchesEvent = galleryEvent === 'all' || item.event === galleryEvent;
      const matchesMedia = galleryMediaType === 'all' || item.type === galleryMediaType;
      return matchesEvent && matchesMedia;
    });
  }, [galleryEvent, galleryMediaType]);

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="hero-section relative min-h-[50vh] overflow-hidden">
        <HeroBackdrop src={ifeImages.palace} alt={t('palace.title')} />

        <div className="container relative z-10 mx-auto flex min-h-[50vh] flex-col justify-end px-4 pb-12 pt-12 lg:px-8">
          <div className="flex w-fit max-w-full flex-col items-center self-start">
            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {t('palace.title')}
            </h1>
            <Badge className="ife-hero-badge mt-1 w-fit border-[#d6b86e] bg-[#10382a] text-[#f7e4b3] hover:bg-[#10382a]">
              <Crown className="mr-1.5 h-3.5 w-3.5" />
              {t('palace.hero.badge')}
            </Badge>
          </div>
          <p className="mt-4 max-w-2xl text-lg text-white">{t('palace.subtitle')}</p>
        </div>
      </section>

      {/* Navigation Tabs Header */}
      <section className="sticky top-16 z-30 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex overflow-x-auto py-3 no-scrollbar">
            <Tabs value={activeTab} onValueChange={selectTab} className="w-full">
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
                <TabsTrigger value="ooni-news" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium"><FileText className="mr-2 h-4 w-4"/>{language==='en'?'Ooni in the News':'Ọọ̀ni nínú ìròyìn'}</TabsTrigger>
                <TabsTrigger value="ooni-gallery" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium"><ImageIcon className="mr-2 h-4 w-4"/>{language==='en'?'Ooni’s Gallery':'Àwòrán Ọọ̀ni'}</TabsTrigger>
                <Link href="/chiefs" className="inline-flex items-center rounded-lg px-4 py-2 text-sm font-medium hover:bg-muted"><Crown className="mr-2 h-4 w-4"/>{language==='en'?'Chiefs':'Àwọn ìjòyè'}</Link>
                <Link href="/palace/departments" className="inline-flex items-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium hover:bg-muted">{language==='en'?'Palace Departments':'Àwọn ẹ̀ka ààfin'}</Link>
                <Link href="/palace/isoro-priests" className="inline-flex items-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium hover:bg-muted">{language==='en'?'Isoro Priests':'Àwọn Ìsòrò'}</Link>
                <Link href="/palace/emese" className="inline-flex items-center rounded-lg px-4 py-2 text-sm font-medium hover:bg-muted">Emese</Link>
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
        {/* TAB 1: OONI PROFILE (FR-PAL-01) */}
        {activeTab === 'profile' && (
          <div className="ife-section-enter space-y-12">
            <div className="flow-root px-4">
              <div className="mx-auto mb-8 w-full max-w-[280px] sm:float-left sm:mr-10 sm:mb-6 sm:w-[36%]">
                <div className="relative">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl shadow-2xl">
                    <img
                      src={ifeImages.ooni}
                      alt={t('palace.oni.title')}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="absolute -left-4 -top-4 h-24 w-24 rounded-tl-2xl border-l-4 border-t-4 border-gold" />
                  <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-br-2xl border-b-4 border-r-4 border-gold" />
                </div>
              </div>

              <div>
                <Badge variant="outline" className="mb-3 border-gold/30 text-primary">
                  <Crown className="mr-1.5 h-3.5 w-3.5" />
                  {t('home.oni.current')}
                </Badge>
                <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('palace.oni.title')}</h2>
                <p className="mt-1 text-sm font-medium uppercase tracking-wider text-gold/80">{t('palace.oni.role')}</p>
                <p className="mt-6 text-base leading-relaxed text-muted-foreground">{t('palace.oni.bio')}</p>

                <div className="clear-both mt-8 grid grid-cols-2 gap-4">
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
                  <Button onClick={() => selectTab('audience')} size="lg" className="bg-gradient-to-r from-primary to-gold text-white">
                    <Send className="mr-2 h-4 w-4" />
                    {t('cta.audience')}
                  </Button>
                  <Button onClick={() => selectTab('lineage')} variant="outline" size="lg" className="border-primary/30">
                    <Sparkles className="mr-2 h-4 w-4" />
                    {t('palace.lineage.title')}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ROYAL LINEAGE & PAST OONIS (FR-PAL-01) */}
        {activeTab === 'lineage' && (
          <div className="ife-section-enter space-y-8">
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

            <div className="mx-auto max-w-4xl">{filteredLineage.length?<CulturalLineage rows={filteredLineage as any[]}/>:<div className="culture-empty">No published monarchs match your search.</div>}</div>
            <p className="mx-auto max-w-2xl rounded-lg bg-gold/5 p-4 text-center text-xs text-muted-foreground border border-gold/20">
              {t('palace.lineage.note')}
            </p>
          </div>
        )}

        {/* TAB 3: FOUNDING STORY & HISTORY (FR-PAL-02) */}
        {activeTab === 'history' && (
          <div className="ife-section-enter max-w-4xl mx-auto space-y-12">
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

        {/* TAB 4: THE QUARTERS OF ILE-IFE (FR-PAL-02) */}
        {activeTab === 'quarters' && (
          <div className="ife-section-enter space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <Badge variant="outline" className="mb-3 border-primary/30 text-primary">
                <MapPin className="mr-1.5 h-3.5 w-3.5" />
                {language === 'en' ? 'Traditional Quarters' : 'Àwọn Àdúgbò'}
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('palace.quarters.title')}</h2>
              <p className="mt-2 text-muted-foreground">{t('palace.quarters.subtitle')}</p>
            </div>

            <div className="flex justify-end"><Link className="culture-link" href="/explore">Explore quarters on the map<ArrowRight className="h-4 w-4"/></Link></div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {!quarters.length&&<div className="culture-empty">No traditional quarter profiles have been published yet.</div>}{quarters.map((q) => {const key=quarterPlacementKey(q),chief=key?publishedChiefs.find(c=>quarterChiefPlacement(c)===key):undefined;return (
                <Card
                  key={q.id}
                  className="culture-panel group p-6 transition-all hover:shadow-lg"
                >
                  {(q as any).image&&<img src={(q as any).image} alt="" className="mb-4 aspect-video w-full rounded-lg object-cover" loading="lazy"/>}<div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-gold/10 font-display text-lg font-bold text-primary transition-all group-hover:from-primary group-hover:to-gold group-hover:text-primary-foreground">
                      <MapPin className="h-5 w-5"/>
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-display text-xl font-bold">{q.name[language]}</h3>
                      <div className="text-xs font-semibold text-primary">
                        <span className="text-muted-foreground font-normal">{t('palace.quarters.chiefTitle')}: </span>
                        {chief?asText(chief.title,language):q.chief[language]}
                      </div>
                      <div className="text-xs text-gold font-medium flex items-center gap-1">
                        <MapPin className="h-3 w-3 flex-shrink-0" />
                        <span>{q.landmark[language]}</span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{q.description[language]}</p><QuarterLocationDetails data={q} language={language}/>{(q as any).cmsSlug&&<Link className="culture-link text-sm" href={'/content/'+encodeURIComponent((q as any).cmsSlug)}>Quarter profile</Link>}
                    </div>
                  </div>
                  {chief&&<div className="mt-5 border-t border-gold/30 pt-4 space-y-2"><h4 className="font-display text-lg font-bold text-primary">{asText(chief.name,language)}</h4><p className="text-sm font-semibold">{asText(chief.title,language)}</p>{safeMediaUrl(chief.image)&&<img src={safeMediaUrl(chief.image)} alt={asText(chief.name,language)} loading="lazy" className="max-h-40 w-full object-contain"/>}<RoyalImageCredit row={chief}/><p className="text-sm text-muted-foreground">{asText(chief.bio,language)}</p>{chief.referenceDate&&<p className="text-xs text-muted-foreground">{language==='en'?'Evidence date':'Ọjọ́ ẹ̀rí'}: {chief.referenceDate}</p>}{(chief as any).cmsSlug&&<Link className="culture-link text-sm" href={cmsUrl((chief as any).cmsSlug)}>{language==='en'?'View chief profile':'Wo àkọsílẹ̀ ìjòyè'}</Link>}{safeMediaUrl(chief.sourceUrl)&&<a className="block text-sm text-primary underline" href={safeMediaUrl(chief.sourceUrl)} target="_blank" rel="noopener noreferrer">{chief.sourceLabel||'Source'}</a>}</div>}
                </Card>
              );})}
            </div>
          </div>
        )}

        {/* TAB 5: PALACE ANNOUNCEMENTS & OFFICIAL STATEMENTS (FR-PAL-03) */}
        {activeTab === 'announcements' && (
          <div className="ife-section-enter space-y-8">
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
                { key: 'announcement', label: language === 'en' ? 'Announcements' : 'Ìkéde' },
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
              {!filteredStatements.length&&<div className="culture-empty">{language==='en'?'No published statements match this category.':'Kò sí ìkéde tí a tẹ̀ jáde nínú ẹ̀ka yìí.'}</div>}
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
                        {stmt.refNumber&&<span className="text-xs font-mono text-muted-foreground">{t('palace.announcements.ref')}: {stmt.refNumber}</span>}
                        {stmt.reportedSummary&&<Badge variant="outline">{language==='en'?'Archived report':'Ìròyìn àtijọ́'}</Badge>}
                      </div>

                      <h3 className="font-display text-xl font-bold leading-snug">{stmt.title[language]}</h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">{stmt.excerpt[language]}</p>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-2">
                        <span>{stmt.reportedSummary&&(language==='en'?'Reported: ':'Ọjọ́ ìròyìn: ')}{formatDate(stmt.date, language)}</span>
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
                      {stmt.reportedSummary?(language==='en'?'Read summary':'Ka àkótán'):t('palace.announcements.readFull')}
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
                      {selectedStatement.refNumber&&<span className="text-xs font-mono text-muted-foreground">{selectedStatement.refNumber}</span>}
                    </div>
                    <DialogTitle className="font-display text-2xl font-bold leading-snug">
                      {selectedStatement.title[language]}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground pt-1">
                      {selectedStatement.issuedBy[language]} • {selectedStatement.reportedSummary&&(language==='en'?'Reported: ':'Ọjọ́ ìròyìn: ')}{formatDate(selectedStatement.date, language)}
                    </DialogDescription>
                  </DialogHeader>

                  <div className="mt-4 border-t border-border pt-4 text-sm leading-relaxed space-y-4 text-muted-foreground">
                    {selectedStatement.reportedSummary&&<p className="rounded border border-gold/40 bg-gold/10 p-3 text-sm text-foreground">{language==='en'?'Archival summary of a publicly reported palace statement, not the original release.':'Àkótán ìkéde ààfin tí a ròyìn ní gbangba ni èyí, kì í ṣe ìkéde ìpilẹ̀ṣẹ̀.'}</p>}
                    <p className="font-medium text-foreground">{selectedStatement.excerpt[language]}</p>
                    <p className="whitespace-pre-line">{selectedStatement.body[language]}</p>
                    {[{url:selectedStatement.sourceUrl,label:selectedStatement.sourceLabel},{url:selectedStatement.additionalSourceUrl,label:selectedStatement.additionalSourceLabel}].filter(s=>s.url&&/^https:\/\//i.test(s.url)&&safeMediaUrl(s.url)).map(s=><p key={s.url}><a className="text-primary underline break-words" href={s.url} target="_blank" rel="noopener noreferrer">{s.label||'Source'} <ExternalLink className="inline h-3.5 w-3.5"/></a></p>)}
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
          <div className="ife-section-enter space-y-8">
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
              {!filteredGallery.length&&<div className="culture-empty col-span-full">No published media matches these filters.</div>}
              {filteredGallery.map((item) => (
                <Card
                  key={item.id}
                  className="group relative overflow-hidden border-border/60 shadow-md transition-all hover:-translate-y-1 hover:border-gold/40 hover:shadow-xl"
                >
                  <button type="button" onClick={() => setSelectedGalleryItem(item)} aria-label={'Open media: '+item.title[language]} className="relative block w-full aspect-video overflow-hidden bg-black focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold">
                    {item.src?<img src={item.src} alt={item.title[language]} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.025]" loading="lazy"/>:<div className="h-full grid place-items-center text-white"><Video className="h-12 w-12"/></div>}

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
                          <Play weight="fill" className="h-6 w-6 fill-current ml-0.5" />
                        </div>
                      </div>
                    )}
                  </button>

                  <div className="p-4 space-y-1">
                    <Badge variant="outline" className="text-[10px] border-primary/30 text-primary">
                      {item.eventName[language]}
                    </Badge>
                    <h3 className="font-display text-base font-bold leading-snug transition-colors group-hover:text-primary">
                      {item.cmsSlug?<Link href={cmsUrl(item.cmsSlug)} className="hover:underline">{item.title[language]}</Link>:item.title[language]}
                    </h3>
                    <p className="text-xs text-muted-foreground">{formatDate(item.date, language)}</p>
                    {item.cmsSlug&&<Button asChild variant="outline" size="sm" className="mt-2"><Link href={cmsUrl(item.cmsSlug)}>{language==='yo'?'Àlàyé':'View details'}<ChevronRight className="ml-1 h-4 w-4"/></Link></Button>}
                  </div>
                </Card>
              ))}
            </div>

            <GalleryLightbox items={filteredGallery.map<GalleryAsset>(item=>({id:item.id,title:item.title[language],description:item.description?.[language],url:item.type==='video'?item.videoUrl||'':item.src,type:item.type==='video'?'video':'image',poster:item.src}))} selected={selectedGalleryItem?.id||null} onChange={id=>setSelectedGalleryItem(filteredGallery.find(item=>item.id===id)||null)}/>
          </div>
        )}

        {activeTab==='ooni-news'&&<IfeShowcase section="ooniNews"/>}
        {activeTab==='ooni-gallery'&&<IfeShowcase section="ooniGallery"/>}
        {activeTab === 'audience' && (
          <div className="ife-section-enter max-w-3xl mx-auto"><RoyalAudienceForm returnTo="/palace?tab=audience"/></div>
        )}
      </div>
    </div>
  );
}
