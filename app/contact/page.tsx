import type { Metadata } from 'next';
import { ifeImages } from '@/lib/ife-theme';
import { ContactPageClient } from './contact-client';

export const metadata: Metadata = {
  title: "Palace Location & Contact",
  description: "Find the Ooni\u2019s Palace in Enuwa Square, Ile-Ife, Osun State, and submit a private audience request.",
  openGraph: {
    title: "Palace Location & Contact",
    description: "Find the Ooni\u2019s Palace in Enuwa Square, Ile-Ife, Osun State, and submit a private audience request.",
    siteName: 'Ile-Ife Community',
    images: [{ url: ifeImages.palace, alt: 'Ooni of Ife Palace entrance' }],
    locale: 'en_NG',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', images: [ifeImages.palace] },
};

export default function ContactPage() {
  return <ContactPageClient />;
}
