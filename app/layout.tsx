// Poppins is primary; Noto Sans supplies missing Yoruba glyphs.
import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-ext-400.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-ext-500.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-ext-600.css';
import '@fontsource/poppins/latin-700.css';
import '@fontsource/poppins/latin-ext-700.css';
import '@fontsource/poppins/latin-400-italic.css';
import '@fontsource/poppins/latin-ext-400-italic.css';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-ext-400.css';
import '@fontsource/noto-sans/vietnamese-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-ext-500.css';
import '@fontsource/noto-sans/vietnamese-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '@fontsource/noto-sans/latin-ext-600.css';
import '@fontsource/noto-sans/vietnamese-600.css';
import '@fontsource/noto-sans/latin-700.css';
import '@fontsource/noto-sans/latin-ext-700.css';
import '@fontsource/noto-sans/vietnamese-700.css';
import '@fontsource/noto-sans/latin-400-italic.css';
import '@fontsource/noto-sans/latin-ext-400-italic.css';
import '@fontsource/noto-sans/vietnamese-400-italic.css';
import './globals.css';
import './motion.css';
import './royal-experience.css';
import {RoyalExperience} from '@/components/royal-experience';
import {PublicBreadcrumbs} from '@/components/public-breadcrumbs';
import { SiteMotion } from '@/components/site-motion';
import { ifeImages } from '@/lib/ife-theme';
import type { Metadata } from 'next';
import { LanguageProvider } from '@/components/language-provider';
import { AuthProvider } from '@/components/auth-provider';
import { CommunityProvider } from '@/components/community-provider';
import { MarketplaceProvider } from '@/components/marketplace-provider';
import { ContentGate } from '@/components/content-gate';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  ...((process.env.NEXT_PUBLIC_SITE_URL||process.env.APP_BASE_URL) ? { metadataBase: new URL((process.env.NEXT_PUBLIC_SITE_URL||process.env.APP_BASE_URL)!) } : {}),
  title: {
    default: 'Ile-Ife — Cradle of Yoruba Heritage',
    template: '%s | Ile-Ife',
  },
  description:
    'Explore Ile-Ife’s royal history, community news, cultural heritage, development projects and marketplace.',
  openGraph: {
    title: 'Ile-Ife — Cradle of Yoruba Heritage',
    description:
      'An independent community and heritage platform for Ile-Ife, Osun State.',
    type: 'website',
    images: [{ url: (process.env.NEXT_PUBLIC_SITE_URL||process.env.APP_BASE_URL) ? ifeImages.palace : 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Front_Gate_of_the_Ooni_of_Ife_Palace%2C_Ile_Ife.jpg/1280px-Front_Gate_of_the_Ooni_of_Ife_Palace%2C_Ile_Ife.jpg', alt: 'Ooni of Ife Palace entrance' }],
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-body">
        <AuthProvider>
          <LanguageProvider>
           <RoyalExperience>
            <ContentGate>
            <CommunityProvider>
              <MarketplaceProvider>
                <div className="relative flex min-h-screen flex-col">
                  <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[120] focus:rounded focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground">Skip to main content</a>
                  <SiteHeader />
                  <main id="main-content" tabIndex={-1} className="flex-1 min-w-0"><SiteMotion /><PublicBreadcrumbs/>{children}</main>
                  <SiteFooter />
                </div>
                <Toaster />
              </MarketplaceProvider>
            </CommunityProvider>
            </ContentGate>
          </RoyalExperience>
          </LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
