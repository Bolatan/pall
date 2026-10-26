import './globals.css';
import type { Metadata } from 'next';
import { LanguageProvider } from '@/components/language-provider';
import { AuthProvider } from '@/components/auth-provider';
import { CommunityProvider } from '@/components/community-provider';
import { MarketplaceProvider } from '@/components/marketplace-provider';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  metadataBase: new URL('https://ileife.ng'),
  title: {
    default: 'Ile-Ife Platform — The Source of Yoruba Civilization',
    template: '%s | Ile-Ife Platform',
  },
  description:
    'The official digital home of Ile-Ife, the ancestral cradle of the Yoruba people. Explore the palace of the Ooni, community news, cultural heritage, development projects, and the marketplace.',
  openGraph: {
    title: 'Ile-Ife Platform — The Source of Yoruba Civilization',
    description:
      'The official digital home of Ile-Ife — palace, community, heritage, development, and marketplace.',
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
                <div className="relative flex min-h-screen flex-col">
                  <SiteHeader />
                  <main className="flex-1">{children}</main>
                  <SiteFooter />
                </div>
                <Toaster />
              </MarketplaceProvider>
            </CommunityProvider>
          </LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
