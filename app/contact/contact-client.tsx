'use client';
import {RoyalAudienceForm} from '@/components/royal-audience-form';

import { HeroBackdrop } from '@/components/hero-backdrop';

import { ifeImages, ifeMapUrl, officialPalaceContactUrl } from '@/lib/ife-theme';
import React from 'react';
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Clock,
  Send,
  ExternalLink,
} from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/components/language-provider';
import { siteConfig } from '@/lib/data';

export function ContactPageClient() {
  const { t, language } = useLanguage();
  const whatsappCleaned = siteConfig.whatsapp.replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${whatsappCleaned}?text=${encodeURIComponent(
    'Hello Palace Secretary, I would like to inquire about an audience/official matter.'
  )}`;

  const contactCards = [
    {
      icon: MapPin,
      label: t('contact.info.address'),
      value: siteConfig.address,
      href: ifeMapUrl,
      isExternal: true,
    },
    {
      icon: Phone,
      label: t('contact.info.phone'),
      value: siteConfig.phone,
      href: `tel:${siteConfig.phone.replace(/\s/g, '')}`,
      isExternal: false,
    },
    {
      icon: Mail,
      label: t('contact.info.email'),
      value: siteConfig.email,
      href: `mailto:${siteConfig.email}`,
      isExternal: false,
    },
    {
      icon: Mail,
      label: t('contact.info.secretaryEmail'),
      value: siteConfig.secretaryEmail,
      href: `mailto:${siteConfig.secretaryEmail}`,
      isExternal: false,
    },
    {
      icon: MessageCircle,
      label: t('contact.info.whatsapp'),
      value: whatsappCleaned ? t('contact.info.whatsappChat') : '',
      href: whatsappUrl,
      isExternal: true,
      highlight: true,
    },
  ].filter((card) => Boolean(card.value));

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="hero-section relative min-h-[35vh] overflow-hidden">
        <HeroBackdrop src={ifeImages.palace} alt={t('contact.title')} />

        <div className="container relative z-10 mx-auto flex min-h-[35vh] flex-col justify-end px-4 pb-12 pt-12 lg:px-8">
          <Badge className="mb-4 w-fit border-[#d6b86e] bg-[#10382a] text-[#f7e4b3] hover:bg-[#10382a]">
            <Send className="mr-1.5 h-3.5 w-3.5" />
            {language === 'en' ? 'Palace Contact & Location' : 'Ìkànnà Akọ̀wé Ọba'}
          </Badge>
          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {t('contact.title')}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white">{t('contact.subtitle')}</p>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-5">
          {/* Contact Details & Interactive Map */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="font-display text-2xl font-bold">{t('contact.info.title')}</h2>

            <div className="space-y-4">
              {contactCards.map((c, i) => {
                const Icon = c.icon;
                return (
                  <a
                    key={i}
                    href={c.href}
                    target={c.isExternal ? '_blank' : '_self'}
                    rel={c.isExternal ? 'noopener noreferrer' : ''}
                    className={`group flex items-start gap-4 rounded-xl border p-4 shadow-sm transition-all hover:shadow-md ${
                      c.highlight
                        ? 'border-emerald-500/40 bg-emerald-500/5 hover:border-emerald-500'
                        : 'border-border/60 bg-card hover:border-gold/40'
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg transition-all ${
                        c.highlight
                          ? 'bg-emerald-500 text-white'
                          : 'bg-gradient-to-br from-primary/10 to-gold/10 text-primary group-hover:from-primary group-hover:to-gold group-hover:text-primary-foreground'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{c.label}</div>
                      <div className="mt-0.5 text-sm font-medium flex items-center justify-between">
                        <span className="truncate">{c.value}</span>
                        {c.isExternal && <ExternalLink className="h-3.5 w-3.5 ml-1 text-muted-foreground group-hover:text-primary" />}
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>

            <a href={officialPalaceContactUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4">
              {language === 'en' ? 'Visit the official palace contact page' : 'Lọ sí ojú-òpó ìbánisọ̀rọ̀ ààfin'} <ExternalLink className="h-4 w-4" />
            </a>

            {/* Office Hours */}
            <div className="flex items-center gap-3 rounded-xl border border-gold/20 bg-gold/5 p-4">
              <Clock className="h-5 w-5 flex-shrink-0 text-gold" />
              <div>
                <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{t('contact.info.hours')}</div>
                <div className="mt-0.5 text-sm font-medium">{t('contact.info.hoursValue')}</div>
              </div>
            </div>

            {/* Google Maps Interactive Iframe */}
            <div className="space-y-2">
              <h3 className="font-display text-lg font-bold flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                {t('contact.map.title')}
              </h3>
              <div className="overflow-hidden rounded-xl border border-border/60 shadow-md aspect-video relative bg-muted">
                <iframe
                  title="Ooni of Ife Palace map location"
                  src={siteConfig.googleMapsEmbed}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-3" id="audience-request"><RoyalAudienceForm returnTo="/contact#audience-request"/></div>
        </div>
      </section>
    </div>
  );
}
