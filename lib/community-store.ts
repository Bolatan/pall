import { Bilingual, ContentStatus } from './data';

export type NewsCategory =
  | 'announcement'
  | 'event'
  | 'festival'
  | 'community'
  | 'development'
  | 'security'
  | 'emergency';

export type EventCategoryType = 'festival' | 'meeting' | 'funeral' | 'ceremony' | 'community';

export type RsvpStatus = 'attending' | 'not_attending' | 'maybe';

export type EventRsvp = {
  userId: string;
  userName: string;
  status: RsvpStatus;
  rsvpAt: string;
};

export type BroadcastLog = {
  id: string;
  noticeId: string;
  title: string;
  smsSent: boolean;
  emailSent: boolean;
  smsCount: number;
  emailCount: number;
  sentAt: string;
  sentBy: string;
};

export type NewsItemExt = {
  id: string;
  category: NewsCategory;
  title: Bilingual;
  excerpt: Bilingual;
  body: Bilingual;
  author: string;
  date: string;
  image: string;
  urgent?: boolean;
  status: ContentStatus;
  createdBy?: string;
  broadcastSms?: boolean;
  broadcastEmail?: boolean;
  broadcastLogs?: BroadcastLog[];
};

export type EventItemExt = {
  id: string;
  title: Bilingual;
  description: Bilingual;
  date: string;
  time: Bilingual;
  location: Bilingual;
  category: Bilingual;
  categoryKey: EventCategoryType;
  image: string;
  attending: number;
  capacity?: number;
  free: boolean;
  rsvpEnabled: boolean;
  status: ContentStatus;
  createdBy?: string;
  rsvps?: Record<string, EventRsvp>;
};

export type ChiefExt = {
  id: string;
  name: Bilingual;
  title: Bilingual;
  quarter: Bilingual;
  order: number;
  image: string;
  bio: Bilingual;
  responsibilities: Bilingual;
  status: ContentStatus;
  createdBy?: string;
};

// Initial Seed Data
export const initialNewsItems: NewsItemExt[] = [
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
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Front_Gate_of_the_Ooni_of_Ife_Palace%2C_Ile_Ife.jpg/1280px-Front_Gate_of_the_Ooni_of_Ife_Palace%2C_Ile_Ife.jpg",
    "urgent": false,
    "status": "published"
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
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Front_Gate_of_the_Ooni_of_Ife_Palace%2C_Ile_Ife.jpg/1280px-Front_Gate_of_the_Ooni_of_Ife_Palace%2C_Ile_Ife.jpg",
    "urgent": false,
    "status": "published"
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
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/cb/Ife_bronze_head.jpg",
    "urgent": false,
    "status": "published"
  }
];

export const initialEventItems: EventItemExt[] = [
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
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/cb/Ife_bronze_head.jpg",
    "attending": 0,
    "capacity": 40,
    "free": true,
    "description": {
      "en": "Illustrative event for testing the calendar and RSVP workflow, not a scheduled public event.",
      "yo": "Àpẹẹrẹ fún ìdánwò kàlẹ́ńdà àti ìforúkọsílẹ̀, kì í ṣe ayẹyẹ gidi."
    },
    "categoryKey": "community",
    "rsvpEnabled": true,
    "status": "published",
    "rsvps": {}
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
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Front_Gate_of_the_Ooni_of_Ife_Palace%2C_Ile_Ife.jpg/1280px-Front_Gate_of_the_Ooni_of_Ife_Palace%2C_Ile_Ife.jpg",
    "attending": 0,
    "capacity": 50,
    "free": true,
    "description": {
      "en": "Illustrative event for testing the calendar and RSVP workflow, not a scheduled public event.",
      "yo": "Àpẹẹrẹ fún ìdánwò kàlẹ́ńdà àti ìforúkọsílẹ̀, kì í ṣe ayẹyẹ gidi."
    },
    "categoryKey": "meeting",
    "rsvpEnabled": true,
    "status": "published",
    "rsvps": {}
  }
];

export const initialChiefs: ChiefExt[] = [];
