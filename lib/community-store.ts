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
    id: 'n1',
    category: 'announcement',
    title: {
      en: 'Ooni Announces Date for 2026 Olojo Festival',
      yo: 'Ooni Ṣàkíyèsí Ọjọ́ Àjọyọ̀ Olojo 2026',
    },
    excerpt: {
      en: 'His Imperial Majesty has officially announced that this year\'s Olojo festival will commence on the 14th of October, celebrating the dawn of a new era.',
      yo: 'Ọba Ooni ti ṣàkíyèsí pé àjọyọ̀ Olojo Ọdún yìí yóò bẹ̀rẹ̀ ní ọjọ́ kẹrìnlélógún Oṣùẹwà, láti ṣayẹyè òmíníwájú tuntun.',
    },
    body: {
      en: 'The Olojo festival, one of the most sacred festivals in Yoruba land, commemorates the dawn of creation and the descent of the Aare crown. His Imperial Majesty, the Ooni of Ife, has announced that the 2026 edition will begin on October 14th. The festival will include the traditional seclusion of the Ooni, the appearance with the sacred Aare crown, and a week of cultural celebrations open to all.',
      yo: 'Àjọyọ̀ Olojo, ọ̀kan nínú àwọn àjọyọ̀ mímọ́ jùlọ ní ilẹ̀ Yorùbá, ṣayẹyè ìbẹ̀rẹ̀ ayé àti ìsọ́jú adé Aare. Ọba Ooni ti ṣàkíyèsí pé àdà 2026 yóò bẹ̀rẹ̀ ní ọjọ́ kẹrìnlélógún Oṣùẹwà. Àjọyọ̀ náà yóò pẹ̀lú ìpamọ́ Ooni, ìfarahàn pẹ̀lú adé Aare, àti ọ̀sẹ̀ àjọyọ̀.',
    },
    author: 'Palace Media Office',
    date: '2026-10-20',
    image: 'https://images.pexels.com/photos/39638667/pexels-photo-39638667.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    urgent: false,
    status: 'published',
  },
  {
    id: 'n2',
    category: 'festival',
    title: {
      en: 'Ile-Ife Prepares for Annual Edi Festival',
      yo: 'Ilẹ̀ Ifẹ̀ ń Ṣetàn fún Àjọyọ̀ Edi Ọdún',
    },
    excerpt: {
      en: 'The community is preparing for the Edi festival, a celebration of cleansing and renewal that has been observed for centuries.',
      yo: 'Àgbègbè ń ṣetàn fún àjọyọ̀ Edi, ayẹyẹ ìyọ́jẹ́ àti ìṣẹ̀dá tí a ti ń ṣe fún ọ̀pọ̀lọpọ̀ ọdún.',
    },
    body: {
      en: 'The Edi festival is one of Ile-Ife\'s most ancient celebrations, marking a period of spiritual cleansing and renewal. The festival involves traditional rites performed by the Ooni and the chiefs, followed by community gatherings. All members are invited to participate.',
      yo: 'Àjọyọ̀ Edi jẹ́ ọ̀kan nínú àwọn ayẹyè tí ó pẹ́ jùlọ ní Ilẹ̀ Ifẹ̀, ó ń ṣàmúlò ìyọ́jẹ́ ẹ̀mí àti ìṣẹ̀dá. Àjọyọ̀ náà pẹ̀lú ìṣẹ̀ àtijọ́ tí Ooni àti àwọn ìjòyè ń ṣe, lẹ́yìn náà ni ìpàdé àgbègbè.',
    },
    author: 'Community Office',
    date: '2026-10-18',
    image: 'https://images.pexels.com/photos/31777375/pexels-photo-31777375.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    urgent: false,
    status: 'published',
  },
  {
    id: 'n3',
    category: 'development',
    title: {
      en: 'Diaspora Development Fund Reaches ₦50 Million Milestone',
      yo: 'Dídún Àjọ Yorùbá Lókè Èré Dé Mílíọ̀nù Naira Marún',
    },
    excerpt: {
      en: 'The development union has announced that contributions from diaspora members have surpassed fifty million naira, funding projects across education and healthcare.',
      yo: 'Egbe àgbàlàgbe ti sọ pé owó láti ọ̀dọ̀ àwọn Yorùbá lókè èré ti ju mílíọ̀nù naira marún lọ, láti ṣe ìránṣẹ́ ìmọ̀ àti ìlera.',
    },
    body: {
      en: 'The Ile-Ife Development Union has announced a major milestone in its diaspora fundraising campaign. Contributions have now surpassed fifty million naira, with funds directed toward school renovations, a community health centre, and a borehole project serving three quarters.',
      yo: 'Egbe Àgbàlàgbe Ilẹ̀ Ifẹ̀ ti sọ ìlọ́po pàtàkì nínú ìpolongo owó ti àwọn lókè èré. Owó ti ju mílíọ̀nù naira marún lọ, pẹ̀lú owó sí ìyípadà ilé-ìwé, ilé-ìlera, àti iṣẹ́ omi.',
    },
    author: 'Development Union',
    date: '2026-10-15',
    image: 'https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    urgent: false,
    status: 'published',
  },
  {
    id: 'n4',
    category: 'security',
    title: {
      en: 'EMERGENCY NOTICE: Community Security Watch & Traffic Rerouting at Enuwa Square',
      yo: 'ÌKÉDE PÀTÀKÌ: Ààbò Àgbègbè & Ìyípadà Ọ̀nà ní Agbo Enuwa',
    },
    excerpt: {
      en: 'Joint security directive issued by the Jagun of Ife regarding night patrols and traffic diversions around the royal precinct during festival preparations.',
      yo: 'Ìkéde ààbò láti ọ̀dọ̀ Jagun ti Ilẹ̀ Ifẹ̀ lórí àṣẹ ààbò òru àti ìyípadà ọ̀nà ní agbo ọba.',
    },
    body: {
      en: 'In collaboration with traditional quarter guards and local security agencies, the Palace Security Committee hereby issues an urgent safety notice. Enhanced night watch patrols will operate across Iremo, Moore, and Okerewe quarters between 10:00 PM and 5:00 AM. Vehicular access through Enuwa Square will be rerouted via Sabo Road during peak festival hours. All residents are urged to carry valid identification.',
      yo: 'Ní ìbáṣepọ̀ pẹ̀lú àwọn aláàbò àdúgbò, Ìgbìmọ̀ Ààbò Ilé Ọba kédè ìkéde pàtàkì. Àwọn aláàbò òru yóò wà ní Iremo, Moore, àti Okerewe láàrin wákàti kẹwàá alẹ́ sí aago márùn-ún àárọ̀. Ọ̀nà Enuwa yóò ní ìyípadà. Gbogbo ènìyàn ni ó nílò láti gbé ìpinnu ìdánimọ̀ dání.',
    },
    author: 'Jagun of Ife / Palace Security',
    date: '2026-10-24',
    image: 'https://images.pexels.com/photos/31890403/pexels-photo-31890403.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    urgent: true,
    status: 'published',
    broadcastSms: true,
    broadcastEmail: true,
    broadcastLogs: [
      {
        id: 'bc_101',
        noticeId: 'n4',
        title: 'EMERGENCY NOTICE: Community Security Watch & Traffic Rerouting at Enuwa Square',
        smsSent: true,
        emailSent: true,
        smsCount: 1450,
        emailCount: 3200,
        sentAt: '2026-10-24T08:30:00.000Z',
        sentBy: 'Jagun of Ife',
      },
    ],
  },
  {
    id: 'n5',
    category: 'emergency',
    title: {
      en: 'URGENT: Water Supply Disruption in Moore Quarter',
      yo: 'PÀTÀKÌ: Ìdákúróko Omí ní Àdúgbò Moore',
    },
    excerpt: {
      en: 'Due to ongoing repairs to the main borehole, water supply to Moore and adjoining quarters will be disrupted for 48 hours.',
      yo: 'Nípàtàkì iṣẹ́ ìyípadà lórí omi, omí ní àdúgbò Moore yóò dákú fún wákàti méjìlélọ́gọ́rin.',
    },
    body: {
      en: 'The development union has informed us that the main borehole serving Moore quarter and adjoining areas will be temporarily shut down for repairs. Water supply is expected to resume within 48 hours. Water tankers will provide temporary relief at Moore Community Center.',
      yo: 'Egbe àgbàlàgbe ti sọ pé omi ńlá náà tí ń ṣe àdúgbò Moore yóò dákú fún ìyípadà. Omí yóò padà ní wákàti méjìlélọ́gọ́rin. Ọkọ̀ omi yóò pèsè omi fún àwọn ènìyàn.',
    },
    author: 'Development Union',
    date: '2026-10-22',
    image: 'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    urgent: true,
    status: 'published',
    broadcastSms: true,
    broadcastEmail: false,
    broadcastLogs: [
      {
        id: 'bc_102',
        noticeId: 'n5',
        title: 'URGENT: Water Supply Disruption in Moore Quarter',
        smsSent: true,
        emailSent: false,
        smsCount: 1200,
        emailCount: 0,
        sentAt: '2026-10-22T09:15:00.000Z',
        sentBy: 'Development Union Secretary',
      },
    ],
  },
  {
    id: 'n6_draft',
    category: 'community',
    title: {
      en: 'Draft: Youth Empowerment Workshop on Traditional Bead Crafts',
      yo: 'Àkọọ́lẹ̀ Láìfọwọ́sí: Ẹ̀kọ́ Ọgbọ́n Ìlẹ̀kẹ̀ fún Àwọn Ọdọ́',
    },
    excerpt: {
      en: 'A proposal for a 3-week skill acquisition workshop hosted at Iremo Youth Center.',
      yo: 'Àbá fún ẹ̀kọ́ ọ̀sẹ̀ mẹ́ta lórí ọnà ìlẹ̀kẹ̀ ní Iremo.',
    },
    body: {
      en: 'This workshop proposal aims to train 50 young indigenes in ancient Yoruba crown and necklace beadwork under master artisans.',
      yo: 'Ẹ̀kọ́ yìí ń fẹ́ kọ́ àwọn ọdọ́ àádọ́ta lórí ọnà ìlẹ̀kẹ̀ adé àti ẹ̀wù ọba.',
    },
    author: 'Content Editor Desk',
    date: '2026-10-25',
    image: 'https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    urgent: false,
    status: 'draft',
    createdBy: 'usr_editor_01',
  },
  {
    id: 'n7_review',
    category: 'announcement',
    title: {
      en: 'Pending Review: Restructuring of Palace Heritage Archive Access',
      yo: 'Ìdúró De Ìfọwọ́sí: Ìṣètò Tuntun fún Àkójọ́ Àṣà Ilé Ọba',
    },
    excerpt: {
      en: 'New guidelines submitted for public vs. member access to digital oral records.',
      yo: 'Àwọn ìlànà tuntun fún wo àwọn àkọọ́lẹ̀ àṣà ní lórí ẹrọ.',
    },
    body: {
      en: 'Submitted by the Heritage Committee for review by Palace Administration prior to official release.',
      yo: 'A fi ránṣẹ́ láti ọ̀dọ̀ Ìgbìmọ̀ Àṣà fún ìfọwọ́sí ọ́fíìsì Ooni.',
    },
    author: 'Heritage Committee Chair',
    date: '2026-10-25',
    image: 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    urgent: false,
    status: 'review',
    createdBy: 'usr_editor_01',
  },
];

