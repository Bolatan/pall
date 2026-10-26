import type { Metadata } from 'next';
import { ContactPageClient } from './contact-client';

export const metadata: Metadata = {
  title: 'Contact Palace Secretary & Location — Ile-Ife',
  description:
    'Contact the Ooni\'s Palace and administrative offices in Ile-Ife. Chat on WhatsApp, call, email, view location map, or submit an audience request form routed directly to the Palace Secretary.',
  openGraph: {
    title: 'Contact the Palace of the Ooni — Ile-Ife Platform',
    description:
      'Official contact page for the Ooni\'s Palace: WhatsApp link, phone, email, Google map embed, and royal audience form routed to the Palace Secretary.',
    url: 'https://ileife.ng/contact',
    siteName: 'Ile-Ife Platform',
    images: [
      {
        url: 'https://images.pexels.com/photos/39121199/pexels-photo-39121199.jpeg?auto=compress&cs=tinysrgb&h=800&w=1600',
        width: 1600,
        height: 800,
        alt: 'Contact Palace of the Ooni of Ife',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact Palace of the Ooni — Ile-Ife Platform',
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
