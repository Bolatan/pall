import { ifeImages, ifeMapEmbed, ifeMapQuery } from './ife-theme';

export const siteConfig = {
  name: 'Ile-Ife',
  url: process.env.NEXT_PUBLIC_SITE_URL || '',
  email: process.env.NEXT_PUBLIC_PALACE_EMAIL || '',
  secretaryEmail: process.env.NEXT_PUBLIC_PALACE_SECRETARY_EMAIL || '',
  phone: process.env.NEXT_PUBLIC_PALACE_PHONE || '',
  whatsapp: process.env.NEXT_PUBLIC_PALACE_WHATSAPP || '',
  address: ifeMapQuery,
  googleMapsEmbed: ifeMapEmbed,
};

export type Bilingual = { en: string; yo: string };
// Public CMS hydration supplies these arrays; no sample records are exposed.
export type ShowcaseRow=Record<string,any>&{id:string;cmsSlug?:string};
export const agboles:ShowcaseRow[]=[];
export const prominentPeople:ShowcaseRow[]=[];
export const ooniNews:ShowcaseRow[]=[];
export const ooniGallery:ShowcaseRow[]=[];
export const isoroPriests:ShowcaseRow[]=[];
export const emese:ShowcaseRow[]=[];
export const palaceDepartments:ShowcaseRow[]=[];

export type ContentStatus = 'draft' | 'review' | 'published' | 'archived';

export type NavLink = { href: string; key: string };

export const navLinks: NavLink[] = [
  { href: '/', key: 'nav.home' },
  { href: '/palace', key: 'nav.palace' },
  { href: '/community', key: 'nav.community' },
  { href: '/chiefs', key: 'nav.chiefs' },
  { href: '/heritage', key: 'nav.heritage' },
  { href: '/development', key: 'nav.development' },
  { href: '/marketplace', key: 'nav.marketplace' },
  { href: '/discover', key: 'nav.discover' },
  { href: '/explore', key: 'nav.explore' },
  { href: '/hub/ticketing', key: 'nav.events' },
  { href: '/hub', key: 'nav.hub' },
  { href: '/contact', key: 'nav.contact' },
];

export const quickLinks = [
  { href: '/palace', icon: 'Crown', titleKey: 'home.quicklinks.palace', descKey: 'home.quicklinks.palace.desc' },
  { href: '/community', icon: 'Newspaper', titleKey: 'home.quicklinks.community', descKey: 'home.quicklinks.community.desc' },
  { href: '/heritage', icon: 'BookOpen', titleKey: 'home.quicklinks.heritage', descKey: 'home.quicklinks.heritage.desc' },
  { href: '/development', icon: 'HandHeart', titleKey: 'home.quicklinks.development', descKey: 'home.quicklinks.development.desc' },
  { href: '/marketplace', icon: 'ShoppingBag', titleKey: 'home.quicklinks.marketplace', descKey: 'home.quicklinks.marketplace.desc' },
] as const;

export type PalaceStatement = {
  id: string;
  category: 'decree' | 'statement' | 'announcement' | 'press_release';
  title: Bilingual;
  excerpt: Bilingual;
  body: Bilingual;
  issuedBy: Bilingual;
  date: string;
  urgent?: boolean;
  refNumber: string;
  reportedSummary?: boolean;
  sourceUrl?: string;
  sourceLabel?: string;
  additionalSourceUrl?: string;
  additionalSourceLabel?: string;
};

export const palaceStatements: PalaceStatement[] = [];

export type NewsItem = {
  id: string;
  category: 'announcement' | 'event' | 'festival' | 'community' | 'development';
  title: Bilingual;
  excerpt: Bilingual;
  body: Bilingual;
  author: string;
  date: string;
  image: string;
  urgent?: boolean;
};

export const newsItems: NewsItem[] = [
  {
    "id": "ife-news-1",
    "category": "community",
    "title": {
      "en": "Welcome to the Ile-Ife community portal",
      "yo": "Ẹ káàbọ̀ sí ojú-òpó àgbègbè Ilé-Ifẹ̀"
    },
    "excerpt": {
      "en": "A place to explore local heritage, community participation and development.",
      "yo": "Ibi láti ṣàwárí àṣà, ìṣọ̀kan àti ìdàgbàsókè àgbègbè."
    },
    "body": {
      "en": "Discover the history of Ile-Ife, learn about its royal traditions and explore resources for residents and the diaspora. This is a community demonstration platform, not an official palace publication.",
      "yo": "Ṣàwárí ìtàn Ilé-Ifẹ̀, kọ́ nípa àṣà ọba àti ohun èlò fún àwọn ará ilú nílé àti lókè òkun. Ojú-òpó àpẹẹrẹ àgbègbè ni èyí."
    },
    "author": "Community portal",
    "date": "2026-12-26",
    "image": "/ife/palace.webp",
    "urgent": false
  },
  {
    "id": "ife-news-2",
    "category": "festival",
    "title": {
      "en": "Discover the Olojo Festival",
      "yo": "Ṣàwárí Àjọyọ̀ Ọlọ́jọ́"
    },
    "excerpt": {
      "en": "An important annual celebration of Ife heritage and Yoruba tradition.",
      "yo": "Àjọyọ̀ ọdún pàtàkì fún àṣà Ilé-Ifẹ̀ àti Yorùbá."
    },
    "body": {
      "en": "Olojo is a major festival in Ile-Ife, associated with Ogun and royal traditions of the Ooni. Confirm festival dates and visitor arrangements with the official organisers.",
      "yo": "Ọlọ́jọ́ jẹ́ àjọyọ̀ pàtàkì ní Ilé-Ifẹ̀, tí ó ní ìbáṣepọ̀ pẹ̀lú Ògún àti àṣà Ọọ̀ni. Ṣàyẹ̀wò ọjọ́ àti ètò àjọyọ̀ lọ́dọ̀ àwọn olùṣètò."
    },
    "author": "Heritage guide",
    "date": "2026-12-26",
    "image": "/ife/olojo.webp",
    "urgent": false
  },
  {
    "id": "ife-news-3",
    "category": "community",
    "title": {
      "en": "The artistic legacy of ancient Ife",
      "yo": "Ogún ọnà Ilé-Ifẹ̀ àtijọ́"
    },
    "excerpt": {
      "en": "Ife is renowned for its bronze and terracotta sculpture traditions.",
      "yo": "Ilé-Ifẹ̀ gbajúmọ̀ fún àwọn àwòrán idẹ àti amọ̀ rẹ̀."
    },
    "body": {
      "en": "The naturalistic sculpture of ancient Ife is celebrated around the world. Explore the heritage archive and National Museum in Ile-Ife to learn about this history.",
      "yo": "Àwọn àwòrán ọnà ilẹ̀ Ifẹ̀ àtijọ́ gbajúmọ̀ káàkiri àgbáyé. Ṣàwárí àkójọ àṣà àti ilé ọnọ ní Ilé-Ifẹ̀ láti kọ́ sí i."
    },
    "author": "Heritage guide",
    "date": "2026-12-26",
    "image": "/ife/bronze.webp",
    "urgent": false
  }
];

