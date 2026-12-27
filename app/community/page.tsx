'use client';
import {safeMediaUrl} from '@/lib/cms';
import {RoyalImageCredit} from '@/components/royal-portrait';
import {SignedIn} from '@/components/signed-in';
import {HubWorkspace} from '@/components/hub-workspace';
import {LegacyPreview} from '@/components/legacy-preview';
import {featuredNewsMedia} from "@/lib/cms";
import {CmsRichText,CmsMediaGallery,FeaturedNewsMedia} from '@/components/cms-content-view';
import {cmsUrl,accessLevel} from '@/lib/cms';
import {EventShare} from '@/components/event-share';

import { HeroBackdrop } from '@/components/hero-backdrop';

import { ifeImages } from '@/lib/ife-theme';
import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Newspaper,
  Calendar as CalendarIcon,
  MapPin,
  Users,
  Search,
  AlertTriangle,
  ArrowRight,
  Clock,
  Radio,
  Send,
  PlusCircle,
  CheckCircle2,
  XCircle,
  FileEdit,
  ShieldCheck,
  BellRing,
  Sparkles,
  Info,
  X,
  Check,
  HelpCircle,
  UserCheck,
} from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useLanguage } from '@/components/language-provider';
import { useAuth } from '@/components/auth-provider';
import { useCommunity } from '@/components/community-provider';
import { NewsItemExt, EventItemExt, EventCategoryType, RsvpStatus } from '@/lib/community-store';
import { ContentStatus } from '@/lib/data';
import { cn } from '@/lib/utils';

function formatDate(dateStr: string, lang: string) {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString(lang === 'yo' ? 'yo-NG' : 'en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch (e) {
    return dateStr;
  }
}

