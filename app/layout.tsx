import './globals.css';
import type { Metadata } from 'next';
import { LanguageProvider } from '@/components/language-provider';
import { AuthProvider } from '@/components/auth-provider';
import { CommunityProvider } from '@/components/community-provider';
import { MarketplaceProvider } from '@/components/marketplace-provider';
import { CampaignsProvider } from '@/components/campaigns-provider';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  metadataBase: new URL('https://ikorodu.ng'),
  title: {
    default: 'Igbe Laara Ikorodu — Ikorodu Oga Community Platform',
    template: '%s | Igbe Laara Ikorodu',
  },
  description:
    'The official digital home of Igbe Laara Ikorodu — home of the Ayangburen, community news, cultural heritage, development projects, and marketplace.',
  openGraph: {
    title: 'Igbe Laara Ikorodu — Ikorodu Oga Community Platform',
    description:
      'The official digital home of Igbe Laara Ikorodu — palace, community, heritage, development, and marketplace.',
    type: 'website',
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
            <CommunityProvider>
              <MarketplaceProvider>
                <CampaignsProvider>
                  <div className="relative flex min-h-screen flex-col">
                    <SiteHeader />
                    <main className="flex-1">{children}</main>
                    <SiteFooter />
                  </div>
                  <Toaster />
                </CampaignsProvider>
              </MarketplaceProvider>
            </CommunityProvider>
          </LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