export type EventItem = {
  id: string;
  title: Bilingual;
  date: string;
  time: Bilingual;
  location: Bilingual;
  category: Bilingual;
  image: string;
  attending: number;
  capacity?: number;
  free: boolean;
};

export const eventItems: EventItem[] = [
  {
    "id": "ife-demo-event-1",
    "title": {
      "en": "Demo: Heritage storytelling workshop",
      "yo": "Àpẹẹrẹ: Ìdánilẹ́kọ̀ọ́ ìtàn àṣà"
    },
    "date": "2027-01-16",
    "time": {
      "en": "10:00 AM",
      "yo": "10:00 AM"
    },
    "location": {
      "en": "Ile-Ife (illustrative venue)",
      "yo": "Ilé-Ifẹ̀ (ibi àpẹẹrẹ)"
    },
    "category": {
      "en": "Community",
      "yo": "Àgbègbè"
    },
    "image": "/ife/bronze.webp",
    "attending": 0,
    "capacity": 40,
    "free": true
  },
  {
    "id": "ife-demo-event-2",
    "title": {
      "en": "Demo: Diaspora community meeting",
      "yo": "Àpẹẹrẹ: Ìpàdé àwọn ará ilú lókè òkun"
    },
    "date": "2027-01-30",
    "time": {
      "en": "2:00 PM",
      "yo": "2:00 PM"
    },
    "location": {
      "en": "Online (demo)",
      "yo": "Orí ayélujára (àpẹẹrẹ)"
    },
    "category": {
      "en": "Meeting",
      "yo": "Ìpàdé"
    },
    "image": "/ife/palace.webp",
    "attending": 0,
    "capacity": 50,
    "free": true
  }
];

export type Chief = {
  id: string;
  name: Bilingual;
  title: Bilingual;
  quarter: Bilingual;
  order: number;
  image: string;
  bio: Bilingual;
  responsibilities: Bilingual;
};

export const chiefs: Chief[] = [];

export type ScholarshipApplication = {
  id: string;
  scholarshipId: string;
  scholarshipTitle: string;
  applicantName: string;
  applicantEmail: string;
  institution: string;
  gpa: string;
  quarter: string;
  appliedDate: string;
  status: 'pending' | 'under_review' | 'awarded' | 'rejected';
  amountAwarded?: number;
  reviewNotes?: string;
};

export const sampleScholarshipApplications: ScholarshipApplication[] = [];

export type HeritageCategory = 'oriki' | 'proverb' | 'story' | 'festival';
export type HeritageMediaType = 'text' | 'image' | 'audio' | 'video';
export type HeritageConsentStatus = 'contributor_approved' | 'family_approved' | 'palace_approved' | 'public_reference';
export type HeritageAccessLevel = 'public' | 'members' | 'restricted';
export type HeritageStatus = 'published' | 'pending_review' | 'rejected';

export type HeritageItem = {
  id: string;
  type: Bilingual;
  categoryKey: HeritageCategory;
  mediaType: HeritageMediaType;
  title: Bilingual;
  description: Bilingual;
  textContent?: Bilingual;
  audioUrl?: string;
  videoUrl?: string;
  contributor: string;
  contributorId?: string;
  language: Bilingual;
  clan: Bilingual;
  date: string;
  image: string;
  access: HeritageAccessLevel;
  consentStatus: HeritageConsentStatus;
  sourceUrl?: string;
  sourceLabel?: string;
  additionalSourceUrl?: string;
  additionalSourceLabel?: string;
  imageCaption?: string;
  imageCredit?: string;
  imageSourceUrl?: string;
  imageLicenseUrl?: string;
  consentGiver?: string;
  consentForm?: string;
  rejectionReason?: string;
  tags: string[];
  status: HeritageStatus;
};

