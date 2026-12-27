'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MapPin, Phone, Mail, MessageCircle, Clock, Send } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { IfeWordmark } from '@/components/ife-wordmark';
import { RouteIcon } from '@/components/route-icon';
import { useLanguage } from '@/components/language-provider';
import { siteConfig } from '@/lib/data';
import { ifeImageCredits, officialPalaceContactUrl } from '@/lib/ife-theme';
import { translations } from '@/lib/i18n';

export function SiteFooter() {
  const { t, language } = useLanguage();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer className="relative mt-20 bg-secondary text-secondary-foreground">
      <div className="h-2 w-full bg-aso-oke" />

      <div className="container mx-auto px-4 py-12 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* Brand */}
          <div className="">
            <div className="flex items-center gap-3">
              <IfeWordmark className="h-10 w-10 lg:h-12 lg:w-12" />
              <div>
                <div className="font-display text-lg font-bold">{t('site.name')}</div>
                <div className="text-xs text-secondary-foreground/70">{t('site.tagline')}</div>
              </div>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-secondary-foreground/80">
              {t('footer.about')}
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-gold">
              {language === 'en' ? 'Quick Links' : 'Àtọ́kọ̀ Kíákía'}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { href: '/palace', key: 'footer.links.palace' },
                { href: '/community', key: 'footer.links.community' },
                { href: '/chiefs', key: 'footer.links.chiefs' },
                { href: '/heritage', key: 'footer.links.heritage' },
                { href: '/development', key: 'nav.development' },
                { href: '/marketplace', key: 'nav.marketplace' },
                { href: '/hub', key: 'nav.hub' },
                { href: '/contact', key: 'footer.links.contact' },
              ].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="inline-flex items-start gap-2 text-secondary-foreground/70 transition-colors hover:text-gold"
                  >
                    <RouteIcon href={l.href} className="mt-0.5 h-4 w-4 shrink-0 text-gold/70" />
                    {t(l.key as never)}
                  </Link>
                </li>
              ))}
              <li><Link href="/content" className="inline-flex items-start gap-2 text-secondary-foreground/70 hover:text-gold"><RouteIcon href="/content" className="mt-0.5 h-4 w-4 shrink-0 text-gold/70"/>{language==='en'?'Published content':'Àkóónú tí a tẹ̀ jáde'}</Link></li>
            </ul>
          </div>

          {/* Contact + Newsletter */}
          <div>
            <h3 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-gold">
              {t('contact.info.title')}
            </h3>
            <ul className="space-y-3 text-sm text-secondary-foreground/70">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-gold/70" />
                <span>{siteConfig.address}</span>
              </li>
              {siteConfig.phone && <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 flex-shrink-0 text-gold/70" />
                <span>{siteConfig.phone}</span>
              </li>}
              {siteConfig.email && <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 flex-shrink-0 text-gold/70" />
                <span>{siteConfig.email}</span>
              </li>}
              <li><a href={officialPalaceContactUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-gold">{language === 'en' ? 'Official palace contact (external)' : 'Ìbánisọ̀rọ̀ ààfin (òde)'}</a></li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 flex-shrink-0 text-gold/70" />
                <span>{t('contact.info.hoursValue')}</span>
              </li>
            </ul>

            <div className="mt-5">
              <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-secondary-foreground/90">
                {t('footer.newsletter.title')}
              </h4>
              <p className="mb-3 text-xs text-secondary-foreground/60">{t('footer.newsletter.body')}</p>
              <Link href="/hub/notifications" className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-gold-foreground"><RouteIcon href="/hub/notifications" />Manage community updates</Link>
            </div>
          </div>
        </div>

        <p className="mt-8 text-xs"><Link href="/credits" className="underline">{language === 'en' ? 'Historical references and image credits' : 'Orísun ìtàn àti fọ́tò'}</Link></p>
        {/* Bottom bar */}
        <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-secondary-foreground/10 pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-secondary-foreground/60">
            &copy; {new Date().getFullYear()} {t('site.name')}. {t('footer.rights')}
          </p>
          <p className="text-xs text-secondary-foreground/50">{t('footer.disclaimer')}</p>
        </div>
      </div>
    </footer>
  );
}
