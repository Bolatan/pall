import type { Metadata } from 'next';
import { ifeImages } from '@/lib/ife-theme';
import { PalacePageClient } from './palace-client';
import {palaceTab} from '@/lib/palace-tabs';

export const metadata: Metadata = {
  title: "The Palace of the Ooni of Ife",
  description: "Explore the Ooni of Ife, selected royal history, traditional quarters, cultural gallery and audience request services.",
  openGraph: {
    title: "The Palace of the Ooni of Ife",
    description: "Explore the Ooni of Ife, selected royal history, traditional quarters, cultural gallery and audience request services.",
    siteName: 'Ile-Ife Community',
    images: [{ url: ifeImages.palace, alt: 'Ooni of Ife Palace entrance' }],
    locale: 'en_NG',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', images: [ifeImages.palace] },
};

export default function PalacePage({searchParams}:{searchParams:{tab?:string|string[]}}) {
  return <PalacePageClient initialTab={palaceTab(searchParams.tab)} />;
}