export const heritageItems: HeritageItem[] = [
  {
    "id": "h1",
    "type": {
      "en": "Story",
      "yo": "Ìtàn"
    },
    "categoryKey": "story",
    "mediaType": "text",
    "title": {
      "en": "Oduduwa and the traditions of Ile-Ife",
      "yo": "Odùduwà àti àṣà Ilé-Ifẹ̀"
    },
    "description": {
      "en": "According to Yoruba oral traditions, Ile-Ife is closely associated with the story of creation and the ancestral figure Oduduwa. Accounts vary among communities.",
      "yo": "Gẹ́gẹ́ bí ìtàn ẹnu Yorùbá, Ilé-Ifẹ̀ ní ìbáṣepọ̀ pẹ̀lú ìtàn ìṣẹ̀dá àti Odùduwà. Ìtàn lè yàtọ̀ ní àgbègbè kọ̀ọ̀kan."
    },
    "textContent": {
      "en": "According to Yoruba oral traditions, Ile-Ife is closely associated with the story of creation and the ancestral figure Oduduwa. Accounts vary among communities.",
      "yo": "Gẹ́gẹ́ bí ìtàn ẹnu Yorùbá, Ilé-Ifẹ̀ ní ìbáṣepọ̀ pẹ̀lú ìtàn ìṣẹ̀dá àti Odùduwà. Ìtàn lè yàtọ̀ ní àgbègbè kọ̀ọ̀kan."
    },
    "contributor": "Community editorial guide",
    "language": {
      "en": "Bilingual",
      "yo": "Èdè méjì"
    },
    "clan": {
      "en": "Ile-Ife heritage",
      "yo": "Àṣà Ilé-Ifẹ̀"
    },
    "date": "2026-12-26",
    "image": "/ife/palace.webp",
    "access": "public",
    "consentStatus": "contributor_approved",
    "tags": [
      "Oduduwa",
      "Oral history"
    ],
    "status": "published"
  },
  {
    "id": "h2",
    "type": {
      "en": "Festival",
      "yo": "Àjọyọ̀"
    },
    "categoryKey": "festival",
    "mediaType": "text",
    "title": {
      "en": "Olojo Festival",
      "yo": "Àjọyọ̀ Ọlọ́jọ́"
    },
    "description": {
      "en": "Olojo honours Ogun and celebrates royal traditions of Ile-Ife. The Aare crown is associated with the Ooni’s ceremonial appearance.",
      "yo": "Ọlọ́jọ́ ń bọlá fún Ògún, ó sì ń ṣayẹyẹ àṣà ọba ní Ilé-Ifẹ̀. Adé Ààrẹ ní ìbáṣepọ̀ pẹ̀lú ayẹyẹ Ọọ̀ni."
    },
    "textContent": {
      "en": "Olojo honours Ogun and celebrates royal traditions of Ile-Ife. The Aare crown is associated with the Ooni’s ceremonial appearance.",
      "yo": "Ọlọ́jọ́ ń bọlá fún Ògún, ó sì ń ṣayẹyẹ àṣà ọba ní Ilé-Ifẹ̀. Adé Ààrẹ ní ìbáṣepọ̀ pẹ̀lú ayẹyẹ Ọọ̀ni."
    },
    "contributor": "Community editorial guide",
    "language": {
      "en": "Bilingual",
      "yo": "Èdè méjì"
    },
    "clan": {
      "en": "Ile-Ife heritage",
      "yo": "Àṣà Ilé-Ifẹ̀"
    },
    "date": "2026-12-26",
    "image": "/ife/palace.webp",
    "access": "public",
    "consentStatus": "contributor_approved",
    "tags": [
      "Olojo",
      "Festival"
    ],
    "status": "published"
  },
  {
    "id": "h3",
    "type": {
      "en": "Story",
      "yo": "Ìtàn"
    },
    "categoryKey": "story",
    "mediaType": "text",
    "title": {
      "en": "Bronze and terracotta art of Ife",
      "yo": "Ọnà idẹ àti amọ̀ Ilé-Ifẹ̀"
    },
    "description": {
      "en": "The ancient sculpture traditions of Ife are admired for their naturalistic portraits and fine craftsmanship. This photograph shows an Ife bronze head exhibited in Ilorin.",
      "yo": "Àwọn iṣẹ́ ọnà Ifẹ̀ àtijọ́ gbajúmọ̀ fún bí wọ́n ṣe dà bí ènìyàn gidi àti iṣẹ́ ọwọ́ tó dára. Fọ́tò yìí fi orí idẹ Ifẹ̀ hàn."
    },
    "textContent": {
      "en": "The ancient sculpture traditions of Ife are admired for their naturalistic portraits and fine craftsmanship. This photograph shows an Ife bronze head exhibited in Ilorin.",
      "yo": "Àwọn iṣẹ́ ọnà Ifẹ̀ àtijọ́ gbajúmọ̀ fún bí wọ́n ṣe dà bí ènìyàn gidi àti iṣẹ́ ọwọ́ tó dára. Fọ́tò yìí fi orí idẹ Ifẹ̀ hàn."
    },
    "contributor": "Community editorial guide",
    "language": {
      "en": "Bilingual",
      "yo": "Èdè méjì"
    },
    "clan": {
      "en": "Ile-Ife heritage",
      "yo": "Àṣà Ilé-Ifẹ̀"
    },
    "date": "2026-12-26",
    "image": "/ife/bronze.webp",
    "access": "public",
    "consentStatus": "contributor_approved",
    "tags": [
      "Bronze",
      "Terracotta",
      "Art"
    ],
    "status": "published"
  },
  {
    "id": "h4",
    "type": {
      "en": "Proverb",
      "yo": "Òwe"
    },
    "categoryKey": "proverb",
    "mediaType": "text",
    "title": {
      "en": "Unity and mutual support",
      "yo": "Ìṣọ̀kan àti ìrànlọ́wọ́"
    },
    "description": {
      "en": "Agbájọ ọwọ́ la fi ń sọ̀yà: collective effort is a source of strength.",
      "yo": "Agbájọ ọwọ́ la fi ń sọ̀yà: ìṣọ̀kan ni agbára."
    },
    "textContent": {
      "en": "Agbájọ ọwọ́ la fi ń sọ̀yà: collective effort is a source of strength.",
      "yo": "Agbájọ ọwọ́ la fi ń sọ̀yà: ìṣọ̀kan ni agbára."
    },
    "contributor": "Community editorial guide",
    "language": {
      "en": "Bilingual",
      "yo": "Èdè méjì"
    },
    "clan": {
      "en": "Ile-Ife heritage",
      "yo": "Àṣà Ilé-Ifẹ̀"
    },
    "date": "2026-12-26",
    "image": "/ife/bronze.webp",
    "access": "public",
    "consentStatus": "contributor_approved",
    "tags": [
      "Proverb",
      "Yoruba"
    ],
    "status": "published"
  }
];

export type LineageEntry = {
  order: number;
  name: string;
  reign: string;
  dynasty?: string;
  note?: string;
  isCurrent?: boolean;
};

export const royalLineage: LineageEntry[] = [
  {
    "order": 1,
    "name": "Oduduwa",
    "reign": "Traditional founding era",
    "note": "Central ancestral figure in Yoruba oral traditions associated with Ile-Ife."
  },
  {
    "order": 2,
    "name": "Oba Adesoji Aderemi",
    "reign": "1930–1980",
    "note": "Remembered for his support of education and civic development."
  },
  {
    "order": 3,
    "name": "Oba Okunade Sijuwade (Olubuse II)",
    "reign": "1980–2015",
    "note": "Predecessor of the current Ooni."
  },
  {
    "order": 4,
    "name": "Oba Adeyeye Enitan Ogunwusi (Ojaja II)",
    "reign": "2015–present",
    "dynasty": "Giesi Ruling House",
    "note": "Current Ooni of Ife, installed in December 2015.",
    "isCurrent": true
  }
];

export type Quarter = {
  id: string;
  name: Bilingual;
  chief: Bilingual;
  landmark: Bilingual;
  description: Bilingual;
};