export default function CommunityPage() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const {
    publishedNews,
    urgentNotices,
    publishedEvents,
    draftItems,
    reviewItems,
    rsvpToEvent,
    addNewsPost,
    addEventItem,
    updateContentStatus,
    dispatchEmergencyBroadcast,
  } = useCommunity();

  // Broadcast Confirmation Dialog State
  const [broadcastTarget, setBroadcastTarget] = useState<NewsItemExt | null>(null);
  const [broadcastSmsOption, setBroadcastSmsOption] = useState(true);
  const [broadcastEmailOption, setBroadcastEmailOption] = useState(true);
  const [broadcastSuccessMsg, setBroadcastSuccessMsg] = useState('');

  // News State
  const [newsSearch, setNewsSearch] = useState('');
  const [newsCategory, setNewsCategory] = useState<string>('all');
  const [selectedNews, setSelectedNews] = useState<NewsItemExt | null>(null);

  // Event Calendar State
  const [eventCategory, setEventCategory] = useState<string>('all');
  const [selectedEvent, setSelectedEvent] = useState<EventItemExt | null>(null);

  // Workflow / Content Creation Dialog
  const [showWorkflowDialog, setShowWorkflowDialog] = useState(false);
  const [workflowTab, setWorkflowTab] = useState<'create_news' | 'create_event' | 'review_queue'>('create_news');

  // New Post Form State
  const [postTitleEn, setPostTitleEn] = useState('');
  const [postTitleYo, setPostTitleYo] = useState('');
  const [postExcerptEn, setPostExcerptEn] = useState('');
  const [postExcerptYo, setPostExcerptYo] = useState('');
  const [postBodyEn, setPostBodyEn] = useState('');
  const [postBodyYo, setPostBodyYo] = useState('');
  const [postCategory, setPostCategory] = useState<NewsItemExt['category']>('announcement');
  const [postIsUrgent, setPostIsUrgent] = useState(false);
  const [postBroadcastSms, setPostBroadcastSms] = useState(false);
  const [postBroadcastEmail, setPostBroadcastEmail] = useState(false);
  const [postStatus, setPostStatus] = useState<ContentStatus>('published');
  const [formSuccessMessage, setFormSuccessMessage] = useState('');

  // New Event Form State
  const [eventTitleEn, setEventTitleEn] = useState('');
  const [eventTitleYo, setEventTitleYo] = useState('');
  const [eventDescEn, setEventDescEn] = useState('');
  const [eventDescYo, setEventDescYo] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTimeEn, setEventTimeEn] = useState('10:00 AM WAT');
  const [eventTimeYo, setEventTimeYo] = useState('10:00 AM WAT');
  const [eventLocationEn, setEventLocationEn] = useState("Ooni’s Palace, Iremo");
  const [eventLocationYo, setEventLocationYo] = useState('Ilé Ife, Iremo');
  const [eventCatKey, setEventCatKey] = useState<EventCategoryType>('festival');
  const [eventCapacity, setEventCapacity] = useState('500');
  const [eventRsvpEnabled, setEventRsvpEnabled] = useState(true);
  const [eventStatus, setEventStatus] = useState<ContentStatus>('published');

  const isEditorOrAdmin =
    user?.role === 'UNION_OFFICER' ||
    user?.role === 'PALACE_ADMIN' ||
    user?.role === 'USER'; // Allow logged in users to access the content publishing tools for demonstration

  const newsCategories = [
    { value: 'all', key: 'community.news.all' },
    { value: 'announcement', key: 'community.news.category.announcement' },
    { value: 'event', key: 'community.news.category.event' },
    { value: 'festival', key: 'community.news.category.festival' },
    { value: 'community', key: 'community.news.category.community' },
    { value: 'development', key: 'community.news.category.development' },
    { value: 'security', key: 'community.news.category.security' },
    { value: 'emergency', key: 'community.news.category.emergency' },
  ] as const;

  const eventCategories = [
    { value: 'all', label: { en: 'All Event Types', yo: 'Gbogbo Iru Àlejò' } },
    { value: 'festival', label: { en: 'Festivals', yo: 'Àjọyọ̀' } },
    { value: 'meeting', label: { en: 'Meetings', yo: 'Ìpàdé' } },
    { value: 'funeral', label: { en: 'Funerals', yo: 'Ìsìnkú' } },
    { value: 'ceremony', label: { en: 'Ceremonies', yo: 'Ayẹyẹ' } },
    { value: 'community', label: { en: 'Community', yo: 'Àgbègbè' } },
  ] as const;

  // Filtered News
  const filteredNews = useMemo(() => {
    return publishedNews.filter((n) => {
      const matchesSearch =
        !newsSearch ||
        n.title[language].toLowerCase().includes(newsSearch.toLowerCase()) ||
        n.excerpt[language].toLowerCase().includes(newsSearch.toLowerCase()) ||
        n.body[language].toLowerCase().includes(newsSearch.toLowerCase());
      const matchesCategory = newsCategory === 'all' || n.category === newsCategory;
      return matchesSearch && matchesCategory;
    });
  }, [publishedNews, newsSearch, newsCategory, language]);

  // Filtered Events
  const filteredEvents = useMemo(() => {
    return publishedEvents
      .filter((e) => {
        if (eventCategory === 'all') return true;
        return e.categoryKey === eventCategory;
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [publishedEvents, eventCategory]);

  // Handle Post Creation
  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitleEn || !postExcerptEn) return;

    addNewsPost({
      title: { en: postTitleEn, yo: postTitleYo || postTitleEn },
      excerpt: { en: postExcerptEn, yo: postExcerptYo || postExcerptEn },
      body: { en: postBodyEn || postExcerptEn, yo: postBodyYo || postExcerptYo || postExcerptEn },
      category: postCategory,
      urgent: postIsUrgent,
      broadcastSms: postBroadcastSms,
      broadcastEmail: postBroadcastEmail,
      author: user?.name || 'Palace Desk',
      status: postStatus,
      createdBy: user?.id,
    });

    setFormSuccessMessage(
      postStatus === 'published'
        ? language === 'en'
          ? 'News post published successfully!'
          : 'A ti tẹ̀ ìròyìn jade pẹ̀lú àṣeyọrí!'
        : language === 'en'
        ? 'News post submitted to workflow!'
        : 'A ti fi ìròyìn ránṣẹ́ sí ìfọwọ́sí!'
    );

    // Reset Form
    setPostTitleEn('');
    setPostTitleYo('');
    setPostExcerptEn('');
    setPostExcerptYo('');
    setPostBodyEn('');
    setPostBodyYo('');
    setPostIsUrgent(false);
    setPostBroadcastSms(false);
    setPostBroadcastEmail(false);

    setTimeout(() => {
      setFormSuccessMessage('');
      setShowWorkflowDialog(false);
    }, 1800);
  };

  // Handle Event Creation
  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitleEn || !eventDate) return;

    addEventItem({
      title: { en: eventTitleEn, yo: eventTitleYo || eventTitleEn },
      description: { en: eventDescEn || eventTitleEn, yo: eventDescYo || eventTitleYo || eventTitleEn },
      date: eventDate,
      time: { en: eventTimeEn, yo: eventTimeYo },
      location: { en: eventLocationEn, yo: eventLocationYo },
      categoryKey: eventCatKey,
      capacity: parseInt(eventCapacity) || 500,
      rsvpEnabled: eventRsvpEnabled,
      status: eventStatus,
      createdBy: user?.id,
    });

    setFormSuccessMessage(
      language === 'en' ? 'Calendar event added successfully!' : 'A ti fi àlejò kún ìkànnà pẹ̀lú àṣeyọrí!'
    );

    // Reset Event Form
    setEventTitleEn('');
    setEventTitleYo('');
    setEventDescEn('');
    setEventDescYo('');
    setEventDate('');

    setTimeout(() => {
      setFormSuccessMessage('');
      setShowWorkflowDialog(false);
    }, 1800);
  };

  return (
    <div>
      <div data-legacy-preview className="flex flex-col min-h-screen">
      <LegacyPreview module="community"/>
      {/* Hero Section */}
      <section className="hero-section relative min-h-[40vh] overflow-hidden">
        <HeroBackdrop src={ifeImages.olojo} alt="Crowd at the Olojo Festival, 2020" />

        <div className="container relative z-10 mx-auto flex min-h-[40vh] flex-col justify-end px-4 pb-12 pt-12 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <Badge className="border-[#d6b86e] bg-[#10382a] text-[#f7e4b3] hover:bg-[#10382a]">
              <Newspaper className="mr-1.5 h-3.5 w-3.5" />
              {language === 'en' ? 'Community Portal' : 'Àgbègbè Ilẹ̀ Ifẹ̀'}
            </Badge>

            <Button
              onClick={() => setShowWorkflowDialog(true)}
              size="sm"
              className="bg-[#e0b65e] text-[#142a20] hover:bg-[#efc97b] font-semibold shadow-lg hover:shadow-xl"
            >
              <FileEdit className="mr-2 h-4 w-4" />
              {t('community.workflow.title')}
            </Button>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            {t('community.title')}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white">{t('community.subtitle')}</p>
        </div>
      </section>

      {/* Urgent Emergency & Security Notices (FR-COM-04) */}
      {urgentNotices.length > 0 && (
        <section className="container mx-auto px-4 py-8 lg:px-8">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="relative flex h-3 w-3">
                <span className="ife-notice-ping animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-destructive"></span>
              </div>
              <h2 className="font-display text-xl font-bold text-destructive flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                {t('community.notices.title')}
              </h2>
            </div>
            <Badge variant="outline" className="border-destructive/40 text-destructive bg-destructive/10 text-xs">
              {urgentNotices.length} {language === 'en' ? 'Active Alerts' : 'Ìkéde Pàtàkì'}
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {urgentNotices.map((notice) => (
              <Card
                key={notice.id}
                className="relative overflow-hidden border-2 border-destructive/40 bg-gradient-to-r from-destructive/10 via-destructive/5 to-card p-5 shadow-lg"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex items-start gap-3.5 flex-1">
                    <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-destructive text-destructive-foreground shadow-md">
                      <Radio className="h-6 w-6 animate-pulse" />
                    </div>
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className="bg-destructive text-destructive-foreground uppercase tracking-wider text-[10px] font-bold">
                          {notice.category}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{formatDate(notice.date, language)}</span>
                        <span className="text-xs font-semibold text-foreground/80">• {notice.author}</span>
                      </div>

                      <h3 className="font-display text-lg font-bold tracking-tight text-foreground">
                        {notice.title[language]}
                      </h3>

                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {notice.excerpt[language]}
                      </p>

                      {/* Broadcast status tags if sent via SMS/Email */}
                      {(notice.broadcastSms || notice.broadcastEmail || (notice.broadcastLogs && notice.broadcastLogs.length > 0)) && (
                        <div className="mt-3 flex flex-wrap items-center gap-2 pt-2 border-t border-destructive/20 text-xs text-muted-foreground">
                          <span className="font-bold text-foreground/90 flex items-center gap-1">
                            <Send className="h-3.5 w-3.5 text-destructive" />
                            {t('community.broadcast.status')}:
                          </span>
                          {notice.broadcastSms && (
                            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300">
                              <Check className="mr-1 h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {t('community.broadcast.sms')} Dispatched
                            </Badge>
                          )}
                          {notice.broadcastEmail && (
                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300 dark:bg-blue-950/40 dark:text-blue-300">
                              <Check className="mr-1 h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {t('community.broadcast.email')} Dispatched
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-end md:self-start shrink-0">
                    {isEditorOrAdmin && (
                      <Button
                        variant="default"
                        size="sm"
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90 shrink-0 font-bold"
                        onClick={() => {
                          setBroadcastTarget(notice);
                          setBroadcastSmsOption(true);
                          setBroadcastEmailOption(true);
                        }}
                      >
                        <Radio className="mr-1.5 h-3.5 w-3.5 animate-pulse" />
                        {language === 'en' ? 'Broadcast Notice' : 'Fi Ránṣẹ́ Àkọọ́lẹ̀'}
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-destructive/40 text-destructive hover:bg-destructive hover:text-destructive-foreground shrink-0"
                      onClick={() => setSelectedNews(notice)}
                    >
                      {t('cta.readMore')}
                      <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Main News & Announcements Section (FR-COM-01) */}
      <section className="container mx-auto px-4 py-12 lg:px-8">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('community.news.title')}</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {language === 'en'
                ? 'Official reports, development updates, and quarter proclamations.'
                : 'Ìròyìn ọba, àṣẹ àdúgbò, àti ìlọsíwájú iṣẹ́.'}
            </p>
          </div>

          <Badge variant="outline" className="w-fit border-gold/40 text-primary">
            {filteredNews.length} {language === 'en' ? 'Articles' : 'Ìròyìn'}
          </Badge>
        </div>

        {/* Search & Category Filter Controls */}
        <div className="mb-8 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={t('community.news.search')}
              value={newsSearch}
              onChange={(e) => setNewsSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={newsCategory} onValueChange={setNewsCategory}>
            <SelectTrigger className="w-full sm:w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {newsCategories.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {t(cat.key as never)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* News Grid */}
        {filteredNews.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border py-20 text-center bg-card">
            <p className="text-muted-foreground">{publishedNews.length?t('community.news.noResults'):'No news has been published yet.'}</p><Link href="/palace" className="mt-3 inline-block text-primary underline">Explore the palace</Link>
          </div>
        ) : (
          <div className="culture-news-grid grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredNews.map((news,index) => (
              <Card
                key={news.id}
                className={'culture-editorial-card group flex flex-col cursor-pointer '+(index===0?'culture-news-lead md:col-span-2':'')}
                onClick={() => setSelectedNews(news)}
              >
                <div className="relative aspect-video overflow-hidden">
                  <FeaturedNewsMedia data={news} media={(news as any).cmsMedia} className="h-full w-full object-cover"/>
                  <div className="absolute left-3 top-3">
                    <Badge className="bg-secondary/90 text-secondary-foreground backdrop-blur-sm uppercase tracking-wider text-[10px]">
                      {t(`community.news.category.${news.category}` as never) || news.category}
                    </Badge>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="mb-2 text-xs font-semibold text-muted-foreground">{formatDate(news.date, language)}</p>
                  <h3 className="font-display text-lg font-bold leading-snug transition-colors group-hover:text-primary">
                    {news.title[language]}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground line-clamp-3">
                    {news.excerpt[language]}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-border/40 pt-3">
                    <span className="text-xs font-medium text-muted-foreground">{news.author}</span>
                    <Button variant="link" size="sm" className="h-auto p-0 text-primary font-semibold">
                      {t('cta.readMore')}
                      <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Event Calendar & Member RSVP Section (FR-COM-02 & FR-COM-03) */}
      <section className="bg-muted/30 py-20 border-t border-border/60">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Badge variant="outline" className="mb-3 border-primary/30 text-primary">
                <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
                {language === 'en' ? 'Community Calendar' : 'Ìkànnà Àlejò'}
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('community.calendar.title')}</h2>
              <p className="mt-2 text-muted-foreground">{t('community.calendar.subtitle')}</p>
            </div>

            {/* Event Category Filter */}
            <div className="flex flex-wrap gap-2">
              {eventCategories.map((cat) => (
                <Button
                  key={cat.value}
                  variant={eventCategory === cat.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setEventCategory(cat.value)}
                  className={cn(
                    eventCategory === cat.value && 'bg-gradient-to-r from-primary to-gold font-semibold'
                  )}
                >
                  {cat.label[language]}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredEvents.length === 0 && <p className="rounded-xl border bg-card p-5 text-sm">No events listed yet. <a className="underline" href="/hub/ticketing?tab=calendar">See the event calendar</a></p>}
            {filteredEvents.map((event) => {
              const date = new Date(event.date);
              const day = date.getDate();
              const month = date.toLocaleDateString(language === 'yo' ? 'yo-NG' : 'en-US', { month: 'short' });
              const userRsvp = user?.id ? event.rsvps?.[user.id] : undefined;

              return (
                <Card
                  key={event.id}
                  className="group flex flex-col overflow-hidden border-border/60 shadow-sm transition-all hover:border-gold/40 hover:shadow-md lg:flex-row"
                >
                  {/* Date Block */}
                  <div className="flex flex-shrink-0 flex-col items-center justify-center bg-gradient-to-br from-primary via-primary/90 to-secondary p-6 text-secondary-foreground lg:w-32">
                    <span className="font-display text-3xl font-bold lg:text-4xl">{day}</span>
                    <span className="text-sm font-medium uppercase tracking-wider">{month}</span>
                    <span className="text-[11px] opacity-80 mt-1">{date.getFullYear()}</span>
                  </div>

                  {/* Image */}
                  <div className="relative aspect-video overflow-hidden lg:aspect-auto lg:w-64">
                    {safeMediaUrl(event.image)?<img
                      src={safeMediaUrl(event.image)}
                      alt={event.title[language]}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy" referrerPolicy="no-referrer"
                    />:<div className="h-full min-h-28 flex items-center justify-center bg-gold/10 text-primary/60"><CalendarIcon className="h-10 w-10"/></div>}
                  </div>

                  {/* Main Details */}
                  <div className="flex flex-1 flex-col justify-center p-6">{safeMediaUrl(event.image)&&<RoyalImageCredit row={event}/>}
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <Badge className="bg-gold/15 text-primary border-gold/30">{event.category[language]}</Badge>
                      {event.free && (
                        <Badge variant="outline" className="border-emerald-500/30 text-emerald-600 bg-emerald-500/10">
                          {t('common.free')}
                        </Badge>
                      )}

                      {/* User's Current RSVP Status Badge */}
                      {userRsvp && (
                        <Badge
                          className={cn(
                            'font-bold',
                            userRsvp.status === 'attending' && 'bg-emerald-600 text-white',
                            userRsvp.status === 'maybe' && 'bg-amber-500 text-white',
                            userRsvp.status === 'not_attending' && 'bg-slate-500 text-white'
                          )}
                        >
                          <UserCheck className="mr-1 h-3 w-3" />
                          {userRsvp.status === 'attending'
                            ? t('community.rsvp.attending')
                            : userRsvp.status === 'maybe'
                            ? t('community.rsvp.maybe')
                            : t('community.rsvp.notAttending')}
                        </Badge>
                      )}
                    </div>

                    <h3 className="font-display text-xl font-bold leading-snug transition-colors group-hover:text-primary">
                      {event.title[language]}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground line-clamp-2">
                      {event.description[language]}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-primary" />
                        <span>{event.time[language]}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-primary" />
                        <span>{event.location[language]}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-primary" />
                        <span>
                          {event.attending.toLocaleString()} {t('common.attending')}
                        </span>
                      </div>
                    </div>

                    {(event as any).cmsSlug&&accessLevel(event)==='public'&&<div className="mt-4"><EventShare event={{title:event.title[language],date:event.date,endDate:(event as any).endDate,provisional:(event as any).provisional===true,venue:event.location[language],time:event.time[language],href:cmsUrl((event as any).cmsSlug)}}/></div>}
                    {/* Capacity Progress Bar */}
                    {event.capacity && (
                      <div className="mt-3 max-w-md">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-primary to-gold"
                            style={{ width: `${Math.min((event.attending / event.capacity) * 100, 100)}%` }}
                          />
                        </div>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {event.attending.toLocaleString()} / {event.capacity.toLocaleString()} {language === 'en' ? 'seats reserved' : 'àwọn ààyè'}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* RSVP Action Column */}
                  {event.rsvpEnabled && (
                    <div className="flex flex-col justify-center border-t border-border/60 bg-card p-5 lg:w-48 lg:border-l lg:border-t-0">
                      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 text-center lg:text-left">
                        {t('community.rsvp.title')}
                      </span>

                      {user ? (
                        <div className="flex flex-col gap-2">
                          <Button
                            size="sm"
                            variant={userRsvp?.status === 'attending' ? 'default' : 'outline'}
                            className={cn(
                              userRsvp?.status === 'attending'
                                ? 'bg-emerald-600 text-white hover:bg-emerald-700 font-bold'
                                : 'border-emerald-600/40 text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400'
                            )}
                            onClick={() => rsvpToEvent(event.id, 'attending', user.id, user.name)}
                          >
                            <Check className="mr-1.5 h-3.5 w-3.5" />
                            {t('community.rsvp.attending')}
                          </Button>

                          <Button
                            size="sm"
                            variant={userRsvp?.status === 'maybe' ? 'default' : 'outline'}
                            className={cn(
                              userRsvp?.status === 'maybe'
                                ? 'bg-amber-600 text-white hover:bg-amber-700 font-bold'
                                : 'border-amber-500/40 text-amber-700 hover:bg-amber-50 dark:text-amber-400'
                            )}
                            onClick={() => rsvpToEvent(event.id, 'maybe', user.id, user.name)}
                          >
                            <HelpCircle className="mr-1.5 h-3.5 w-3.5" />
                            {t('community.rsvp.maybe')}
                          </Button>

                          <Button
                            size="sm"
                            variant={userRsvp?.status === 'not_attending' ? 'default' : 'outline'}
                            className={cn(
                              userRsvp?.status === 'not_attending'
                                ? 'bg-slate-600 text-white hover:bg-slate-700 font-bold'
                                : 'border-slate-300 text-muted-foreground hover:bg-muted'
                            )}
                            onClick={() => rsvpToEvent(event.id, 'not_attending', user.id, user.name)}
                          >
                            <X className="mr-1.5 h-3.5 w-3.5" />
                            {t('community.rsvp.notAttending')}
                          </Button>
                        </div>
                      ) : (
                        <Button asChild size="sm" variant="outline" className="border-gold/40 text-primary hover:bg-gold/10">
                          <Link href="/login">{t('community.rsvp.loginRequired')}</Link>
                        </Button>
                      )}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* News Article Detail Dialog */}
      {selectedNews && (
        <Dialog open={!!selectedNews} onOpenChange={() => setSelectedNews(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex items-center gap-2 mb-2">
                <Badge className="bg-primary text-primary-foreground">{selectedNews.category}</Badge>
                {selectedNews.urgent && <Badge className="bg-destructive text-destructive-foreground">Urgent Alert</Badge>}
                <span className="text-xs text-muted-foreground">{formatDate(selectedNews.date, language)}</span>
              </div>
              <DialogTitle className="font-display text-2xl">{selectedNews.title[language]}</DialogTitle>
              <DialogDescription className="text-xs font-semibold text-muted-foreground">
                Author: {selectedNews.author}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 my-2">
              <div className="aspect-video w-full overflow-hidden rounded-lg">
                <FeaturedNewsMedia data={selectedNews} media={(selectedNews as any).cmsMedia} controls className="h-full w-full object-contain"/>
              </div>

              <div className="rounded-lg bg-muted/40 p-4 border border-border/60">
                <p className="font-medium text-foreground text-sm leading-relaxed">{selectedNews.excerpt[language]}</p>
              </div>

              <div className="text-sm leading-relaxed space-y-3 text-foreground/90 whitespace-pre-line">
                <CmsRichText html={(selectedNews as any).cmsRichText?.['body.'+language]} fallback={selectedNews.body[language]}/><CmsMediaGallery media={((selectedNews as any).cmsMedia||[]).filter((m:any)=>m.id!==featuredNewsMedia(selectedNews,(selectedNews as any).cmsMedia)?.id)}/>{(selectedNews as any).cmsSlug&&<Link className="text-primary underline" href={cmsUrl((selectedNews as any).cmsSlug)}>Open full article</Link>}
              </div>

              {/* Broadcast Dispatch History */}
              {selectedNews.broadcastLogs && selectedNews.broadcastLogs.length > 0 && (
                <div className="mt-6 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
                  <h4 className="font-display text-xs font-bold uppercase tracking-wider text-destructive mb-2 flex items-center gap-1.5">
                    <Radio className="h-4 w-4" />
                    Broadcast Dispatch History
                  </h4>
                  {selectedNews.broadcastLogs.map((log) => (
                    <div key={log.id} className="text-xs text-muted-foreground space-y-1">
                      <p>• Dispatched by: {log.sentBy} on {new Date(log.sentAt).toLocaleString()}</p>
                      <p>• SMS Notifications: {log.smsSent ? `Sent to ${log.smsCount.toLocaleString()} numbers` : 'None'}</p>
                      <p>• Email Notifications: {log.emailSent ? `Sent to ${log.emailCount.toLocaleString()} subscribers` : 'None'}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedNews(null)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Emergency Broadcast Confirmation Dialog (US-08) */}
      {broadcastTarget && (
        <Dialog open={!!broadcastTarget} onOpenChange={() => setBroadcastTarget(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display text-xl text-destructive flex items-center gap-2">
                <Radio className="h-5 w-5 animate-pulse text-destructive" />
                Confirm Emergency Broadcast
              </DialogTitle>
              <DialogDescription>
                Dispatch notice to members who opted in for SMS and/or email notifications. Send counts will be logged.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 my-2">
              <div className="rounded-lg bg-destructive/10 p-3.5 border border-destructive/20 space-y-1">
                <Badge className="bg-destructive text-white uppercase text-[10px] font-bold">
                  {broadcastTarget.category}
                </Badge>
                <h4 className="font-bold text-sm text-foreground">{broadcastTarget.title[language]}</h4>
                <p className="text-xs text-muted-foreground line-clamp-2">{broadcastTarget.excerpt[language]}</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold flex items-center gap-1.5">
                      <Send className="h-3.5 w-3.5 text-primary" />
                      SMS Broadcast
                    </Label>
                    <p className="text-xs text-muted-foreground">Deliver via SMS to ~1,450 opted-in members</p>
                  </div>
                  <Switch checked={broadcastSmsOption} onCheckedChange={setBroadcastSmsOption} />
                </div>

                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold flex items-center gap-1.5">
                      <BellRing className="h-3.5 w-3.5 text-primary" />
                      Email Broadcast
                    </Label>
                    <p className="text-xs text-muted-foreground">Deliver via Email to ~3,200 subscribers</p>
                  </div>
                  <Switch checked={broadcastEmailOption} onCheckedChange={setBroadcastEmailOption} />
                </div>
              </div>

              {broadcastSuccessMsg && (
                <div className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 p-3 text-emerald-700 dark:text-emerald-300 font-semibold text-xs flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {broadcastSuccessMsg}
                </div>
              )}
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button variant="outline" onClick={() => setBroadcastTarget(null)}>
                Cancel
              </Button>
              <Button
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-bold"
                onClick={() => {
                  const sender = user?.name || 'Palace Administration';
                  const log = dispatchEmergencyBroadcast(
                    broadcastTarget.id,
                    broadcastSmsOption,
                    broadcastEmailOption,
                    sender
                  );
                  setBroadcastSuccessMsg(
                    `Broadcast dispatched! SMS sent: ${log.smsCount.toLocaleString()} | Email sent: ${log.emailCount.toLocaleString()}. Send count logged.`
                  );
                  setTimeout(() => {
                    setBroadcastSuccessMsg('');
                    setBroadcastTarget(null);
                  }, 2000);
                }}
              >
                Confirm & Dispatch
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Content Publishing & Review Workflow Dialog (FR-COM-06) */}
      <Dialog open={showWorkflowDialog} onOpenChange={setShowWorkflowDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl flex items-center gap-2">
              <FileEdit className="h-6 w-6 text-primary" />
              {t('community.workflow.title')}
            </DialogTitle>
            <DialogDescription>
              {language === 'en'
                ? 'Submit news posts, create calendar events, and manage draft/review/publish workflows.'
                : 'Tẹ̀ ìròyìn jade, fi àlejò kún ìkànnà, àti ṣe ìṣàkóso ìfọwọ́sí.'}
            </DialogDescription>
          </DialogHeader>

          {formSuccessMessage && (
            <div className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 p-3 text-emerald-700 dark:text-emerald-300 font-semibold text-sm flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              {formSuccessMessage}
            </div>
          )}

          <Tabs value={workflowTab} onValueChange={(v) => setWorkflowTab(v as any)} className="w-full mt-2">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="create_news">{t('community.workflow.createPost')}</TabsTrigger>
              <TabsTrigger value="create_event">{t('community.workflow.createEvent')}</TabsTrigger>
              <TabsTrigger value="review_queue">
                {t('community.workflow.review')} ({reviewItems.news.length + reviewItems.events.length})
              </TabsTrigger>
            </TabsList>

            {/* Create News Post Tab */}
            <TabsContent value="create_news" className="space-y-4 pt-4">
              <form onSubmit={handleCreatePost} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Title (English) *</Label>
                    <Input
                      placeholder="e.g. Royal Address on Cultural Heritage Preservation"
                      value={postTitleEn}
                      onChange={(e) => setPostTitleEn(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Title (Yorùbá)</Label>
                    <Input
                      placeholder="e.g. Ọ̀rọ̀ Ọba lórí Ìdàpọ̀ Àṣà"
                      value={postTitleYo}
                      onChange={(e) => setPostTitleYo(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Category *</Label>
                    <Select value={postCategory} onValueChange={(v) => setPostCategory(v as any)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="announcement">Announcement</SelectItem>
                        <SelectItem value="event">Event News</SelectItem>
                        <SelectItem value="festival">Festival</SelectItem>
                        <SelectItem value="community">Community</SelectItem>
                        <SelectItem value="development">Development</SelectItem>
                        <SelectItem value="security">Security Alert</SelectItem>
                        <SelectItem value="emergency">Emergency Proclamation</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Workflow Action *</Label>
                    <Select value={postStatus} onValueChange={(v) => setPostStatus(v as any)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Save as Draft</SelectItem>
                        <SelectItem value="review">Submit for Review</SelectItem>
                        <SelectItem value="published">Directly Publish (Admin)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Excerpt / Summary (English) *</Label>
                  <Textarea
                    placeholder="Short summary of the post..."
                    value={postExcerptEn}
                    onChange={(e) => setPostExcerptEn(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Full Article Body (English)</Label>
                  <Textarea
                    placeholder="Full detailed article text..."
                    value={postBodyEn}
                    onChange={(e) => setPostBodyEn(e.target.value)}
                    className="min-h-[100px]"
                  />
                </div>

                {/* Emergency Broadcast Options (FR-COM-04) */}
                <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-base font-bold text-destructive flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4" />
                        Flag as Urgent Emergency / Security Notice
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Displays notice prominently on top banner with red danger indicator.
                      </p>
                    </div>
                    <Switch checked={postIsUrgent} onCheckedChange={setPostIsUrgent} />
                  </div>

                  {postIsUrgent && (
                    <div className="pt-2 border-t border-destructive/20 space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Optional Broadcast Channels
                      </Label>
                      <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex items-center gap-2">
                          <Switch id="sms-broadcast" checked={postBroadcastSms} onCheckedChange={setPostBroadcastSms} />
                          <Label htmlFor="sms-broadcast" className="text-xs cursor-pointer">
                            Broadcast via SMS to Indigenes (Simulated)
                          </Label>
                        </div>

                        <div className="flex items-center gap-2">
                          <Switch id="email-broadcast" checked={postBroadcastEmail} onCheckedChange={setPostBroadcastEmail} />
                          <Label htmlFor="email-broadcast" className="text-xs cursor-pointer">
                            Broadcast via Email Newsletter (Simulated)
                          </Label>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <Button type="submit" className="w-full bg-gradient-to-r from-primary to-gold font-bold">
                  {postStatus === 'published'
                    ? 'Publish Post Now'
                    : postStatus === 'review'
                    ? 'Submit for Review'
                    : 'Save Draft'}
                </Button>
              </form>
            </TabsContent>

            {/* Create Event Tab */}
            <TabsContent value="create_event" className="space-y-4 pt-4">
              <form onSubmit={handleCreateEvent} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Event Title (English) *</Label>
                    <Input
                      placeholder="e.g. Annual Edi Cleansing Festival"
                      value={eventTitleEn}
                      onChange={(e) => setEventTitleEn(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Event Title (Yorùbá)</Label>
                    <Input
                      placeholder="e.g. Àjọyọ̀ Edi Ọdún"
                      value={eventTitleYo}
                      onChange={(e) => setEventTitleYo(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Event Date *</Label>
                    <Input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} required />
                  </div>

                  <div className="space-y-2">
                    <Label>Category *</Label>
                    <Select value={eventCatKey} onValueChange={(v) => setEventCatKey(v as any)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="festival">Festival</SelectItem>
                        <SelectItem value="meeting">Meeting</SelectItem>
                        <SelectItem value="funeral">Funeral</SelectItem>
                        <SelectItem value="ceremony">Ceremony</SelectItem>
                        <SelectItem value="community">Community Gathering</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Capacity</Label>
                    <Input value={eventCapacity} onChange={(e) => setEventCapacity(e.target.value)} placeholder="e.g. 500" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Location (English)</Label>
                    <Input value={eventLocationEn} onChange={(e) => setEventLocationEn(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Time</Label>
                    <Input value={eventTimeEn} onChange={(e) => setEventTimeEn(e.target.value)} />
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <Label className="font-bold">Enable Member RSVP (FR-COM-03)</Label>
                    <p className="text-xs text-muted-foreground">Allows registered members to RSVP Attending/Maybe/Not Attending.</p>
                  </div>
                  <Switch checked={eventRsvpEnabled} onCheckedChange={setEventRsvpEnabled} />
                </div>

                <Button type="submit" className="w-full bg-gradient-to-r from-primary to-gold font-bold">
                  Add Event to Calendar
                </Button>
              </form>
            </TabsContent>

            {/* Pending Review Queue (FR-COM-06) */}
            <TabsContent value="review_queue" className="space-y-4 pt-4">
              <h3 className="font-display text-base font-bold uppercase tracking-wider text-muted-foreground">
                Items Pending Review & Approval
              </h3>

              {reviewItems.news.length === 0 && reviewItems.events.length === 0 ? (
                <div className="p-8 text-center rounded-lg border border-dashed text-muted-foreground">
                  No pending items awaiting review.
                </div>
              ) : (
                <div className="space-y-3">
                  {reviewItems.news.map((item) => (
                    <Card key={item.id} className="p-4 border-amber-300 bg-amber-50/50 dark:bg-amber-950/20">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div>
                          <Badge className="bg-amber-600 text-white mb-1">Pending Review • News</Badge>
                          <h4 className="font-bold text-base">{item.title.en}</h4>
                          <p className="text-xs text-muted-foreground mt-0.5">{item.excerpt.en}</p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <Button
                            size="sm"
                            className="bg-emerald-600 text-white font-bold"
                            onClick={() => updateContentStatus('news', item.id, 'published')}
                          >
                            <CheckCircle2 className="mr-1 h-4 w-4" />
                            Approve & Publish
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-slate-300 text-destructive"
                            onClick={() => updateContentStatus('news', item.id, 'draft')}
                          >
                            Reject
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div><SignedIn><HubWorkspace moduleId="community"/></SignedIn></div>
  );
}