export const initialEventItems: EventItemExt[] = [
  {
    id: 'e1',
    title: { en: 'Olojo Festival 2026', yo: 'Àjọyọ̀ Olojo 2026' },
    description: {
      en: 'The grandest annual festival in Ile-Ife celebrating the dawn of creation, the sacred Aare crown, and royal blessings.',
      yo: 'Àjọyọ̀ ńlá ọdún ní Ilẹ̀ Ifẹ̀ láti ṣayẹyè ìbẹ̀rẹ̀ ayé, adé Aare mímọ́, àti àdúrà ọba.',
    },
    date: '2026-10-26',
    time: { en: '10:00 AM WAT', yo: '10:00 AM WAT' },
    location: { en: 'Ooni\'s Palace, Enuwa, Ile-Ife', yo: 'Ilé Ooni, Enuwa, Ilẹ̀ Ifẹ̀' },
    category: { en: 'Festival', yo: 'Àjọyọ̀' },
    categoryKey: 'festival',
    image: 'https://images.pexels.com/photos/39638667/pexels-photo-39638667.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 2400,
    capacity: 10000,
    free: true,
    rsvpEnabled: true,
    status: 'published',
    rsvps: {
      usr_member_01: {
        userId: 'usr_member_01',
        userName: 'Oluwaseun Adebayo',
        status: 'attending',
        rsvpAt: '2026-10-21T10:00:00.000Z',
      },
    },
  },
  {
    id: 'e2',
    title: { en: 'Quarter Chiefs Monthly Assembly', yo: 'Ìpàdé Osú Àwọn Ìjòyè Àdúgbò' },
    description: {
      en: 'Regular governance assembly of all 13 traditional quarter chiefs chaired by the Lowa of Ife.',
      yo: 'Ìpàdé ìṣàkóso ìjòyè àdúgbò mẹ́tàlá tí Lowa ti Ilẹ̀ Ifẹ̀ ń darí.',
    },
    date: '2026-10-30',
    time: { en: '2:00 PM WAT', yo: '2:00 PM WAT' },
    location: { en: 'Palace Council Hall, Enuwa', yo: 'Ilé Ìpàdé Ọba, Enuwa' },
    category: { en: 'Meeting', yo: 'Ìpàdé' },
    categoryKey: 'meeting',
    image: 'https://images.pexels.com/photos/30253020/pexels-photo-30253020.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 13,
    capacity: 25,
    free: true,
    rsvpEnabled: true,
    status: 'published',
    rsvps: {},
  },
  {
    id: 'e3',
    title: { en: 'Edi Cleansing Festival & Torch Rites', yo: 'Àjọyọ̀ Edi & Ayẹyẹ Fitila Mímọ́' },
    description: {
      en: 'Sacred nocturnal torch cleansing rites honoring Queen Moremi Ajasoro and community spiritual renewal.',
      yo: 'Ìṣẹ̀ fitila mímọ́ òru láti bọ̀wọ̀ fún Ọba Obìnrin Moremi Ajasoro àti ìyọ́jẹ́ ẹ̀mí.',
    },
    date: '2026-11-15',
    time: { en: '6:00 AM WAT', yo: '6:00 AM WAT' },
    location: { en: 'Ooni\'s Palace & Moremi Shrine', yo: 'Ilé Ooni & Omi Moremi' },
    category: { en: 'Festival', yo: 'Àjọyọ̀' },
    categoryKey: 'festival',
    image: 'https://images.pexels.com/photos/31777375/pexels-photo-31777375.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 1800,
    capacity: 8000,
    free: true,
    rsvpEnabled: true,
    status: 'published',
    rsvps: {},
  },
  {
    id: 'e4',
    title: { en: 'Royal Funeral Rites & Memorial Ceremony for Elder Chief Omisore', yo: 'Ayẹyẹ Ìsìnkú & Ìrántí Ìjòyè Àgbà Omisore' },
    description: {
      en: 'Traditional memorial rites, eulogies, and funeral ceremony honoring the late High Chief Omisore of Okerewe Quarter.',
      yo: 'Ayẹyẹ ìsìnkú àti ìrántí àwọn àgbà fún Ìjòyè Omisore ti Àdúgbò Okerewe.',
    },
    date: '2026-11-20',
    time: { en: '11:00 AM WAT', yo: '11:00 AM WAT' },
    location: { en: 'Okerewe Civic Center, Ile-Ife', yo: 'Agbègbè Ìpàdé Okerewe, Ilẹ̀ Ifẹ̀' },
    category: { en: 'Funeral', yo: 'Ìsìnkú' },
    categoryKey: 'funeral',
    image: 'https://images.pexels.com/photos/31890403/pexels-photo-31890403.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 350,
    capacity: 600,
    free: true,
    rsvpEnabled: true,
    status: 'published',
    rsvps: {},
  },
  {
    id: 'e5',
    title: { en: 'Annual Chieftaincy Conferment Ceremony & Royal Banquet', yo: 'Ayẹyẹ Ìjoyè & Afe Ọba Ọdún' },
    description: {
      en: 'Formal conferment of traditional chieftaincy titles on distinguished indigenes followed by royal banquet.',
      yo: 'Ayẹyẹ ìjoyè fún àwọn ọmọ bíbí pàtàkì àti afe ọba.',
    },
    date: '2026-12-05',
    time: { en: '1:00 PM WAT', yo: '1:00 PM WAT' },
    location: { en: 'Royal Banquet Hall, Enuwa Palace', yo: 'Agbègbè Afe Ọba, Enuwa' },
    category: { en: 'Ceremony', yo: 'Ayẹyẹ' },
    categoryKey: 'ceremony',
    image: 'https://images.pexels.com/photos/38192540/pexels-photo-38192540.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 500,
    capacity: 500,
    free: true,
    rsvpEnabled: true,
    status: 'published',
    rsvps: {},
  },
  {
    id: 'e6_draft',
    title: { en: 'Draft: Youth Civic Town Hall & Development Forum', yo: 'Àkọọ́lẹ̀: Ìpàdé Àwọn Ọdọ́ & Ìdàgbàsókè' },
    description: {
      en: 'Town hall meeting to gather youth feedback on infrastructure, tech hub, and vocational programs.',
      yo: 'Ìpàdé láti gbọ́ ohùn àwọn ọdọ́ lórí iṣẹ́ ìdàgbàsókè.',
    },
    date: '2026-12-12',
    time: { en: '4:00 PM WAT', yo: '4:00 PM WAT' },
    location: { en: 'Iremo Community Innovation Hub', yo: 'Sẹ́ńtà Ìmọ̀-ẹrọ Iremo' },
    category: { en: 'Meeting', yo: 'Ìpàdé' },
    categoryKey: 'meeting',
    image: 'https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 0,
    capacity: 200,
    free: true,
    rsvpEnabled: true,
    status: 'draft',
    createdBy: 'usr_officer_01',
    rsvps: {},
  },
];