export const quarters: Quarter[] = [
  {
    "id": "iremo",
    "name": {
      "en": "Iremo Quarter",
      "yo": "Àdúgbò Iremo"
    },
    "chief": {
      "en": "Directory pending confirmation",
      "yo": "Àtòjọ ìjòyè ń dúró de ìmúdájú"
    },
    "landmark": {
      "en": "Local heritage sites",
      "yo": "Àwọn ibi àṣà àdúgbò"
    },
    "description": {
      "en": "Iremo is one of the historic traditional quarters of Ile-Ife.",
      "yo": "Ọ̀kan nínú àwọn àdúgbò ìbílẹ̀ ti Ilé-Ifẹ̀ ni Iremo."
    }
  },
  {
    "id": "okerewe",
    "name": {
      "en": "Okerewe Quarter",
      "yo": "Àdúgbò Okerewe"
    },
    "chief": {
      "en": "Directory pending confirmation",
      "yo": "Àtòjọ ìjòyè ń dúró de ìmúdájú"
    },
    "landmark": {
      "en": "Local heritage sites",
      "yo": "Àwọn ibi àṣà àdúgbò"
    },
    "description": {
      "en": "Okerewe is one of the historic traditional quarters of Ile-Ife.",
      "yo": "Ọ̀kan nínú àwọn àdúgbò ìbílẹ̀ ti Ilé-Ifẹ̀ ni Okerewe."
    }
  },
  {
    "id": "moore",
    "name": {
      "en": "Moore Quarter",
      "yo": "Àdúgbò Moore"
    },
    "chief": {
      "en": "Directory pending confirmation",
      "yo": "Àtòjọ ìjòyè ń dúró de ìmúdájú"
    },
    "landmark": {
      "en": "Local heritage sites",
      "yo": "Àwọn ibi àṣà àdúgbò"
    },
    "description": {
      "en": "Moore is one of the historic traditional quarters of Ile-Ife.",
      "yo": "Ọ̀kan nínú àwọn àdúgbò ìbílẹ̀ ti Ilé-Ifẹ̀ ni Moore."
    }
  },
  {
    "id": "ilode",
    "name": {
      "en": "Ilode Quarter",
      "yo": "Àdúgbò Ilode"
    },
    "chief": {
      "en": "Directory pending confirmation",
      "yo": "Àtòjọ ìjòyè ń dúró de ìmúdájú"
    },
    "landmark": {
      "en": "Local heritage sites",
      "yo": "Àwọn ibi àṣà àdúgbò"
    },
    "description": {
      "en": "Ilode is one of the historic traditional quarters of Ile-Ife.",
      "yo": "Ọ̀kan nínú àwọn àdúgbò ìbílẹ̀ ti Ilé-Ifẹ̀ ni Ilode."
    }
  },
  {
    "id": "ilare",
    "name": {
      "en": "Ilare Quarter",
      "yo": "Àdúgbò Ilare"
    },
    "chief": {
      "en": "Directory pending confirmation",
      "yo": "Àtòjọ ìjòyè ń dúró de ìmúdájú"
    },
    "landmark": {
      "en": "Local heritage sites",
      "yo": "Àwọn ibi àṣà àdúgbò"
    },
    "description": {
      "en": "Ilare is one of the historic traditional quarters of Ile-Ife.",
      "yo": "Ọ̀kan nínú àwọn àdúgbò ìbílẹ̀ ti Ilé-Ifẹ̀ ni Ilare."
    }
  },
  {
    id: 'iraye',
    name: {en:'Iraye Quarter',yo:'Àdúgbò Iraye'},
    chief: {en:'Directory pending confirmation',yo:'Àtòjọ ìjòyè ń dúró de ìmúdájú'},
    landmark: {en:'Local heritage sites',yo:'Àwọn ibi àṣà àdúgbò'},
    description: {en:'Iraye is one of the historic traditional quarters of Ile-Ife.',yo:'Ọ̀kan nínú àwọn àdúgbò ìbílẹ̀ ti Ilé-Ifẹ̀ ni Iraye.'}
  }
];

export type GalleryItem = {
  id: string;
  cmsSlug?: string;
  type: 'photo' | 'video';
  title: Bilingual;
  event: 'olojo' | 'edi' | 'coronation' | 'audience' | 'youth' | 'heritage';
  eventName: Bilingual;
  src: string;
  videoUrl?: string;
  alt: string;
  date: string;
  description?: Bilingual;
};

export const galleryItems: GalleryItem[] = [
  {
    "id": "g1",
    "type": "photo",
    "title": {
      "en": "Entrance to the Ooni’s Palace",
      "yo": "Ẹnu-ọ̀nà ààfin Ọọ̀ni"
    },
    "event": "heritage",
    "eventName": {
      "en": "Royal heritage",
      "yo": "Àṣà ọba"
    },
    "src": "/ife/palace.webp",
    "alt": "The entrance gate to the Ooni of Ife Palace",
    "date": "2025-06-21",
    "description": {
      "en": "Ile Oduduwa, Enuwa Square, Ile-Ife.",
      "yo": "Ilé Odùduwà, Enuwa, Ilé-Ifẹ̀."
    }
  },
  {
    "id": "g2",
    "type": "photo",
    "title": {
      "en": "Ooni Adeyeye Enitan Ogunwusi",
      "yo": "Ọọ̀ni Adéyẹyè Enitan Ògúnwùsì"
    },
    "event": "heritage",
    "eventName": {
      "en": "Royal heritage",
      "yo": "Àṣà ọba"
    },
    "src": "/ife/ooni.webp",
    "alt": "Ooni Adeyeye Enitan Ogunwusi Ojaja II",
    "date": "2018-03-28",
    "description": {
      "en": "Portrait of the Ooni of Ife.",
      "yo": "Àwòrán Ọọ̀ni Ilé-Ifẹ̀."
    }
  },
  {
    "id": "g3",
    "type": "photo",
    "title": {
      "en": "Ife bronze head",
      "yo": "Orí idẹ Ifẹ̀"
    },
    "event": "heritage",
    "eventName": {
      "en": "Cultural heritage",
      "yo": "Àṣà"
    },
    "src": "/ife/bronze.webp",
    "alt": "An Ife bronze head exhibited at the National Museum in Ilorin",
    "date": "2026-09-07",
    "description": {
      "en": "An example of the sculpture tradition associated with ancient Ife.",
      "yo": "Àpẹẹrẹ iṣẹ́ ọnà Ifẹ̀ àtijọ́."
    }
  }
];

export type UserRoleData = {
  id: string;
  role: Bilingual;
  description: Bilingual;
  iconName: string;
  badgeColor: string;
  scope: Bilingual;
  permissions: Bilingual[];
  targetAudience: Bilingual;
};

