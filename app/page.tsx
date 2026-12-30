'use client';
import {ExploreMap} from '@/components/explore-map';
import {cmsMapLocation,type MapPoint} from '@/lib/explore-map';
import {itemTitle,itemDescription,asText,cmsUrl,safeMediaUrl} from '@/lib/cms';
import type {Storefront} from '@/lib/server/storefronts';
import {CultureHeading,CultureEmpty,EditorialCard} from '@/components/culture-section';
import {FeaturedNewsMedia} from '@/components/cms-content-view';

import {FestivalHero} from '@/components/festival-hero';
import {featuredFestival,publishedBackground} from '@/lib/royal-experience';
import {lagosDate} from '@/lib/hub/ticketing';
import { UpcomingEvents } from '@/components/upcoming-events';
import {CmsFeatured} from '@/components/cms-featured';
import { HeroBackdrop } from '@/components/hero-backdrop';

import { ifeImages } from '@/lib/ife-theme';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Crown,
  Newspaper,
  BookOpen,
  HandHeart,
  ShoppingBag,
  ArrowRight,
  Calendar,
  MapPin,
  Users,
  Sparkles,
  ChevronRight,
} from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/components/language-provider';
import {getKind,type HubRecord} from '@/lib/hub/catalog';
import {EventShare} from '@/components/event-share';
import {attachmentUrl} from '@/lib/hub/media';
import {sections} from '@/lib/content';
import { quarters } from '@/lib/data';

const iconMap = {
  Crown,
  Newspaper,
  BookOpen,
  HandHeart,
  ShoppingBag,
} as const;

