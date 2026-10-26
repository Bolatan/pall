'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Newspaper,
  Calendar,
  MapPin,
  Users,
  Search,
  AlertTriangle,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '@/components/language-provider';
import { newsItems, eventItems } from '@/lib/data';
import type { Bilingual } from '@/lib/data';

function formatDate(dateStr: string, lang: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString(lang === 'yo' ? 'yo-NG' : 'en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

import { Send, CheckCircle2, ShieldAlert, FileText, Check } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import type { NewsItem, EventItem, ContentStatus, BroadcastType } from '@/lib/data';

export default function CommunityPage() {
  const { t, language } = useLanguage();
  const { user } = useAuth();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [activeTab, setActiveTab] = useState<'published' | 'workflow'>('published');

  // Dynamic news state to demonstrate workflow changes
  const [newsList, setNewsList] = useState<NewsItem[]>(newsItems);
  const [eventsList, setEventsList] = useState<EventItem[]>(eventItems);

  // RSVP state
  const [selectedEventForRsvp, setSelectedEventForRsvp] = useState<EventItem | null>(null);
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpContact, setRsvpContact] = useState('');
  const [rsvpGuests, setRsvpGuests] = useState('1');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  // Broadcast simulation state
  const [broadcastingNoticeId, setBroadcastingNoticeId] = useState<string | null>(null);
  const [broadcastType, setBroadcastType] = useState<BroadcastType>('both');
  const [broadcastSuccess, setBroadcastSuccess] = useState<string | null>(null);

  const isEditorOrAdmin =
    user?.role === 'PALACE_ADMIN' || user?.role === 'UNION_OFFICER';

  const categories = [
    { value: 'all', key: 'community.news.all' },
    { value: 'announcement', key: 'community.news.category.announcement' },
    { value: 'event', key: 'community.news.category.event' },
    { value: 'festival', key: 'community.news.category.festival' },
    { value: 'community', key: 'community.news.category.community' },
    { value: 'development', key: 'community.news.category.development' },
    { value: 'security', key: 'community.news.category.security' },
  ] as const;

  const urgentNotices = useMemo(() => {
    return newsList.filter((n) => n.urgent && (n.status === 'published' || !n.status));
  }, [newsList]);

  const filteredNews = useMemo(() => {
    return newsList.filter((n) => {
      const isPublished = !n.status || n.status === 'published';
      const matchesSearch =
        !search ||
        n.title[language].toLowerCase().includes(search.toLowerCase()) ||
        n.excerpt[language].toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === 'all' || n.category === category;
      return isPublished && matchesSearch && matchesCategory && !n.urgent;
    });
  }, [newsList, search, category, language]);

  const draftAndReviewItems = useMemo(() => {
    return newsList.filter((n) => n.status === 'draft' || n.status === 'in_review');
  }, [newsList]);

  const handlePublish = (id: string) => {
    setNewsList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'published' } : item))
    );
  };

  const handleSendBroadcast = (id: string) => {
    const recipients = Math.floor(1200 + Math.random() * 2500);
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    setNewsList((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              broadcastSent: broadcastType,
              broadcastTime: nowStr,
              broadcastRecipientsCount: recipients,
            }
          : item
      )
    );
    setBroadcastingNoticeId(null);
    setBroadcastSuccess(`Broadcast (${broadcastType.toUpperCase()}) dispatched to ${recipients} registered members.`);
    setTimeout(() => setBroadcastSuccess(null), 5000);
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventForRsvp) return;
    const guestsCount = parseInt(rsvpGuests, 10) || 1;

    setEventsList((prev) =>
      prev.map((ev) =>
        ev.id === selectedEventForRsvp.id ? { ...ev, attending: ev.attending + guestsCount } : ev
      )
    );
    setRsvpSubmitted(true);
    setTimeout(() => {
      setRsvpSubmitted(false);
      setSelectedEventForRsvp(null);
      setRsvpName('');
      setRsvpContact('');
      setRsvpGuests('1');
    }, 2500);
  };

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative min-h-[40vh] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/31890403/pexels-photo-31890403.jpeg?auto=compress&cs=tinysrgb&h=800&w=1600"
            alt={t('community.title')}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-secondary/85 via-secondary/60 to-background" />
        </div>
        <div className="absolute right-0 top-0 h-full w-2 bg-kente opacity-60" />

        <div className="container relative z-10 mx-auto flex min-h-[40vh] flex-col justify-end px-4 pb-12 lg:px-8">
          <Badge className="mb-4 w-fit border-gold/40 bg-gold/10 text-gold backdrop-blur-sm">
            <Newspaper className="mr-1.5 h-3.5 w-3.5" />
            {language === 'en' ? 'Community' : 'Àgbègbè'}
          </Badge>
          <h1 className="font-display text-4xl font-bold tracking-tight text-secondary-foreground sm:text-5xl lg:text-6xl">
            {t('community.title')}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-secondary-foreground/85">{t('community.subtitle')}</p>
        </div>
      </section>

      {/* Broadcast Alert Feedback */}
      {broadcastSuccess && (
        <div className="container mx-auto mt-6 px-4 lg:px-8">
          <div className="flex items-center gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
            <p className="text-sm font-medium">{broadcastSuccess}</p>
          </div>
        </div>
      )}

      {/* Urgent & Security Notices */}
      {urgentNotices.length > 0 && (
        <section className="container mx-auto px-4 py-12 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              <h2 className="font-display text-xl font-bold">{t('community.notices.title')}</h2>
              <Badge variant="destructive" className="ml-2 font-mono">
                {urgentNotices.length} ACTIVE
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">{t('community.notices.subtitle')}</p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {urgentNotices.map((notice) => (
              <Card key={notice.id} className="border-destructive/40 bg-destructive/5 p-5 shadow-sm transition-all hover:border-destructive/70">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-destructive/15">
                      <ShieldAlert className="h-5 w-5 text-destructive" />
                    </div>
                    <div className="flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <Badge className="bg-destructive text-destructive-foreground text-[10px] uppercase tracking-wider">
                          {notice.category === 'security' ? 'SECURITY NOTICE' : 'URGENT'}
                        </Badge>
                        {notice.broadcastSent && notice.broadcastSent !== 'none' && (
                          <Badge variant="outline" className="border-emerald-500/40 text-emerald-600 dark:text-emerald-400 text-[10px] flex items-center gap-1">
                            <Send className="h-3 w-3" />
                            Broadcast Dispatched ({notice.broadcastSent.toUpperCase()})
                          </Badge>
                        )}
                      </div>

                      <h3 className="font-display text-base font-bold sm:text-lg text-foreground">{notice.title[language]}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{notice.excerpt[language]}</p>

                      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                        <span>{formatDate(notice.date, language)}</span>
                        <span>•</span>
                        <span>{notice.author}</span>
                        {notice.broadcastRecipientsCount && (
                          <>
                            <span>•</span>
                            <span className="text-foreground font-medium">Broadcasted to {notice.broadcastRecipientsCount.toLocaleString()} residents</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Broadcast trigger action for admins/editors */}
                  {isEditorOrAdmin && (
                    <div className="flex flex-col gap-2 border-t border-destructive/20 pt-3 md:border-t-0 md:pt-0 md:pl-4 md:border-l">
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-destructive/40 text-destructive hover:bg-destructive hover:text-destructive-foreground text-xs flex items-center gap-1.5"
                        onClick={() => setBroadcastingNoticeId(notice.id)}
                      >
                        <Send className="h-3.5 w-3.5" />
                        {t('community.broadcast.trigger')}
                      </Button>
                    </div>
                  )}
                </div>

                {/* Simulated Broadcast Dialog inline */}
                {broadcastingNoticeId === notice.id && (
                  <div className="mt-4 rounded-lg border border-border bg-background p-4 shadow-inner">
                    <h4 className="font-display text-sm font-bold flex items-center gap-2">
                      <Send className="h-4 w-4 text-primary" />
                      Dispatch Emergency Broadcast (FR-COM-04)
                    </h4>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Select broadcast channels to immediately reach verified community members and emergency lists.
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <Button
                        size="sm"
                        variant={broadcastType === 'sms' ? 'default' : 'outline'}
                        onClick={() => setBroadcastType('sms')}
                        className="text-xs"
                      >
                        SMS Only
                      </Button>
                      <Button
                        size="sm"
                        variant={broadcastType === 'email' ? 'default' : 'outline'}
                        onClick={() => setBroadcastType('email')}
                        className="text-xs"
                      >
                        Email Only
                      </Button>
                      <Button
                        size="sm"
                        variant={broadcastType === 'both' ? 'default' : 'outline'}
                        onClick={() => setBroadcastType('both')}
                        className="text-xs"
                      >
                        Both SMS & Email
                      </Button>
                    </div>
                    <div className="mt-4 flex items-center gap-2 justify-end">
                      <Button size="sm" variant="ghost" onClick={() => setBroadcastingNoticeId(null)} className="text-xs">
                        Cancel
                      </Button>
                      <Button size="sm" onClick={() => handleSendBroadcast(notice.id)} className="text-xs bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Confirm & Send Broadcast
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* News with filters */}
      <section className="container mx-auto px-4 py-12 lg:px-8">
        <div className="mb-8">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('community.news.title')}</h2>
        </div>

        {/* Search & filter */}
        <div className="mb-8 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={t('community.news.search')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {t(cat.key as never)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Results */}
        {filteredNews.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border py-20 text-center">
            <p className="text-muted-foreground">{t('community.news.noResults')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredNews.map((news) => (
              <Card key={news.id} className="group h-full overflow-hidden border-border/60 shadow-md transition-all hover:-translate-y-1 hover:border-gold/40 hover:shadow-xl">
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={news.image}
                    alt={news.title[language]}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute left-3 top-3">
                    <Badge className="bg-secondary/90 text-secondary-foreground backdrop-blur-sm">
                      {t(`community.news.category.${news.category}` as never)}
                    </Badge>
                  </div>
                </div>
                <div className="flex flex-col p-5">
                  <p className="mb-2 text-xs text-muted-foreground">{formatDate(news.date, language)}</p>
                  <h3 className="font-display text-lg font-bold leading-snug transition-colors group-hover:text-primary">
                    {news.title[language]}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground line-clamp-3">
                    {news.excerpt[language]}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-border/40 pt-3">
                    <span className="text-xs text-muted-foreground">{news.author}</span>
                    <Button variant="link" size="sm" className="h-auto p-0 text-primary">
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

      {/* Tab Switcher & Workflow Desk Header */}
      <section className="container mx-auto px-4 pt-12 lg:px-8">
        <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('community.news.title')}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Official publications, draft submissions, and review pipeline.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-muted p-1">
            <Button
              variant={activeTab === 'published' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveTab('published')}
              className="text-xs"
            >
              {t('community.workflow.tabAll')}
            </Button>
            <Button
              variant={activeTab === 'workflow' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveTab('workflow')}
              className="text-xs flex items-center gap-1.5"
            >
              <FileText className="h-3.5 w-3.5" />
              {t('community.workflow.tabDrafts')}
              {draftAndReviewItems.length > 0 && (
                <Badge variant="secondary" className="ml-1 bg-gold/20 text-gold-foreground text-[10px]">
                  {draftAndReviewItems.length}
                </Badge>
              )}
            </Button>
          </div>
        </div>
      </section>

      {/* Main Content Display (Published vs Workflow Queue) */}
      {activeTab === 'published' ? (
        <section className="container mx-auto px-4 py-8 lg:px-8">
          {/* Search & filter */}
          <div className="mb-8 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder={t('community.news.search')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {t(cat.key as never)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Results */}
          {filteredNews.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-20 text-center">
              <p className="text-muted-foreground">{t('community.news.noResults')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredNews.map((news) => (
                <Card key={news.id} className="group h-full overflow-hidden border-border/60 shadow-md transition-all hover:-translate-y-1 hover:border-gold/40 hover:shadow-xl">
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={news.image}
                      alt={news.title[language]}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute left-3 top-3 flex gap-2">
                      <Badge className="bg-secondary/90 text-secondary-foreground backdrop-blur-sm">
                        {t(`community.news.category.${news.category}` as never)}
                      </Badge>
                      <Badge variant="outline" className="bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 backdrop-blur-sm text-[10px]">
                        Published
                      </Badge>
                    </div>
                  </div>
                  <div className="flex flex-col p-5">
                    <p className="mb-2 text-xs text-muted-foreground">{formatDate(news.date, language)}</p>
                    <h3 className="font-display text-lg font-bold leading-snug transition-colors group-hover:text-primary">
                      {news.title[language]}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground line-clamp-3">
                      {news.excerpt[language]}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-border/40 pt-3">
                      <span className="text-xs text-muted-foreground">{news.author}</span>
                      <Button variant="link" size="sm" className="h-auto p-0 text-primary">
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
      ) : (
        /* Workflow Desk (Draft & Review Pipeline - FR-COM-06) */
        <section className="container mx-auto px-4 py-8 lg:px-8">
          <div className="mb-6 rounded-lg border border-gold/30 bg-gold/5 p-4 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground mb-1">Content Publication Workflow (Draft → Review → Publish)</p>
            <p>
              Content follows an approval hierarchy. Palace media aides and chiefs author draft content. Content Editors and Palace Admins review submissions before publishing live to the platform.
            </p>
          </div>

          {draftAndReviewItems.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-16 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500 mb-2" />
              <p className="text-sm font-medium">All submitted content has been reviewed and published.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {draftAndReviewItems.map((item) => (
                <Card key={item.id} className="p-5 border-border/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="mb-2 flex items-center gap-2">
                      <Badge variant={item.status === 'draft' ? 'outline' : 'secondary'} className="text-[10px] uppercase tracking-wider">
                        {item.status === 'draft' ? t('community.workflow.statusDraft') : t('community.workflow.statusReview')}
                      </Badge>
                      <Badge variant="outline" className="text-[10px]">
                        {item.category.toUpperCase()}
                      </Badge>
                      <span className="text-xs text-muted-foreground">• Created on {item.date} by {item.author}</span>
                    </div>

                    <h3 className="font-display text-base font-bold text-foreground">{item.title[language]}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{item.excerpt[language]}</p>
                  </div>

                  <div className="flex items-center gap-2 border-t md:border-t-0 pt-3 md:pt-0 md:border-l md:pl-4 border-border">
                    <Button
                      size="sm"
                      onClick={() => handlePublish(item.id)}
                      className="text-xs bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-1.5"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {item.status === 'in_review' ? t('community.workflow.approveBtn') : t('community.workflow.publishBtn')}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Event Calendar & RSVP (FR-COM-02 & FR-COM-03) */}
      <section className="bg-muted/30 py-20">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="mb-10">
            <Badge variant="outline" className="mb-3 border-primary/30 text-primary">
              <Calendar className="mr-1.5 h-3.5 w-3.5" />
              {language === 'en' ? 'Calendar & RSVPs' : 'Ìkànnà Àlejò'}
            </Badge>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('community.calendar.title')}</h2>
            <p className="mt-2 text-muted-foreground">{t('community.calendar.subtitle')}</p>
          </div>

          <div className="space-y-4">
            {eventsList.map((event) => {
              const date = new Date(event.date);
              const day = date.getDate();
              const month = date.toLocaleDateString(language === 'yo' ? 'yo-NG' : 'en-US', { month: 'short' });
              const isFull = event.capacity ? event.attending >= event.capacity : false;

              return (
                <Card key={event.id} className="group flex flex-col overflow-hidden border-border/60 shadow-sm transition-all hover:border-gold/40 hover:shadow-md sm:flex-row">
                  {/* Date block */}
                  <div className="flex flex-shrink-0 flex-col items-center justify-center bg-gradient-to-br from-primary to-secondary p-6 text-secondary-foreground sm:w-28">
                    <span className="font-display text-3xl font-bold sm:text-4xl">{day}</span>
                    <span className="text-sm font-medium uppercase tracking-wider">{month}</span>
                  </div>

                  {/* Image */}
                  <div className="relative aspect-video overflow-hidden sm:aspect-auto sm:w-56">
                    <img
                      src={event.image}
                      alt={event.title[language]}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>

                  {/* Content */}
                  <div className="flex flex-1 flex-col justify-center p-5">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <Badge className="bg-gold/15 text-primary">{event.category[language]}</Badge>
                      {event.free && (
                        <Badge variant="outline" className="border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
                          {t('common.free')}
                        </Badge>
                      )}
                      {event.eventType && (
                        <Badge variant="secondary" className="text-[10px] uppercase">
                          {event.eventType}
                        </Badge>
                      )}
                    </div>

                    <h3 className="font-display text-lg font-bold leading-snug transition-colors group-hover:text-primary">
                      {event.title[language]}
                    </h3>

                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-primary/60" />
                        <span>{event.time[language]}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-primary/60" />
                        <span>{event.location[language]}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-primary/60" />
                        <span>{event.attending.toLocaleString()} {t('common.attending')}</span>
                      </div>
                    </div>

                    {event.capacity && (
                      <div className="mt-3">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-primary to-gold"
                            style={{ width: `${Math.min((event.attending / event.capacity) * 100, 100)}%` }}
                          />
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {event.attending.toLocaleString()} / {event.capacity.toLocaleString()} Capacity
                        </p>
                      </div>
                    )}

                    {/* RSVP Action (FR-COM-03) */}
                    {event.rsvpEnabled && (
                      <div className="mt-4 flex items-center justify-start border-t border-border/40 pt-3">
                        <Button
                          size="sm"
                          disabled={isFull}
                          variant={isFull ? 'outline' : 'default'}
                          onClick={() => setSelectedEventForRsvp(event)}
                          className="text-xs font-medium"
                        >
                          {isFull ? t('community.rsvp.full') : t('community.rsvp.button')}
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* RSVP Modal */}
      {selectedEventForRsvp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedEventForRsvp(null)} />
          <Card className="relative z-10 w-full max-w-lg p-6 shadow-2xl border-gold/40">
            <h3 className="font-display text-xl font-bold">{t('community.rsvp.modalTitle')}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{selectedEventForRsvp.title[language]}</p>

            {rsvpSubmitted ? (
              <div className="my-6 text-center py-6">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500 mb-3" />
                <h4 className="font-display text-lg font-bold text-foreground">RSVP Confirmed!</h4>
                <p className="mt-1 text-xs text-muted-foreground">{t('community.rsvp.success')}</p>
              </div>
            ) : (
              <form onSubmit={handleRsvpSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="text-xs font-semibold">{t('community.rsvp.name')}</label>
                  <Input
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="e.g. Chief Adeleke Johnson"
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold">{t('community.rsvp.contact')}</label>
                  <Input
                    required
                    value={rsvpContact}
                    onChange={(e) => setRsvpContact(e.target.value)}
                    placeholder="email@domain.com or +234..."
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold">{t('community.rsvp.guests')}</label>
                  <Select value={rsvpGuests} onValueChange={setRsvpGuests}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 Person</SelectItem>
                      <SelectItem value="2">2 Persons</SelectItem>
                      <SelectItem value="3">3 Persons</SelectItem>
                      <SelectItem value="5">Group (5 Persons)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setSelectedEventForRsvp(null)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" className="bg-primary text-primary-foreground">
                    {t('community.rsvp.submit')}
                  </Button>
                </div>
              </form>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}