export const userRoles: UserRoleData[] = [
  {
    id: 'visitor',
    role: { en: 'Visitor', yo: 'Àlejò' },
    description: {
      en: 'Anyone browsing without an account',
      yo: 'Ẹnikẹ́ni tí ó ń wo ilé ìkẹ́kọ̀ láìní àkọọ́lẹ̀',
    },
    iconName: 'Globe',
    badgeColor: 'bg-slate-500/10 text-slate-700 border-slate-300 dark:text-slate-300',
    scope: { en: 'Public Platform & Read-Only Content', yo: 'Ilé Ìkẹ́kọ̀ Gbogbo Ènìyàn & Àwòrán Nìkan' },
    permissions: [
      { en: 'Browse public palace history, lineage, and quarter information', yo: 'Wo ìtàn ọba, ìran, àti àdúgbò' },
      { en: 'View public news, announcements, and upcoming community events', yo: 'Wo ìròyìn gbogbo ènìyàn àti àlejò àgbègbè' },
      { en: 'Access public cultural heritage items (oriki, proverbs, stories)', yo: 'Wo àwọn àṣà gbogbo ènìyàn (oríkì, òwe, ìtàn)' },
      { en: 'Submit audience requests directly to the Palace Secretary', yo: 'Fi ìbéèrè ìpàdé ránṣẹ́ sí akọ̀wé ọba' },
    ],
    targetAudience: { en: 'General public, tourists, researchers, and prospective members', yo: 'Gbogbo ènìyàn, onírin-àjò, àti àwọn oníṣẹ́-ìwádìí' },
  },
  {
    id: 'member',
    role: { en: 'Member', yo: 'Ọmọ Ẹgbẹ́' },
    description: {
      en: 'Registered indigene or resident, at home or in the diaspora',
      yo: 'Ọmọ ìbílẹ̀ àti alábègbè tí ó forúkọ sílẹ̀, nílé tàbí lókè èré',
    },
    iconName: 'UserCheck',
    badgeColor: 'bg-emerald-500/10 text-emerald-700 border-emerald-300 dark:text-emerald-400',
    scope: { en: 'Verified Indigenes & Diaspora Portal', yo: 'Àwọn Ọmọ Ìbílẹ̀ tí a fọwọ́sí & Àjọ Lókè Èré' },
    permissions: [
      { en: 'Access members-only heritage archives, oral history audio, and video vaults', yo: 'Wo àwọn àkọọ́lẹ̀ àṣà, oríkì fídíò àti ahọ́n fún ọmọ ẹgbẹ́ nìkan' },
      { en: 'Pay annual dues, development levies, and receive instant verified digital receipts', yo: 'San owó ọdún, owó àgbègbè, àti gba risiti díjí' },
      { en: 'Apply for Ife royal undergraduate and research scholarships', yo: 'Ṣe ìbéèrè fún àpò ẹ̀kọ́ ọba Ife' },
      { en: 'RSVP for palace ceremonies and community town halls', yo: 'Forúkọ sílẹ̀ fún àjọyọ̀ ọba àti ìpàdé town hall' },
    ],
    targetAudience: { en: 'Verified indigenes of Ile-Ife living locally or abroad', yo: 'Àwọn ọmọ ìbílẹ̀ Ile-Ife nílé àti lókè èré' },
  },
  {
    id: 'chief',
    role: { en: 'Chief', yo: 'Ìjòyè' },
    description: {
      en: 'Titled chief with a profile and limited publishing rights',
      yo: 'Ìjòyè tí ó ní orúkọ pẹ̀lú ẹ̀tọ̀ ìgbéjáde àkóónú',
    },
    iconName: 'Crown',
    badgeColor: 'bg-amber-500/10 text-amber-700 border-amber-300 dark:text-amber-400',
    scope: { en: 'Traditional Council & Quarter Governance', yo: 'Ìgbìmọ̀ Ìjòyè & Ìṣàkóso Àdúgbò' },
    permissions: [
      { en: 'Manage quarter profile, historical notes, and council announcements', yo: 'Ṣàkóso ìtàn àdúgbò àti ìkéde ìgbìmọ̀' },
      { en: 'Draft quarter updates, cultural advisories, and ceremony schedules', yo: 'Kọ ìròyìn àdúgbò àti àtòjọ ayẹyẹ' },
      { en: 'Provide elder consent and endorsement for oral history entries', yo: 'Fọwọ́sí ìtàn àṣà àti oríkì àgbà' },
      { en: 'Endorse scholarship candidates from their respective quarters', yo: 'Fọwọ́sí àwọn oníṣẹ́-ìbéèrè àpò ẹ̀kọ́ ní àdúgbò rẹ̀' },
    ],
    targetAudience: { en: 'High Chiefs, Quarter Chiefs, and Traditional Council members', yo: 'Àwọn Ìjòyè Àgbà àti Olórí Àdúgbò' },
  },
  {
    id: 'news_author',
    role: {en:'News Author',yo:'Akọ̀ròyìn'},
    description:{en:'Creates news, official announcement and gallery drafts for Palace review.',yo:'Kọ ìròyìn, ìkéde àti àwòrán fún àyẹ̀wò ààfin.'},
    iconName:'FileText',
    badgeColor:'bg-blue-500/10 text-blue-700 border-blue-300 dark:text-blue-400',
    scope:{en:'Ooni in the News, Palace Announcements and Ooni’s Gallery',yo:'Ìròyìn Ọọ̀ni, ìkéde ààfin àti àwòrán Ọọ̀ni'},
    permissions:[
      {en:'Create, edit and delete own unpublished records in the three assigned sections',yo:'Ṣẹ̀dá, ṣàtúnṣe àti pa àkọsílẹ̀ tirẹ̀ tí a kò tíì tẹ̀ jáde rẹ́'},
      {en:'Upload authorised photos and videos; submit records for administrator approval',yo:'Po àwòrán àti fídíò tí a fọwọ́ sí; fi àkọsílẹ̀ ránṣẹ́ fún àyẹ̀wò'},
      {en:'Cannot publish, schedule, broadcast or change published content without an editorial administrator role',yo:'Kò lè tẹ̀ jáde tàbí yí àkọsílẹ̀ tí a tẹ̀ jáde padà láìsí àṣẹ alákóso'}
    ],
    targetAudience:{en:'Palace news and media contributors',yo:'Àwọn akọ̀ròyìn ààfin'}
  },
  {
    id: 'content_editor',
    role: { en: 'Content Editor', yo: 'Olóòtú Àkóónú' },
    description: {
      en: 'Palace media aide who drafts and publishes content',
      yo: 'Aṣojú mọ́díà ọba tí ó ń kọ àti gbé àkóónú jáde',
    },
    iconName: 'FileText',
    badgeColor: 'bg-blue-500/10 text-blue-700 border-blue-300 dark:text-blue-400',
    scope: { en: 'Media Directorate & Editorial Workspace', yo: 'Lẹ́ka Mọ́díà & Ìṣàkóso Àkóónú' },
    permissions: [
      { en: 'Draft news articles, event coverage, press releases, and royal statements', yo: 'Kọ ìròyìn, ìkéde ọba, àti àfihàn ayẹyẹ' },
      { en: 'Manage media gallery uploads, photo albums, and video links', yo: 'Ṣàkóso àwòrán, alfbọọmu, àti fídíò' },
      { en: 'Review and moderate community heritage submissions and media uploads', yo: 'Yẹ̀ àwọn àṣà tí a fi ránṣẹ́ wò láti gbé jáde' },
      { en: 'Maintain internationalization translations for English and Yoruba text', yo: 'Ṣe ìtúmọ̀ èdè Gẹ̀ẹ́sì àti Yorùbá fún àkóónú' },
    ],
    targetAudience: { en: 'Palace media team, press officers, and communications aides', yo: 'Àwọn olùṣe mọ́díà ilé ọba àti aṣojú ìròyìn' },
  },
  {
    id: 'union_officer',
    role: { en: 'Union Officer', yo: 'Aṣojú Egbe' },
    description: {
      en: 'Treasurer or secretary who manages dues, campaigns and projects',
      yo: 'Olùtọ́jú owó tàbí akọ̀wé tí ó ń ṣàkóso owó, ìpolongo àti iṣẹ́ àgbègbè',
    },
    iconName: 'Building2',
    badgeColor: 'bg-purple-500/10 text-purple-700 border-purple-300 dark:text-purple-400',
    scope: { en: 'Development Union Treasury & Project Operations', yo: 'Àpò Owó Egbe & Ìṣàkóso Iṣẹ́' },
    permissions: [
      { en: 'Create and manage development campaigns, dues levies, and budget targets', yo: 'Ṣèdá àti ṣàkóso ìpolongo owó, owó ọdún, àti àpò owó' },
      { en: 'Track multi-currency payments, issue offline payment approvals, and export financial CSV reports', yo: 'Tọpinpin owó, fọwọ́sí owó banki/lámbá, àti gbe CSV report jade' },
      { en: 'Log project milestones, expenditures, site update photos, and overrun disclosures', yo: 'Ṣàkọsílẹ̀ ìgbésẹ̀ iṣẹ́, owó na, àti àwòrán iṣẹ́' },
      { en: 'Review and award scholarship applications with audit logging', yo: 'Yẹ̀ ìbéèrè àpò ẹ̀kọ́ wò àti fọwọ́sí àwọn adáse' },
    ],
    targetAudience: { en: 'Development Union Treasurers, Financial Secretaries, and Project Managers', yo: 'Àwọn Olùtọ́jú Owó Egbe àti Olùṣàkóso Iṣẹ́' },
  },
  {
    id: 'palace_admin',
    role: { en: 'Palace Admin', yo: 'Aláṣẹ Ilé Ọba' },
    description: {
      en: 'Ooni\'s office; approves members, sensitive content and final publication',
      yo: 'Ọ́fíìsì Ọba; ó ń fọwọ́sí ọmọ ẹgbẹ́, àkóónú pàtàkì àti ìgbéjáde kẹ́yìn',
    },
    iconName: 'ShieldCheck',
    badgeColor: 'bg-rose-500/10 text-rose-700 border-rose-300 dark:text-rose-400',
    scope: { en: 'Royal Executive Office & Audience Management', yo: 'Ọ́fíìsì Olórí Ọba & Ìṣàkóso Ìpàdé' },
    permissions: [
      { en: 'Final review and approval authority for published news and press statements', yo: 'Ìfọwọ́sí kẹ́yìn fún gbogbo ìròyìn àti ìkéde ọba' },
      { en: 'Approve or reject member registration applications and quarter verification', yo: 'Fọwọ́sí tàbí kọ ìbéèrè ikópa ọmọ ẹgbẹ́' },
      { en: 'Manage royal audience requests routed to Palace Secretary', yo: 'Ṣàkóso ìbéèrè ìpàdé ọba ti akọ̀wé ọba' },
      { en: 'Authorize restricted or sensitive cultural heritage archive publications', yo: 'Fọwọ́sí ìgbéjáde àwọn àṣà mímọ́ tí ó ní àdénẹ́nu' },
      { en: 'Issue emergency proclamations and urgent alerts to the platform', yo: 'Tẹ ìkéde pàtàkì àti ìdákúróko jade sí gbogbo ènìyàn' },
    ],
    targetAudience: { en: 'Principal Secretary to the Ife, Palace Chiefs of Staff', yo: 'Akọ̀wé Àgbà ti Ife, Àwọn Olùṣàkóso Ilé Ọba' },
  },
  {
    id: 'vendor',
    role: { en: 'Vendor', yo: 'Oníṣòwò' },
    description: {
      en: 'Artisan, tour guide or business owner who lists products or services',
      yo: 'Oníṣẹ́-ọnà, olùtọ́sọ́nà ìrìn-àjò tàbí olówó iṣẹ́ tí ó ń ta ọjà tàbí pèsè iṣẹ́',
    },
    iconName: 'Store',
    badgeColor: 'bg-orange-500/10 text-orange-700 border-orange-300 dark:text-orange-400',
    scope: { en: 'Ile-Ife Artisan Marketplace & Local Commerce Hub', yo: 'Ọjà Oníṣẹ́-Ọnà & Ìṣòwò Ìbílẹ̀' },
    permissions: [
      { en: 'List traditional crafts, adire textiles, beadwork, and bronze sculptures', yo: 'Fi ọjà ọnà, aṣọ adire, ìlẹ̀kẹ̀, àti idẹ sílẹ̀ fún títà' },
      { en: 'Offer guided cultural walking tours and local heritage experiences', yo: 'Pèsè ìrìn-àjò àṣà àti kíkọ́ ọnà fún àwọn àlejò' },
      { en: 'Manage business directory profile, operating hours, and location contact', yo: 'Ṣàkóso orúkọ iṣòwò, wákàti iṣẹ́, àti àdírẹ́sì' },
      { en: 'Process marketplace orders with automatic community development levy routing', yo: 'Ṣàkóso ìbéèrè ọjà pẹ̀lú owó àgbègbè' },
    ],
    targetAudience: { en: 'Local artisans, guild masters, tour guides, and business owners', yo: 'Àwọn oníṣẹ́-ọnà, olùtọ́sọ́nà, àti oníṣòwò Ile-Ife' },
  },
  {
    id: 'super_admin',
    role: { en: 'Super Admin', yo: 'Aláṣẹ Àgbà' },
    description: {
      en: 'Technical administrator; manages roles, settings and audit logs',
      yo: 'Olùṣàkóso ìmọ̀-ẹrọ; ó ń ṣàkóso ipò, ètò ilé ìkẹ́kọ̀ àti àkọọ́lẹ̀ ààyè',
    },
    iconName: 'KeyRound',
    badgeColor: 'bg-indigo-500/10 text-indigo-700 border-indigo-300 dark:text-indigo-400',
    scope: { en: 'Global Platform Administration & Security Compliance', yo: 'Ìṣàkóso Gbogbo Ilé Ìkẹ́kọ̀ & Ààbò' },
    permissions: [
      { en: 'Full technical administration across all system modules and configuration', yo: 'Ìṣàkóso pipe lórí gbogbo ẹ̀ka àti ètò ìmọ̀-ẹrọ' },
      { en: 'Assign and revoke administrative roles across all platform user accounts', yo: 'Fi tàbí mú ipò Aláṣẹ kúrò lórí àkọọ́lẹ̀ oníṣe' },
      { en: 'Inspect immutable, cryptographic-grade security audit logs across all categories', yo: 'Yẹ̀ àwọn àkọọ́lẹ̀ ààbò mímọ́ wò fún àwùjọ gbogbo' },
      { en: 'Configure security policies, rate-limiting thresholds, and API keys', yo: 'Ṣètò ààbò, ààlà ojú ewé, àti kọ́kọ́rọ́ API' },
    ],
    targetAudience: { en: 'Lead Technical Architects, System Administrators, and Security Officers', yo: 'Àwọn Olùṣàkóso Ìmọ̀-Ẹrọ àti Ààbò' },
  },
];

