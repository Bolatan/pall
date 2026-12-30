'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Languages, User, LogOut, LogIn, UserPlus, ShieldAlert, LayoutDashboard } from '@/components/icons';
import { ApprovalNotificationBell } from '@/components/approval-alerts';
import { WebsiteSearch } from '@/components/site-search';
import { Button } from '@/components/ui/button';
import { IfeWordmark } from '@/components/ife-wordmark';
import { RouteIcon } from '@/components/route-icon';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLanguage } from '@/components/language-provider';
import { useAuth } from '@/components/auth-provider';
import { navLinks } from '@/lib/data';
import { cn } from '@/lib/utils';

const primaryNav = ['/', '/palace', '/hub', '/marketplace'];
// Events are accessed within Community Hub; Chiefs remains within Palace.
const extraNavLinks = navLinks.filter(l=>!primaryNav.includes(l.href)&&!['/chiefs','/hub/ticketing'].includes(l.href));
const palaceNav=[{href:'/palace',en:'Palace overview',yo:'Ààfin'},{href:'/palace?tab=lineage',en:'Royal lineage',yo:'Ìran ọba'},{href:'/palace?tab=history',en:'Palace history',yo:'Ìtàn ààfin'},{href:'/palace?tab=quarters',en:'Traditional quarters',yo:'Àwọn àdúgbò'},{href:'/palace/departments',en:'Palace Departments',yo:'Àwọn ẹ̀ka ààfin'},{href:'/chiefs',en:'Chiefs',yo:'Àwọn ìjòyè'},{href:'/palace/isoro-priests',en:'Isoro Priests',yo:'Àwọn Ìsòrò'},{href:'/palace/emese',en:'Emese',yo:'Emèsè'},{href:'/palace?tab=announcements',en:'Palace announcements',yo:'Ìkéde ààfin'},{href:'/palace?tab=ooni-news',en:'Ooni in the News',yo:'Ọọ̀ni nínú ìròyìn'},{href:'/palace?tab=ooni-gallery',en:'Ooni’s Gallery',yo:'Àwòrán Ọọ̀ni'},{href:'/palace?tab=gallery',en:'Palace media gallery',yo:'Àwòrán ààfin'},{href:'/palace?tab=audience',en:'Royal audience',yo:'Ìpàdé ọba'}];
const communityDirectories=[{href:'/community/agboles',en:'Agboles',yo:'Àgbo-ilé'},{href:'/community/prominent-individuals',en:'Prominent individuals',yo:'Àwọn ènìyàn olókìkí'}];
const commerceNav=[{href:'/marketplace',en:'Crafts & textiles',yo:'Iṣẹ́ ọnà àti aṣọ'},{href:'/marketplace/vendors',en:'Vendor storefronts',yo:'Àwọn olùtajà'},{href:'/directory',en:'Local business directory',yo:'Àwọn ilé iṣẹ́'},{href:'/tourism',en:'Tourism & heritage',yo:'Ìrìn-àjò àti àṣà'},{href:'/vendor/dashboard?tab=profile',en:'Become a vendor',yo:'Di olùtajà'},{href:'/vendor/dashboard',en:'Vendor & visitor workspace',yo:'Ibi iṣẹ́ olùtajà àti àlejò'}];

