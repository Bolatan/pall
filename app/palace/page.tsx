import type { Metadata } from 'next';
import { PalacePageClient } from './palace-client';

export const metadata: Metadata = {
  title: 'The Palace of the Ooni of Ife — Royal Lineage, History & Announcements',
  description:
    'Discover the Palace of the Ooni of Ife, spiritual seat of the Yoruba people. Explore the 51st Ooni profile, royal lineage, founding story, quarters, official announcements, photo/video gallery, and audience request form.',
  openGraph: {
    title: 'The Palace of the Ooni of Ife — Royal Lineage & Cultural Heritage',
    description:
      'Official portal of the Ooni of Ife: royal lineage, past Oonis, founding story, quarters, announcements, event gallery, and royal audience request form.',
    url: 'https://ileife.ng/palace',
    siteName: 'Ile-Ife Platform',
    images: [
      {
        url: 'https://images.pexels.com/photos/38192538/pexels-photo-38192538.jpeg?auto=compress&cs=tinysrgb&h=800&w=1600',
        width: 1600,
        height: 800,
        alt: 'The Palace of the Ooni of Ife',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Palace of the Ooni of Ife',
    description:
      'Explore the Ooni profile, royal lineage, history, quarters, palace announcements, event gallery, and audience requests.',
    images: [
      'https://images.pexels.com/photos/38192538/pexels-photo-38192538.jpeg?auto=compress&cs=tinysrgb&h=800&w=1600',
    ],
  },
};

export default function PalacePage() {
  return <PalacePageClient />;
}