export type Campaign = {
  id: string;
  title: Bilingual;
  description: Bilingual;
  targetAmount: number;
  raisedAmount: number;
  currency: 'NGN' | 'USD' | 'GBP' | 'EUR';
  deadline: string;
  category: 'annual_dues' | 'infrastructure' | 'education' | 'health' | 'culture';
  status: 'active' | 'completed' | 'closed';
  donorsCount: number;
  linkedProjectId?: string;
};

export const campaigns: Campaign[] = [
  {
    id: 'cmp-01',
    title: {
      en: 'Demo: Annual Indigene & Diaspora Membership Levy',
      yo: 'Àpẹẹrẹ: Owó Ọdún Ẹgbẹ́ Ọmọ Ìbílẹ̀',
    },
    description: {
      en: 'Illustrative campaign for demonstrating contributions and project reporting; no actual levy is asserted.',
      yo: 'Owó ọdún fún gbogbo ọmọ Ile-Ife nílé àti lókè-èré láti ṣe ìtìlẹ́yìn fún iṣẹ́ àgbègbè.',
    },
    targetAmount: 30000000,
    raisedAmount: 0,
    currency: 'NGN',
    deadline: '2026-12-31',
    category: 'annual_dues',
    status: 'active',
    donorsCount: 0,
    linkedProjectId: 'prj-01',
  },
  {
    id: 'cmp-02',
    title: {
      en: 'Demo: Iremo & Moore Clean Water Initiative',
      yo: 'Àpẹẹrẹ: Iṣẹ́ Omi Mímọ́ ní Iremo àti Moore',
    },
    description: {
      en: 'Illustrative water access campaign for demonstrating project funding.',
      yo: 'Ìpolongo owó fún ìkọ́kọ́ sẹ́ńtà omi mímọ́ solar mẹ́rin ní Iremo àti Moore.',
    },
    targetAmount: 15000000,
    raisedAmount: 0,
    currency: 'NGN',
    deadline: '2026-11-30',
    category: 'infrastructure',
    status: 'active',
    donorsCount: 0,
    linkedProjectId: 'prj-01',
  },
  {
    id: 'cmp-03',
    title: {
      en: 'Demo: Education & Digital Tech Scholarship Fund',
      yo: 'Àpẹẹrẹ: Àpò Ẹ̀kọ́ àti Ìmọ̀-Ẹrọ',
    },
    description: {
      en: 'Illustrative education campaign for testing the contribution workflow.',
      yo: 'Pèsè ìfẹ́-ìnọ́wó ẹ̀kọ́ fáfitì àti sẹ́ńtà ìmọ̀-ẹrọ fún àwọn ọdọ́ ní àdúgbò Ile-Ife.',
    },
    targetAmount: 25000000,
    raisedAmount: 0,
    currency: 'NGN',
    deadline: '2026-10-31',
    category: 'education',
    status: 'active',
    donorsCount: 0,
    linkedProjectId: 'prj-02',
  },
];

