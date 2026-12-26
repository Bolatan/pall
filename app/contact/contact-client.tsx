'use client';

import { ifeImages, ifeMapUrl, officialPalaceContactUrl } from '@/lib/ife-theme';
import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/components/language-provider';
import { siteConfig } from '@/lib/data';

export function ContactPageClient() {
  const { t, language } = useLanguage();
  const [form, setForm] = useState({
    name: '',
    contact: '',
    purpose: '',
    date: '',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState('');

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = t('contact.audience.error.name');
    if (!form.contact.trim()) e.contact = t('contact.audience.error.contact');
    if (!form.purpose.trim()) e.purpose = t('contact.audience.error.purpose');
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    const ref = `PAL-SEC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setReference(ref);
    setSubmitted(true);
  };

  const reset = () => {
    setForm({ name: '', contact: '', purpose: '', date: '', message: '' });
    setErrors({});
    setSubmitted(false);
    setReference('');
  };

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
      <section className="relative min-h-[35vh] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={ifeImages.palace}
            alt={t('contact.title')}
            className="h-full w-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-secondary/85 via-secondary/75 to-secondary/90" />
        </div>
        <div className="absolute right-0 top-0 h-full w-2 bg-aso-oke opacity-60" />

        <div className="container relative z-10 mx-auto flex min-h-[35vh] flex-col justify-end px-4 pb-12 lg:px-8">
          <Badge className="mb-4 w-fit border-gold/40 bg-gold/10 text-gold backdrop-blur-sm">
            <Send className="mr-1.5 h-3.5 w-3.5" />
            {language === 'en' ? 'Palace Contact & Location' : 'Ìkànnà Akọ̀wé Ọba'}
          </Badge>
          <h1 className="font-display text-4xl font-bold tracking-tight text-secondary-foreground sm:text-5xl">
            {t('contact.title')}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-secondary-foreground/85">{t('contact.subtitle')}</p>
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

          {/* Audience Request Form Routed to Palace Secretary */}
          <div className="lg:col-span-3">
            <Card className="border-border/60 p-6 shadow-lg lg:p-8">
              {submitted ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
                    <CheckCircle2 className="h-8 w-8 text-success" />
                  </div>
                  <h2 className="font-display text-2xl font-bold">{t('contact.audience.success.title')}</h2>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
                    {t('contact.audience.success.body')}
                  </p>
                  <div className="mt-4 rounded-lg border border-gold/30 bg-gold/5 px-6 py-3">
                    <span className="font-display text-lg font-bold text-primary">{reference}</span>
                  </div>
                  <Button onClick={reset} variant="outline" className="mt-8 border-primary/30">
                    {t('contact.audience.success.another')}
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-2">
                    <ShieldCheck className="h-5 w-5 text-gold" />
                    <Badge className="bg-gold/15 text-primary border-gold/30">
                      {language === 'en' ? 'Routed to Palace Secretary' : 'Sí Akọ̀wé Ọba'}
                    </Badge>
                  </div>

                  <h2 className="font-display text-2xl font-bold">{t('contact.audience.title')}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{t('contact.audience.subtitle')}</p>

                  <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="name" className="mb-1.5 block">
                          {t('contact.audience.name')} <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="name"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          className={errors.name ? 'border-destructive' : ''}
                        />
                        {errors.name && (
                          <p className="mt-1 flex items-center gap-1 text-xs text-destructive">
                            <AlertCircle className="h-3 w-3" />
                            {errors.name}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="contact" className="mb-1.5 block">
                          {t('contact.audience.contact')} <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="contact"
                          value={form.contact}
                          onChange={(e) => setForm({ ...form, contact: e.target.value })}
                          className={errors.contact ? 'border-destructive' : ''}
                        />
                        {errors.contact && (
                          <p className="mt-1 flex items-center gap-1 text-xs text-destructive">
                            <AlertCircle className="h-3 w-3" />
                            {errors.contact}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="purpose" className="mb-1.5 block">
                        {t('contact.audience.purpose')} <span className="text-destructive">*</span>
                      </Label>
                      <Textarea
                        id="purpose"
                        value={form.purpose}
                        onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                        className={errors.purpose ? 'border-destructive' : ''}
                        rows={3}
                      />
                      {errors.purpose && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-destructive">
                          <AlertCircle className="alert-circle h-3 w-3" />
                          {errors.purpose}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="date" className="mb-1.5 block">
                        {t('contact.audience.date')}
                      </Label>
                      <Input
                        id="date"
                        type="date"
                        value={form.date}
                        onChange={(e) => setForm({ ...form, date: e.target.value })}
                      />
                    </div>

                    <div>
                      <Label htmlFor="message" className="mb-1.5 block">
                        {t('contact.audience.message')}
                      </Label>
                      <Textarea
                        id="message"
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        rows={4}
                      />
                    </div>

                    <Button
                      type="submit"
                      size="lg"
                      className="w-full bg-gradient-to-r from-primary to-gold font-semibold shadow-md shadow-primary/20 hover:shadow-lg"
                    >
                      {t('contact.audience.submit')}
                      <Send className="ml-2 h-4 w-4" />
                    </Button>
                  </form>
                </>
              )}
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