export function SiteHeader() {
  const { t, language, toggleLanguage } = useLanguage();
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href==='/'?pathname==='/':href==='/palace'?pathname.startsWith('/palace')||pathname==='/chiefs':href==='/hub'?pathname.startsWith('/hub'):pathname.startsWith(href);

  const isOfficerOrAdmin = !!user && ['UNION_OFFICER','PALACE_ADMIN','SUPER_ADMIN'].some(role=>user.role===role||user.roles?.some(r=>r===role));
  const isNewsAuthor=!!user&&(user.role==='NEWS_AUTHOR'||user.roles?.includes('NEWS_AUTHOR'));
  const adminHref=isOfficerOrAdmin?'/admin':'/admin/content?section=ooniNews';

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        scrolled
          ? 'border-b border-gold/20 bg-background/95 shadow-md shadow-black/5 backdrop-blur-md'
          : 'border-b border-transparent bg-background',
      )}
    >
      {/* Top aso-oke-inspired accent bar */}
      <div className="h-2 w-full bg-aso-oke" />
      <div className="flex items-center justify-center bg-secondary px-3 py-1.5 text-center text-xs text-secondary-foreground lg:min-h-[2.25rem] lg:px-32">
        {language === 'en' ? 'Independent Ilé-Ifẹ̀ community platform' : 'Ojú-òpó àgbègbè Ilé-Ifẹ̀ aládàáni'}
      </div>

      <div className="container mx-auto flex min-h-[4rem] items-center justify-between gap-2 px-4 py-2 lg:min-h-[5rem] lg:gap-3 lg:px-8">
        {/* Logo */}
        <Link href="/" className="group flex min-w-0 items-center gap-3 lg:shrink-0">
          <IfeWordmark className="h-10 w-10 lg:h-12 lg:w-12" />
          <div className="flex flex-col leading-tight">
            <span className="font-display text-lg font-bold tracking-tight lg:text-xl">
              {t('site.name')}
            </span>
            <span className="hidden text-[11px] font-medium text-muted-foreground sm:block">
              {t('site.tagline')}
            </span>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden min-w-0 flex-1 flex-nowrap items-center justify-center gap-0.5 xl:flex">
          {primaryNav.map(href=>navLinks.find(l=>l.href===href)!).map((link) => link.href==='/palace'?(
            <DropdownMenu key={link.href}><DropdownMenuTrigger className={cn('flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-2 text-xs font-medium 2xl:text-sm',isActive('/palace')?'text-primary':'text-foreground/70 hover:text-primary')}><RouteIcon href="/palace" className="h-3.5 w-3.5"/>{t(link.key as never)} ▾</DropdownMenuTrigger><DropdownMenuContent align="center" collisionPadding={16} className="grid w-[52rem] max-w-[calc(100vw_-_2rem)] grid-cols-3 gap-1 overflow-y-auto p-3 max-h-[min(70vh,var(--radix-dropdown-menu-content-available-height))] 2xl:w-[64rem] 2xl:grid-cols-4">{palaceNav.map(l=><DropdownMenuItem key={l.href} asChild><Link href={l.href} className="flex min-w-0 cursor-pointer items-center gap-2 rounded-md px-3 py-3"><RouteIcon href={l.href.split('?')[0]} className="h-4 w-4 shrink-0"/><span className="min-w-0 break-words leading-snug">{language==='en'?l.en:l.yo}</span></Link></DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
          ):link.href==='/marketplace'?(
            <DropdownMenu key={link.href}><DropdownMenuTrigger className={cn('flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-2 text-xs font-medium 2xl:text-sm',(['/marketplace','/directory','/tourism','/vendor'].some(p=>pathname.startsWith(p)))?'text-primary':'text-foreground/70 hover:text-primary')}><RouteIcon href="/marketplace" className="h-3.5 w-3.5"/>{language==='en'?'Marketplace':'Ọjà'} ▾</DropdownMenuTrigger><DropdownMenuContent align="start" className="w-64">{commerceNav.map(l=><DropdownMenuItem key={l.href} asChild><Link href={l.href} className="flex items-center gap-2 py-3"><RouteIcon href={l.href.split('?')[0]}/>{language==='en'?l.en:l.yo}</Link></DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
          ):(
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href)?'page':undefined}
              className={cn(
                'relative flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-2 text-xs font-medium transition-colors 2xl:px-3 2xl:text-sm',
                isActive(link.href)
                  ? 'text-primary'
                  : 'text-foreground/70 hover:text-primary',
              )}
            >
              <RouteIcon href={link.href} className="hidden h-3.5 w-3.5 shrink-0 xl:block" />
              {link.href==='/hub'?(language==='en'?'Community Hub':'Àgbègbè'):t(link.key as never)}
              {isActive(link.href) && (
                <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-gold to-primary" />
              )}
            </Link>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger className="whitespace-nowrap rounded-md px-2 py-2 text-sm font-medium text-foreground/70 hover:text-primary">{language === 'en' ? 'More' : 'Sí i'} ▾</DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {extraNavLinks.map((l) => <DropdownMenuItem key={l.href} asChild><Link href={l.href} className="flex cursor-pointer items-center gap-2"><RouteIcon href={l.href} className="h-4 w-4" />{l.href==='/community'?(language==='en'?'News & announcements':'Ìròyìn àti ìkéde'):t(l.key as never)}</Link></DropdownMenuItem>)}
              {communityDirectories.map(l=><DropdownMenuItem key={l.href} asChild><Link href={l.href} className="flex items-center gap-2"><RouteIcon href="/community" className="h-4 w-4"/>{language==='en'?l.en:l.yo}</Link></DropdownMenuItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
          {(isOfficerOrAdmin||isNewsAuthor) && <Link
            href={adminHref}
            className={cn(
              'relative rounded-md px-3 py-2 text-sm font-semibold transition-colors text-amber-700 dark:text-amber-400 hover:text-primary flex items-center gap-1.5',
              isActive('/admin') ? 'text-primary' : ''
            )}
          >
            <ShieldAlert className="h-4 w-4" />
            Admin
          </Link>}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {/* Keep one search dialog and keyboard shortcut: on desktop the trigger is
              positioned in the ticker above, leaving the navigation row free. */}
          <WebsiteSearch
            desktopLabel={language === 'en' ? 'Search' : 'Wá'}
            triggerClassName="lg:absolute lg:right-8 lg:top-2.5 lg:h-8 lg:w-auto lg:gap-1.5 lg:px-3 lg:text-secondary-foreground lg:hover:bg-secondary-foreground/10 lg:hover:text-secondary-foreground lg:focus-visible:ring-secondary-foreground lg:focus-visible:ring-offset-secondary"
          />
          <ApprovalNotificationBell/>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleLanguage}
            className="hidden border-gold/30 hover:border-gold/60 hover:bg-gold/5 sm:inline-flex"
          >
            <Languages className="mr-1.5 h-4 w-4" />
            {language === 'en' ? 'Yorùbá' : 'English'}
          </Button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="border-gold/30 flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" />
                  <span className="hidden sm:inline font-medium max-w-[120px] truncate">{user.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email || user.phone}</p>
                    <div className="pt-1">
                      <span className="inline-block rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                        {(user.roles?.length?user.roles:[user.role]).map(r=>r.replaceAll('_',' ')).join(', ')}
                      </span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuItem asChild><Link href="/vendor/dashboard" className="cursor-pointer">Vendor &amp; visitor workspace</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link href="/revenue" className="cursor-pointer">Adverts and earnings</Link></DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard" className="cursor-pointer flex items-center gap-2">
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                </DropdownMenuItem>
                {(isOfficerOrAdmin||isNewsAuthor) && (
                  <DropdownMenuItem asChild>
                    <Link href={adminHref} className="cursor-pointer flex items-center gap-2">
                      <ShieldAlert className="h-4 w-4 text-amber-600" />
                      Admin Panel & Governance
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => logout()}
                  className="cursor-pointer text-destructive focus:text-destructive flex items-center gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  Log Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm" className="text-foreground/80 hover:text-primary">
                <Link href="/login"><LogIn className="mr-1.5 h-4 w-4 shrink-0" aria-hidden="true" />Log In</Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="hidden bg-gradient-to-r from-primary to-gold font-semibold shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 2xl:inline-flex"
              >
                <Link href="/register"><UserPlus className="mr-1.5 h-4 w-4 shrink-0" aria-hidden="true" />Register</Link>
              </Button>
            </div>
          )}

          {/* Mobile toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="xl:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            aria-controls="site-mobile-menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div id="site-mobile-menu" className="ife-mobile-menu border-t border-gold/10 bg-background xl:hidden">
          <nav className="container mx-auto flex flex-col gap-1 px-4 py-4">
            {[...primaryNav.map(href=>navLinks.find(l=>l.href===href)!),...extraNavLinks].map((link) => link.href==='/palace'?(
              <div key={link.href} className="grid gap-1 border-y py-2"><p className="px-4 text-sm font-semibold text-primary">{t(link.key as never)}</p>{palaceNav.map(l=><Link key={l.href} href={l.href} onClick={()=>setMobileOpen(false)} className="flex items-center gap-3 rounded-lg py-2 pl-8 pr-4 text-sm hover:bg-muted"><RouteIcon href={l.href.split('?')[0]}/>{language==='en'?l.en:l.yo}</Link>)}</div>
            ):(
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors',
                  isActive(link.href)
                    ? 'bg-primary/10 text-primary'
                    : 'text-foreground/70 hover:bg-muted hover:text-primary',
                )}
              >
                <RouteIcon href={link.href} className="h-4 w-4 shrink-0" />
                {t(link.key as never)}
              </Link>
            ))}
            <div className="grid gap-1 border-t pt-2">{communityDirectories.map(l=><Link key={l.href} href={l.href} onClick={()=>setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-4 py-2 text-sm hover:bg-muted"><RouteIcon href="/community"/>{language==='en'?l.en:l.yo}</Link>)}</div>
            <div className="grid gap-1 border-t pt-2">{commerceNav.slice(1).map(l=><Link key={l.href} href={l.href} className="flex items-center gap-3 rounded-lg px-4 py-2 text-sm hover:bg-muted"><RouteIcon href={l.href.split('?')[0]}/>{language==='en'?l.en:l.yo}</Link>)}</div>
            {(isOfficerOrAdmin||isNewsAuthor) && <Link
              href={adminHref}
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold text-amber-700 hover:bg-muted"
            >
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              Admin Panel & Governance
            </Link>}
            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={toggleLanguage}
                className="w-full border-gold/30"
              >
                <Languages className="mr-1.5 h-4 w-4" />
                {language === 'en' ? t('lang.yo') : t('lang.en')}
              </Button>
              {user ? (
                <div className="flex gap-2">
                  <Button asChild size="sm" variant="outline" className="flex-1">
                    <Link href="/dashboard"><LayoutDashboard className="mr-1.5 h-4 w-4 shrink-0" aria-hidden="true" />Dashboard</Link>
                  </Button>
                  <Button size="sm" variant="destructive" className="flex-1" onClick={() => logout()}>
                    <LogOut className="mr-1.5 h-4 w-4 shrink-0" aria-hidden="true" />Log Out
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Button asChild variant="outline" size="sm" className="flex-1">
                    <Link href="/login"><LogIn className="mr-1.5 h-4 w-4 shrink-0" aria-hidden="true" />Log In</Link>
                  </Button>
                  <Button asChild size="sm" className="flex-1">
                    <Link href="/register"><UserPlus className="mr-1.5 h-4 w-4 shrink-0" aria-hidden="true" />Register</Link>
                  </Button>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