export type UserPayment = {
  id: string;
  payerName: string;
  payerEmail: string;
  amount: number;
  currency: string;
  campaignTitle: string;
  date: string;
  status: 'SUCCESSFUL' | 'PENDING' | 'FAILED';
  method: 'PAYSTACK' | 'FLUTTERWAVE' | 'BANK_TRANSFER' | 'CASH';
  receiptRef: string;
  isAnonymous?: boolean;
};

export const sampleUserPayments: UserPayment[] = [];

export type ProjectUpdate = {
  id: string;
  date: string;
  title: Bilingual;
  description: Bilingual;
  amountSpent: number;
  milestone: Bilingual;
  image?: string;
  overrunNote?: string;
};

export type DevelopmentProject = {
  id: string;
  title: Bilingual;
  description: Bilingual;
  budget: number;
  spentToDate: number;
  location: Bilingual;
  startDate: string;
  status: 'in_progress' | 'completed' | 'planned';
  image: string;
  linkedCampaignId?: string;
  updates: ProjectUpdate[];
};

export const developmentProjects: DevelopmentProject[] = [
  {
    id: 'prj-01',
    title: {
      en: 'Demo: Iremo Water Infrastructure Project',
      yo: 'Àpẹẹrẹ: Iṣẹ́ Omi ní Iremo',
    },
    description: {
      en: 'Illustrative water infrastructure project. No work has been represented as completed.',
      yo: 'Ìkọ́kọ́ sẹ́ńtà omi gígùn, solar, àti tángì omi láti fún àdúgbò Iremo ní omi mímọ́.',
    },
    budget: 15000000,
    spentToDate: 0,
    location: { en: 'Iremo Quarter, Ile-Ife', yo: 'Àdúgbò Iremo, Ile-Ife' },
    startDate: '2026-06-01',
    status: 'planned',
    image: 'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    linkedCampaignId: 'cmp-02',
    updates: [],
  },
  {
    id: 'prj-02',
    title: {
      en: 'Demo: Digital Innovation & Vocational Skills Hub',
      yo: 'Àpẹẹrẹ: Sẹ́ńtà Ìmọ̀-Ẹrọ àti Ọgbọ́n Ọnà',
    },
    description: {
      en: 'Illustrative vocational skills and digital training project.',
      yo: 'Ìtúnṣe ilé àgbègbè sí sẹ́ńtà ìmọ̀-ẹrọ kọ̀mpútà 50, mọ́díà, àti workshop aṣọ.',
    },
    budget: 25000000,
    spentToDate: 0,
    location: { en: 'Iremo / Moore Axis', yo: 'Iremo / Moore' },
    startDate: '2026-03-15',
    status: 'planned',
    image: 'https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    linkedCampaignId: 'cmp-03',
    updates: [],
  },
];