function formatDate(dateStr: string, lang: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString(lang === 'yo' ? 'yo-NG' : 'en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function HomePage() {
  const { t, language } = useLanguage();
  const [published,setPublished]=useState<HubRecord[]>([]);
  const [updatesUnavailable,setUpdatesUnavailable]=useState(false);
  useEffect(()=>{let active=true;fetch('/api/hub/records?scope=public',{cache:'no-store'}).then(async r=>{if(!r.ok)throw new Error('Unavailable');return r.json()}).then(r=>{if(active)setPublished(r.records.filter((x:HubRecord)=>x.status==='approved'));}).catch(()=>{if(active)setUpdatesUnavailable(true);});return()=>{active=false;};},[]);
  const [stores,setStores]=useState<Storefront[]>([]);
  useEffect(()=>{let active=true;fetch('/api/storefronts',{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject()).then(r=>{if(active)setStores((r.stores||[]).slice(0,3));}).catch(()=>{});return()=>{active=false;};},[]);
  const mapPoints:MapPoint[]=(['landmarks','businesses','quarters'] as const).flatMap(section=>sections[section].map(r=>({id:section+':'+r.id,name:itemTitle(r,language),category:section==='businesses'?'business' as const:section==='quarters'?'quarter' as const:'landmark' as const,quarter:asText(r.quarter),description:itemDescription(r,language),href:cmsUrl(r.cmsSlug),...cmsMapLocation(section,r,language)})));
  const localized=(en:string,yo?:string)=>({en,yo:yo||en});
  const photo=(r:HubRecord,fallback:string)=>{const a=r.attachments?.find(x=>!x.private&&x.mime.startsWith('image/'));return a?attachmentUrl(a.id):typeof r.fields.image==='string'?r.fields.image:fallback;};
  const notices=published.filter(x=>['notice','palace-notice'].includes(x.kind)).map(r=>({id:r.id,title:localized(r.title,r.titleYo),excerpt:localized(r.description,r.descriptionYo),image:photo(r,ifeImages.palace),date:String(r.fields.date||r.createdAt),category:'announcement',urgent:['Urgent','Emergency'].includes(String(r.fields.severity)),author:'Reviewed community notice'}));
  const urgentNotices=notices.filter(r=>r.urgent),publishedNews=notices.filter(r=>!r.urgent);
  const publishedEvents=published.filter(x=>['community-event','festival-event','townhall'].includes(x.kind)&&!x.fields.eventRef&&(!x.fields.date||Date.parse(String(x.fields.date)+'T23:59:59Z')>=Date.now())).map(r=>({id:r.id,title:localized(r.title,r.titleYo),category:localized(r.kind==='festival-event'?'Festival':'Community event'),location:localized(String(r.fields.location||'Ilé-Ifẹ̀')),date:String(r.fields.date||''),venue:String(r.fields.location||''),href:'/hub/'+getKind(r.kind)?.module+'?record='+encodeURIComponent(r.id),image:photo(r,ifeImages.olojo),attending:Number(r.counts?.rsvp||0)}));
  const [eventFilter] = useState('upcoming');

  const quickLinks = [
    { href: '/palace', icon: 'Crown', titleKey: 'home.quicklinks.palace', descKey: 'home.quicklinks.palace.desc' },
    { href: '/community', icon: 'Newspaper', titleKey: 'home.quicklinks.community', descKey: 'home.quicklinks.community.desc' },
    { href: '/heritage', icon: 'BookOpen', titleKey: 'home.quicklinks.heritage', descKey: 'home.quicklinks.heritage.desc' },
    { href: '/development', icon: 'HandHeart', titleKey: 'home.quicklinks.development', descKey: 'home.quicklinks.development.desc' },
    { href: '/marketplace', icon: 'ShoppingBag', titleKey: 'home.quicklinks.marketplace', descKey: 'home.quicklinks.marketplace.desc' },
  ] as const;

  const latestNews = [...sections.newsItems.filter(n=>!n.urgent),...publishedNews].sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,3);
  const upcomingEvents = publishedEvents.slice(0, 4);
  const featuredHeritage = sections.heritageItems.filter(h=>h.access==='public').sort((a,b)=>Number(!!b.cmsFeatured)-Number(!!a.cmsFeatured)).slice(0,3);

  const festival=featuredFestival(sections.eventItems,lagosDate()),background=publishedBackground(sections.galleryItems);
  return (
    <div className="flex flex-col">
      <div className="bg-secondary text-secondary-foreground border-b px-4 py-3"><div className="container mx-auto flex flex-wrap items-center justify-between gap-2 text-sm"><span>Explore the new community hub: heritage, local business, diaspora and opportunities.</span><Link className="rounded bg-gold px-4 py-2 font-semibold text-black" href="/hub">Open Community Hub</Link></div></div>
      {/* Reviewed community notices */}
      {urgentNotices.length > 0 && (
        <div className="bg-destructive text-destructive-foreground py-3 px-4 shadow-lg border-b border-destructive/20 relative z-20">
          <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2.5 font-medium">
              <span className="relative flex h-3 w-3 shrink-0">
                <span className="ife-notice-ping animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
              </span>
              <Badge variant="outline" className="border-white/40 text-white bg-white/10 uppercase tracking-wider text-[10px] shrink-0 font-bold">
                {language === 'en' ? 'REVIEWED COMMUNITY NOTICE' : 'ÌKÉDE ÀGBÈGBÈ'}
              </Badge>
              <span className="line-clamp-1 font-semibold">{urgentNotices[0].title[language]}</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs text-white/80 hidden md:inline">{urgentNotices[0].author}</span>
              <Button asChild size="sm" variant="secondary" className="h-8 text-xs font-bold bg-white text-destructive hover:bg-white/90">
                <Link href="/community">
                  {language === 'en' ? 'Read Notice' : 'Kà Ìkéde'}
                  <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Hero */}
      <section className={"hero-section ife-home-hero relative w-full overflow-hidden "+(festival?"royal-festival":"")}>
        <FestivalHero src={safeMediaUrl(festival?.image)||ifeImages.olojo} alt={festival?.image?itemTitle(festival,language):"The 2020 Ọlọ́jọ́ Festival celebration in Ilé-Ifẹ̀"} video={festival?.heroVideoUrl||background?.videoUrl||background?.src}/>

        <div className="container relative z-10 mx-auto grid min-h-[76vh] items-center gap-10 px-4 pb-24 pt-16 text-center text-white sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14 lg:py-20 lg:text-left">
          <div className="min-w-0">
            {festival&&festival.cmsSlug&&<Link href={cmsUrl(festival.cmsSlug)} className="mb-4 inline-flex rounded-full border border-gold bg-black/45 px-4 py-2 text-sm font-semibold text-white">{itemTitle(festival,language)} · Festival programme</Link>}
            <p lang="yo" className="ife-welcome animate-fade-up mb-4 text-base font-semibold tracking-wide sm:text-lg">
              Ẹ káàbọ̀ sí Ilé-Ifẹ̀
            </p>
            <h1 className="animate-fade-up font-display text-4xl font-bold leading-[1.12] tracking-tight text-balance sm:text-5xl lg:text-6xl" style={{ animationDelay: '0.1s' }}>
              {t('home.hero.title')}
            </h1>
            <div className="my-6 h-1.5 w-24 rounded-full bg-aso-oke mx-auto lg:mx-0" aria-hidden="true" />
            <p className="animate-fade-up mx-auto max-w-xl text-lg leading-relaxed text-white lg:mx-0" style={{ animationDelay: '0.2s' }}>
              {t('home.hero.subtitle')}
            </p>
            <div className="animate-fade-up mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap lg:justify-start" style={{ animationDelay: '0.3s' }}>
              <Button asChild size="lg" className="w-full bg-white text-slate-900 hover:bg-slate-100 font-semibold shadow-xl shadow-primary/30 sm:w-auto">
                <Link href="/contact">{t('cta.audience')}<ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="w-full border-white/80 bg-black/30 text-white hover:bg-black/55 hover:text-white sm:w-auto">
                <Link href="/discover">{t('cta.explore')}</Link>
              </Button>
            </div>
          </div>

          <figure className="ife-hero-figure relative mx-auto w-full max-w-[19rem] lg:max-w-[26rem]">
            <div className="ife-photo-frame p-2">
              <img src={ifeImages.ooni} alt={t('palace.oni.title')} className="aspect-[5/6] w-full rounded-t-[8rem] object-cover object-center" loading="eager" />
              <figcaption className="bg-card px-5 py-4 text-left text-card-foreground">
                <span className="block font-semibold">{t('palace.oni.title')}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{t('palace.oni.role')}</span>
              </figcaption>
            </div>
          </figure>
        </div>
      </section>

      {/* Quick Links */}
      <section className="container relative z-10 mx-auto -mt-8 px-4 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {quickLinks.map((link, i) => {
            const Icon = iconMap[link.icon as keyof typeof iconMap];
            return (
              <Link key={link.href} href={link.href}>
                <Card
                  className="ife-quick-card group h-full cursor-pointer bg-card p-5 shadow-md transition-all hover:-translate-y-1 hover:shadow-lg"
                  style={{ animationDelay: `${i * 0.05}s` }}
                >
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-muted text-primary transition-all group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-5 w-5" weight="regular" />
                  </div>
                  <h3 className="font-display text-base font-bold">{t(link.titleKey as never)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t(link.descKey as never)}</p>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* About / Stats */}
      <section className="culture-collection">
        <CultureHeading title={language==='en'?'Discover Ilé-Ifẹ̀':'Ṣàwárí Ilé-Ifẹ̀'} description={language==='en'?'Explore the people, places and living traditions of the city.':'Ṣàwárí àwọn ènìyàn, ibi àti àṣà ìbílẹ̀.'} href="/discover" linkLabel={language==='en'?'All cultural experiences':'Gbogbo àṣà'}/>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[
          {href:'/discover#landmarks',image:ifeImages.oranmiyan,title:language==='en'?'Sacred landmarks':'Àwọn ibi mímọ́'},
          {href:'/discover#museum',image:ifeImages.bronze,title:language==='en'?'Digital museum':'Ilé ìkóhun ìṣẹ̀ǹbáyé'},
          {href:'/discover#festivals',image:ifeImages.olojo,title:language==='en'?'Festivals & tickets':'Àwọn ayẹyẹ'},
          {href:'/discover#royal-history',image:ifeImages.palace,title:language==='en'?'Royal history':'Ìtàn ọba'}
        ].map(entry=><Link className="culture-hero-tile" href={entry.href} key={entry.href}><img src={entry.image} alt="" loading="lazy"/><h3 className="text-xl font-bold">{entry.title}</h3><span className="mt-2 inline-flex items-center gap-2 text-sm font-medium">{language==='en'?'Explore':'Ṣàwárí'}<ArrowRight className="h-4 w-4"/></span></Link>)}</div>
      </section>
      <UpcomingEvents />
      <CmsFeatured/>
      <section className="culture-collection">
        <CultureHeading title={language==='en'?'Local enterprise & artisans':'Àwọn oníṣòwò àti oníṣẹ́ ọwọ́'} href="/marketplace/vendors" linkLabel={language==='en'?'Explore storefronts':'Wo ilé ìtajà'}/>
        {stores.length?<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{stores.map(store=><Link key={store.id} href={"/marketplace/vendors/"+store.id} className="culture-editorial-card">{(store.image||store.products.find(p=>p.image)?.image)&&<img src={store.image||store.products.find(p=>p.image)?.image} alt="" loading="lazy" className="aspect-video w-full object-cover"/>}<div className="p-5 space-y-2"><h3 className="font-semibold text-lg">{store.name}</h3><p className="text-sm text-muted-foreground line-clamp-3">{store.description||store.category}</p><span className="culture-link text-sm">Visit storefront<ArrowRight className="h-4 w-4"/></span></div></Link>)}</div>:sections.businesses.length?<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[...sections.businesses].sort((a,b)=>Number(!!b.cmsFeatured)-Number(!!a.cmsFeatured)).slice(0,3).map(r=><EditorialCard data={r} key={r.id} language={language}/>)}</div>:<CultureEmpty href="/marketplace/vendors" label="Visit vendor storefronts">Explore approved vendor listings and local businesses as they are published.</CultureEmpty>}
      </section>

      <section className="container mx-auto px-4 py-20 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <div>
            <Badge variant="outline" className="mb-4 border-gold/30 text-primary">
              {language === 'en' ? 'About Ile-Ife' : 'Nípa Ilé-Ifẹ̀'}
            </Badge>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {t('home.about.title')}
            </h2>
            <p className="mt-6 text-base leading-relaxed text-muted-foreground">{t('home.about.body')}</p>
            <div className="mt-8">
              <Button asChild variant="link" className="h-auto p-0 text-primary hover:text-gold">
                <Link href="/palace">
                  {t('cta.learnMore')}
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { label: t('home.about.stat1.label'), value: t('home.about.stat1.value') },
              { label: t('home.about.stat2.label'), value: t('home.about.stat2.value') },
              { label: t('home.about.stat3.label'), value: t('home.about.stat3.value') },
              { label: t('home.about.stat4.label'), value: t('home.about.stat4.value') },
            ].map((stat, i) => (
              <div
                key={stat.label}
                className="ife-stat rounded-xl border border-border bg-card p-5 text-center shadow-sm"
              >
                <div className="font-display text-xl font-bold text-primary sm:text-2xl">
                  {stat.value}
                </div>
                <div className="mt-1 text-sm font-medium text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Local identity: historic landmarks and community traditions */}
      <section className="ife-place-section border-y border-border py-16 sm:py-20">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">{t('home.places.title')}</h2>
              <p className="mt-2 max-w-xl text-muted-foreground">{t('home.places.subtitle')}</p>
            </div>
            <Button asChild variant="outline" className="self-start border-primary/40 bg-card sm:self-auto">
              <Link href="/heritage">{t('cta.browse')}<ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { src: ifeImages.oduduwa, title: 'home.places.oduduwa', detail: 'home.places.oduduwa.location', pos: 'object-[50%_38%]' },
              { src: ifeImages.oranmiyan, title: 'home.places.oranmiyan', detail: 'home.places.oranmiyan.detail', pos: 'object-center' },
              { src: ifeImages.olojo, title: 'home.places.olojo', detail: 'home.places.olojo.detail', pos: 'object-center' },
              { src: ifeImages.oau, title: 'home.places.oau', detail: 'home.places.oau.detail', pos: 'object-center' },
            ].map((place) => (
              <figure key={place.title} className="ife-place-card overflow-hidden rounded-xl bg-card shadow-md">
                <img src={place.src} alt={t(place.title as never)} className={'aspect-[4/3] w-full object-cover ' + place.pos} loading="lazy" />
                <figcaption className="border-t-4 border-gold p-4">
                  <h3 className="font-display text-lg font-bold text-primary">{t(place.title as never)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t(place.detail as never)}</p>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-10 rounded-xl border border-gold/40 bg-card px-5 py-5 sm:px-7">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <h3 className="font-semibold text-primary">{t('home.places.quarters')}</h3>
              <div className="flex flex-wrap gap-2">
                {quarters.map((quarter) => (
                  <Link key={quarter.id} href="/chiefs" className="rounded-md border border-gold/40 px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-primary hover:text-white">
                    {quarter.name[language]}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* News */}
      <section className="bg-muted/30 py-20">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="outline" className="mb-3 border-primary/30 text-primary">
                <Newspaper className="mr-1.5 h-3.5 w-3.5" />
                {language === 'en' ? 'News' : 'Ìròyìn'}
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('home.news.title')}</h2>
              <p className="mt-2 text-muted-foreground">{t('home.news.subtitle')}</p>
            </div>
            <Button asChild variant="outline" className="border-primary/30 hover:bg-primary/5">
              <Link href="/community">
                {t('cta.viewAll')}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {!latestNews.length&&<p className="text-sm text-muted-foreground">{updatesUnavailable?'Community updates are temporarily unavailable.':'No approved community notices yet.'} <Link href="/palace" className="underline text-primary">Explore the palace</Link></p>}{latestNews.map((news) => (
              <Link key={news.id} href={news.cmsSlug?"/content/"+encodeURIComponent(news.cmsSlug):"/community"}>
                <Card className="group h-full overflow-hidden border-border/60 shadow-md transition-all hover:-translate-y-1 hover:border-gold/40 hover:shadow-xl">
                  <div className="relative aspect-video overflow-hidden">
                    <FeaturedNewsMedia data={news} media={(news as any).cmsMedia} className="h-full w-full object-cover"/>
                    <div className="absolute left-3 top-3">
                      <Badge className="bg-secondary/90 text-secondary-foreground backdrop-blur-sm">
                        {t(`community.news.category.${news.category}` as never)}
                      </Badge>
                    </div>
                  </div>
                  <div className="p-5">
                    <p className="mb-2 text-xs text-muted-foreground">{formatDate(news.date, language)}</p>
                    <h3 className="font-display text-lg font-bold leading-snug transition-colors group-hover:text-primary">
                      {news.title[language]}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground line-clamp-2">
                      {news.excerpt[language]}
                    </p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Events */}
      <section className="container mx-auto px-4 py-20 lg:px-8">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="outline" className="mb-3 border-primary/30 text-primary">
              <Calendar className="mr-1.5 h-3.5 w-3.5" />
              {language === 'en' ? 'Events' : 'Àlejò'}
            </Badge>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('home.events.title')}</h2>
            <p className="mt-2 text-muted-foreground">{t('home.events.subtitle')}</p>
          </div>
          <Button asChild variant="outline" className="border-primary/30 hover:bg-primary/5">
            <Link href="/community">
              {t('cta.viewAll')}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {!upcomingEvents.length&&<p className="text-sm text-muted-foreground">{updatesUnavailable?'Events are temporarily unavailable.':'No approved upcoming events yet.'}</p>}{upcomingEvents.map((event) => (
            <Card key={event.id} className="group overflow-hidden border-border/60 shadow-md transition-all hover:-translate-y-1 hover:border-gold/40 hover:shadow-lg">
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={event.image}
                  alt={event.title[language]}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <Badge className="bg-gold/90 text-gold-foreground backdrop-blur-sm">
                    {event.category[language]}
                  </Badge>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-display text-base font-bold leading-snug transition-colors group-hover:text-primary">
                  {event.title[language]}
                </h3>
                <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-primary/60" />
                    <span>{event.date?formatDate(event.date, language):"Date to be confirmed"}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-primary/60" />
                    <span className="truncate">{event.location[language]}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-primary/60" />
                    <span>{event.attending.toLocaleString()} {t('common.attending')}</span>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2"><Link href={event.href} className="text-sm font-semibold text-primary underline">View event</Link><EventShare event={{title:event.title[language],date:event.date,venue:event.venue,href:event.href}}/></div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Ife Section */}
      <section className="relative overflow-hidden bg-secondary text-secondary-foreground">
        <div className="container mx-auto px-4 py-20 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div className="relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-2xl">
                <img
                  src={ifeImages.ooni}
                  alt={t('palace.oni.title')}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              </div>
              {/* Decorative frame */}
              <div className="absolute -left-4 -top-4 h-24 w-24 rounded-tl-2xl border-l-4 border-t-4 border-gold" />
              <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-br-2xl border-b-4 border-r-4 border-gold" />
            </div>

            <div>
              <Badge className="mb-4 border-gold/40 bg-gold/10 text-gold">
                <Crown className="mr-1.5 h-3.5 w-3.5" />
                {t('home.oni.current')}
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('home.oni.title')}</h2>
              <p className="mt-1 text-sm font-medium uppercase tracking-wider text-gold/80">{t('home.oni.lineage')}</p>
              <p className="mt-6 text-base leading-relaxed text-secondary-foreground/80">{t('home.oni.body')}</p>
              <div className="mt-8">
                <Button asChild className="bg-gold text-gold-foreground hover:bg-gold/90">
                  <Link href="/palace">
                    {t('cta.learnMore')}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="culture-collection"><CultureHeading title={language==='en'?'Explore the city':'Ṣàwárí ìlú'} href="/explore" linkLabel={language==='en'?'Open interactive map':'Ṣí máàpù'}/><ExploreMap points={mapPoints}/></section>
      {/* Heritage Preview */}
      <section className="container mx-auto px-4 py-20 lg:px-8">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="outline" className="mb-3 border-primary/30 text-primary">
              <BookOpen className="mr-1.5 h-3.5 w-3.5" />
              {t('home.heritage.title')}
            </Badge>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('home.heritage.title')}</h2>
            <p className="mt-2 max-w-xl text-muted-foreground">{t('home.heritage.subtitle')}</p>
          </div>
          <Button asChild variant="outline" className="border-primary/30 hover:bg-primary/5">
            <Link href="/heritage">
              {t('cta.browse')}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {featuredHeritage.map((item) => (
            <Link key={item.id} href={cmsUrl(item.cmsSlug)||"/heritage"}>
              <Card className="group h-full overflow-hidden border-border/60 shadow-md transition-all hover:-translate-y-1 hover:border-gold/40 hover:shadow-xl">
                <div className="relative aspect-[3/2] overflow-hidden">
                  {safeMediaUrl(item.image)?<img
                    src={safeMediaUrl(item.image)}
                    alt={item.title[language]}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy" referrerPolicy="no-referrer"
                  />:<div className="h-full bg-gold/10 flex items-center justify-center text-primary/50"><BookOpen className="h-12 w-12"/></div>}
                  <div className="absolute left-3 top-3">
                    <Badge className="bg-secondary/90 text-secondary-foreground backdrop-blur-sm">
                      {item.type[language]}
                    </Badge>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-bold leading-snug transition-colors group-hover:text-primary">
                    {item.title[language]}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground line-clamp-2">
                    {item.description[language]}
                  </p>
                  <p className="mt-3 text-xs text-muted-foreground">
                    {t('common.contributor')}: {item.contributor}
                  </p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden py-20">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-card to-secondary" />
        <div className="absolute inset-0 bg-aso-oke-soft opacity-30" />
        <div className="container relative z-10 mx-auto max-w-3xl px-4 text-center text-secondary-foreground lg:px-8">
          <Sparkles className="mx-auto mb-6 h-12 w-12 text-gold animate-float" />
          <h2 className="font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl md:text-5xl">
            {t('home.cta.title')}
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-secondary-foreground/85">
            {t('home.cta.body')}
          </p>
          <p className="mt-4 text-sm text-secondary-foreground/60">{t('home.cta.note')}</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="w-full bg-gold font-semibold text-gold-foreground shadow-xl shadow-black/20 transition-all hover:scale-105 sm:w-auto"
            >
              <Link href="/contact">
                {t('cta.join')}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="w-full border-gold/40 bg-secondary-foreground/5 text-secondary-foreground backdrop-blur-sm hover:bg-secondary-foreground/10 sm:w-auto"
            >
              <Link href="/contact">{t('cta.support')}</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
