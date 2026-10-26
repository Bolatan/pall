import type { Metadata } from 'next';
import { ContactPageClient } from './contact-client';

export const metadata: Metadata = {
  title: 'Contact Palace Secretary & Location — Igbe Laara Ikorodu',
  description:
    'Contact Oba Ayangburen\'s Palace and administrative offices in Ikorodu. Chat on WhatsApp, call, email, view location map, or submit an audience request form routed directly to the Palace Secretary.',
  openGraph: {
    title: 'Contact the Palace of Oba Ayangburen — Igbe Laara Ikorodu',
    description:
      'Official contact page for Oba Ayangburen\'s Palace: WhatsApp link, phone, email, Google map embed, and royal audience form routed to the Palace Secretary.',
    url: 'https://ikorodu.ng/contact',
    siteName: 'Igbe Laara Ikorodu',
    images: [
      {
        url: 'https://images.pexels.com/photos/39121199/pexels-photo-39121199.jpeg?auto=compress&cs=tinysrgb&h=800&w=1600',
        width: 1600,
        height: 800,
        alt: 'Contact Palace of Oba Ayangburen of Ikorodu',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact Palace of Oba Ayangburen — Igbe Laara Ikorodu',
    description:
      'Contact details, WhatsApp link, phone, email, interactive map, and audience request form routed to the Palace Secretary.',
    images: [
      'https://images.pexels.com/photos/39121199/pexels-photo-39121199.jpeg?auto=compress&cs=tinysrgb&h=800&w=1600',
    ],
  },
};

export default function ContactPage() {
  return <ContactPageClient />;
}