export type ScholarshipRecord = {
  id: string;
  title: Bilingual;
  fieldOfStudy: Bilingual;
  amountPerAward: number;
  deadline: string;
  status: 'open' | 'under_review' | 'awarded';
  description: Bilingual;
};

export const scholarshipRecords: ScholarshipRecord[] = [
  {
    id: 'sch-01',
    title: { en: 'Demo: Undergraduate Engineering Grant', yo: 'Àpẹẹrẹ: Àpò Ẹ̀kọ́ Injinníà' },
    fieldOfStudy: { en: 'STEM / Software Engineering / Renewable Energy', yo: 'Injinníà / Ìmọ̀-Ẹrọ / Iná Solar' },
    amountPerAward: 500000,
    deadline: '2026-11-15',
    status: 'open',
    description: {
      en: 'Merit-based financial aid for 20 undergraduate Ile-Ife students enrolled in accredited Nigerian universities.',
      yo: 'Ìfẹ́-ìnọ́wó fún àwọn ọmọ ilé-ìwé fáfitì ogún tí ó ń kẹ́kọ̀ọ́ injinníà.',
    },
  },
  {
    id: 'sch-02',
    title: { en: 'Demo: Heritage Research Fellowship', yo: 'Àpẹẹrẹ: Àpò Ìwádìí Àṣà' },
    fieldOfStudy: { en: 'African History / Cultural Studies / Archaeology', yo: 'Ìtàn Áfríkà / Àṣà / Ìwádìí' },
    amountPerAward: 750000,
    deadline: '2026-12-01',
    status: 'open',
    description: {
      en: 'Postgraduate research fellowship supporting documentation of oral traditions, Ife art, and local heritage.',
      yo: 'Ìfefẹ́-ìnọ́wó fún àwọn oníṣẹ́-ìwádìí tí ó ń ṣe àkójọ́ oríkì àti ìtàn àṣà.',
    },
  },
];

export type Vendor = {
  id: string;
  businessName: Bilingual;
  ownerName: string;
  quarter: Bilingual;
  category: 'crafts' | 'textiles' | 'sculpture' | 'tours' | 'services';
  approved: boolean;
  rating: number;
  image: string;
};

export const sampleVendors: Vendor[] = [];

export type Product = {
  id: string;
  vendorId: string;
  vendorName: string;
  title: Bilingual;
  description: Bilingual;
  price: number;
  currency: 'NGN' | 'USD';
  category: 'adire' | 'beadwork' | 'carving' | 'bronze' | 'souvenir';
  image: string;
  stock: number;
  featured?: boolean;
};

export const marketplaceProducts: Product[] = [];

export type Tour = {
  id: string;
  title: Bilingual;
  description: Bilingual;
  guideName: string;
  duration: Bilingual;
  pricePerPerson: number;
  currency: 'NGN' | 'USD';
  capacityPerSlot: number;
  bookedCount: number;
  meetingPoint: Bilingual;
  image: string;
  availableDates: string[];
};

export const guidedTours: Tour[] = [];

export type LocalBusiness = {
  id: string;
  name: string;
  category: Bilingual;
  quarter: Bilingual;
  address: Bilingual;
  phone: string;
  hours: Bilingual;
  approved: boolean;
  description: Bilingual;
  image: string;
};

export const localBusinesses: LocalBusiness[] = [];

export type Landmark = {
  id: string;
  name: Bilingual;
  quarter: Bilingual;
  category: Bilingual;
  description: Bilingual;
  image: string;
  coordinates: { lat: number; lng: number };
  mapQuery: string;
};

export const sacredLandmarks: Landmark[] = [
  {
    "id": "ife-lmk-1",
    "name": {
      "en": "Ooni’s Palace (Ile Oduduwa)",
      "yo": "Ààfin Ọọ̀ni (Ilé Odùduwà)"
    },
    "quarter": {
      "en": "Enuwa Square",
      "yo": "Enuwa"
    },
    "category": {
      "en": "Royal Palace",
      "yo": "Ààfin Ọba"
    },
    "description": {
      "en": "The royal seat of the Ooni of Ife in the historic centre of the city. Confirm access before visiting.",
      "yo": "Ààfin Ọọ̀ni ní àárín ìlú Ilé-Ifẹ̀. Ṣàyẹ̀wò àṣẹ ìbẹ̀wò kí o tó lọ."
    },
    "image": "/ife/palace.webp",
    "coordinates": {
      "lat": 7.48246,
      "lng": 4.56053
    },
    "mapQuery": "Ooni+Palace+Enuwa+Ile-Ife"
  },
  {
    "id": "ife-lmk-2",
    "name": {
      "en": "Ife National Museum",
      "yo": "Ilé Ọnọ Orílẹ̀-èdè ní Ifẹ̀"
    },
    "quarter": {
      "en": "Enuwa Square",
      "yo": "Enuwa"
    },
    "category": {
      "en": "Museum",
      "yo": "Ilé Ọnọ"
    },
    "description": {
      "en": "Museum near the royal palace preserving archaeological and cultural objects from Ife.",
      "yo": "Ilé ọnọ nítòsí ààfin tó ń pa àwọn ohun ìtàn àti àṣà Ifẹ̀ mọ́."
    },
    "image": "/ife/bronze.webp",
    "coordinates": {
      "lat": 7.482654,
      "lng": 4.559859
    },
    "mapQuery": "National+Museum+Ile-Ife"
  }
];