export const initialChiefs: ChiefExt[] = [
  {
    id: 'c1',
    name: { en: 'Chief Olayinka Adewoyin', yo: 'Ìjòyè Olayinka Adewoyin' },
    title: { en: 'Lowa of Ife', yo: 'Lowa Ilẹ̀ Ifẹ̀' },
    quarter: { en: 'Iremo Quarter', yo: 'Àdúgbò Iremo' },
    order: 1,
    image: 'https://images.pexels.com/photos/31876668/pexels-photo-31876668.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    bio: {
      en: 'The Lowa of Ife is the prime minister and head of the kingmakers in the traditional palace hierarchy, responsible for advising the Ooni on governance and royal decrees.',
      yo: 'Lowa jẹ́ olórí àwọn ìjòyè àti olùṣàkóso àtijọ́, ó ń ṣàmúlò ìmọ̀ràn fún Ooni lórí ìjọba àti àṣà.',
    },
    responsibilities: {
      en: 'Senior palace adviser; presides over chief council assemblies; oversees royal protocol.',
      yo: 'Alámọ̀ràn ọba; olórí ìpàdé àwọn ìjòyè; nọ́mọ̀ ìpìlẹ̀ àti àṣà.',
    },
    status: 'published',
  },
  {
    id: 'c2',
    name: { en: 'Chief Modupe Olanrewaju', yo: 'Ìjòyè Modupe Olanrewaju' },
    title: { en: 'Jagun of Ife', yo: 'Jagun Ilẹ̀ Ifẹ̀' },
    quarter: { en: 'Moore Quarter', yo: 'Àdúgbò Moore' },
    order: 2,
    image: 'https://images.pexels.com/photos/31779717/pexels-photo-31779717.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    bio: {
      en: 'The Jagun of Ife is the traditional defense and security chief. Modern responsibilities include coordinating community safety, festival security patrols, and civic order.',
      yo: 'Jagun ni olórí ogun àtijọ́, oyè pàtàkì nínú ìtàn. Lónìí, ipò náà dálé lórí ààbò àgbègbè àti ayẹyẹ.',
    },
    responsibilities: {
      en: 'Community security coordination; festival safety management; quarter guard oversight.',
      yo: 'Ààbò àgbègbè; ààbò àjọyọ̀; aláṣẹ aláàbò àdúgbò.',
    },
    status: 'published',
  },
  {
    id: 'c3',
    name: { en: 'Chief Saheed Fagbenle', yo: 'Ìjòyè Saheed Fagbenle' },
    title: { en: 'Obalufe of Ile-Ife', yo: 'Obalufe Ilẹ̀ Ifẹ̀' },
    quarter: { en: 'Iremo Quarter', yo: 'Àdúgbò Iremo' },
    order: 3,
    image: 'https://images.pexels.com/photos/38635880/pexels-photo-38635880.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    bio: {
      en: 'The Obalufe is a key pillar in the palace administration, custodian of essential spiritual rites, sacred groves, and traditional judicial arbitration.',
      yo: 'Obalufe ni ẹni pàtàkì nínú ìṣàkóso ọba, ó ń ṣàmúlò ìṣẹ̀ ẹ̀mí àti alùṣọ́ àṣà ọba.',
    },
    responsibilities: {
      en: 'Palace rites; spiritual custodian of traditional shrines; dispute resolution.',
      yo: 'Ìṣẹ̀ ọba; alùṣọ́ àṣà ọba; ìyọ́ ìjà.',
    },
    status: 'published',
  },
  {
    id: 'c4',
    name: { en: 'Chief Abiodun Awoyemi', yo: 'Ìjòyè Abiodun Awoyemi' },
    title: { en: 'Ladin of Ife', yo: 'Ladin Ilẹ̀ Ifẹ̀' },
    quarter: { en: 'Okerewe Quarter', yo: 'Àdúgbò Okerewe' },
    order: 4,
    image: 'https://images.pexels.com/photos/31890403/pexels-photo-31890403.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    bio: {
      en: 'The Ladin of Ife serves as high custodian of royal treasury traditions, historical monuments including Opa Oranmiyan, and ceremonial announcements.',
      yo: 'Ladin ni alùṣọ́ àwọn ibi mímọ́ gẹ́gẹ́ bí Ọ̀pá Ọ̀rànmíyàn àti ìkéde ọba.',
    },
    responsibilities: {
      en: 'Custodian of Opa Oranmiyan shrine; quarter representative; royal herald.',
      yo: 'Alùṣọ́ Ọ̀pá Ọ̀rànmíyàn; aṣojú àdúgbò; olùkédè ọba.',
    },
    status: 'published',
  },
  {
    id: 'c5_draft',
    name: { en: 'Chief (Nominee) Folashade Omisore', yo: 'Ìjòyè (Àfiyàn) Folashade Omisore' },
    title: { en: 'Erelu of Ilode Quarter', yo: 'Erelu ti Àdúgbò Ilode' },
    quarter: { en: 'Ilode Quarter', yo: 'Àdúgbò Ilode' },
    order: 5,
    image: 'https://images.pexels.com/photos/30253020/pexels-photo-30253020.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    bio: {
      en: 'Nominated for the title of Erelu of Ilode Quarter, representing women leadership in traditional governance, Olokun rites, and textile heritage.',
      yo: 'Àfiyàn fún oyè Erelu ti Àdúgbò Ilode, aṣojú obìnrin nínú ìṣàkóso àti àṣà.',
    },
    responsibilities: {
      en: 'Women affairs in traditional council; Olokun festival coordination.',
      yo: 'Ọ̀rọ̀ àwọn obìnrin; ìṣàkóso àjọyọ̀ Olókun.',
    },
    status: 'draft',
    createdBy: 'usr_officer_01',
  },
];
