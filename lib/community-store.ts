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
      en: 'Ayangburen Announces Dates for 2026 Odun Oga Festival',
      yo: 'Ayangburen Ṣàkíyèsí Ọjọ́ Àjọyọ̀ Odun Oga 2026',
    },
    excerpt: {
      en: 'His Royal Majesty has officially announced that this year\'s Odun Oga festival will commence on November 10th under the banner of Igbe Laara Ikorodu.',
      yo: 'Ọba Ayangburen ti ṣàkíyèsí pé àjọyọ̀ Odun Oga ọdún yìí yóò bẹ̀rẹ̀ ní ọjọ́ kẹfà Oṣù Kọkànlá, pẹ̀lú ọ̀rọ̀ Igbe Laara Ikorodu.',
    },
    body: {
      en: 'The Odun Oga festival, one of the most celebrated cultural festivals in Lagos State, commemorates the founding ancestor Oga and the prosperity of Ikorodu kingdom. His Royal Majesty Oba Kabir Adewale Shotobi, the Ayangburen of Ikorodu, has announced that the 2026 edition will begin on November 10th with royal invocations, cultural displays, and community carnivals.',
      yo: 'Àjọyọ̀ Odun Oga, ọ̀kan nínú àwọn àjọyọ̀ mímọ́ jùlọ ní Lagos State, ṣayẹyè Oga àti ìlọsíwájú Ikorodu. Ọba Ayangburen ti ṣàkíyèsí pé àdà 2026 yóò bẹ̀rẹ̀ ní ọjọ́ kẹfà Oṣù Kọkànlá pẹ̀lú ìre ọba àti àjọyọ̀ àgbègbè.',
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
      en: 'Igbe Laara Ikorodu Prepares for Annual Asa Cultural Pageant',
      yo: 'Igbe Laara Ikorodu ń Ṣetàn fún Àjọyọ̀ Asa Ọdún',
    },
    excerpt: {
      en: 'The community is preparing for the Asa Cultural Festival, showcasing stilt masquerades and ancient heritage traditions.',
      yo: 'Àgbègbè ń ṣetàn fún àjọyọ̀ Asa, ayẹyẹ ọnà àti àṣà ti a ti ń ṣe fún ọ̀pọ̀lọpọ̀ ọdún.',
    },
    body: {
      en: 'The Asa festival is one of Ikorodu\'s most distinctive cultural celebrations, featuring iconic stilt-walkers, traditional music, and chieftaincy displays. Organized under royal approval, all indigenes and visitors are invited to participate.',
      yo: 'Àjọyọ̀ Asa jẹ́ ọ̀kan nínú àwọn ayẹyè pàtàkì ní Ikorodu, pẹ̀lú mọ̀gún, orin ìbílẹ̀, àti àfihàn ìjòyè. Gbogbo ènìyàn ni a sì pè láti darapọ̀.',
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
      en: 'Ikorodu Development Union Diaspora Fund Reaches ₦50 Million Milestone',
      yo: 'Dídún Egbe Ikorodu Lókè Èré Dé Mílíọ̀nù Naira Marún',
    },
    excerpt: {
      en: 'The development union has announced that contributions from diaspora members have surpassed fifty million naira for local infrastructure.',
      yo: 'Egbe àgbàlàgbe ti sọ pé owó láti ọ̀dọ̀ àwọn Ikorodu lókè èré ti ju mílíọ̀nù naira marún lọ, láti ṣe ìránṣẹ́ ìmọ̀ àti ìlera.',
    },
    body: {
      en: 'The Ikorodu Development Union has announced a major milestone in its diaspora fundraising campaign. Contributions have surpassed fifty million naira, directed toward school upgrades, a community health clinic, and solar borehole projects serving Aga, Ebute, and Ipakodo.',
      yo: 'Egbe Àgbàlàgbe Ikorodu ti sọ ìlọ́po pàtàkì nínú ìpolongo owó ti àwọn lókè èré. Owó ti ju mílíọ̀nù naira marún lọ fún ìyípadà ilé-ìwé, ilé-ìlera, àti iṣẹ́ omi.',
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
      en: 'EMERGENCY NOTICE: Community Security Watch & Traffic Rerouting at Ayangburen Palace Square',
      yo: 'ÌKÉDE PÀTÀKÌ: Ààbò Àgbègbè & Ìyípadà Ọ̀nà ní Agbo Ayangburen',
    },
    excerpt: {
      en: 'Joint security directive issued by the Olisa of Ikorodu regarding night patrols and traffic diversions around the royal precinct during festival preparations.',
      yo: 'Ìkéde ààbò láti ọ̀dọ̀ Olisa ti Ikorodu lórí àṣẹ ààbò òru àti ìyípadà ọ̀nà ní agbo ọba.',
    },
    body: {
      en: 'In collaboration with traditional quarter guards and local security agencies, the Palace Security Committee hereby issues an urgent safety notice. Enhanced night watch patrols will operate across Aga, Isele, and Ebute quarters between 10:00 PM and 5:00 AM. Vehicular access through Ayangburen Palace Square will be rerouted via Ayangburen Road during peak festival hours. All residents are urged to carry valid identification.',
      yo: 'Ní ìbáṣepọ̀ pẹ̀lú àwọn aláàbò àdúgbò, Ìgbìmọ̀ Ààbò Ilé Ọba kédè ìkéde pàtàkì. Àwọn aláàbò òru yóò wà ní Aga, Isele, àti Ebute láàrin wákàti kẹwàá alẹ́ sí aago márùn-ún àárọ̀. Ọ̀nà Ayangburen yóò ní ìyípadà. Gbogbo ènìyàn ni ó nílò láti gbé ìpinnu ìdánimọ̀ dání.',
    },
    author: 'Olisa of Ikorodu / Palace Security',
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
        title: 'EMERGENCY NOTICE: Community Security Watch & Traffic Rerouting at Ayangburen Palace Square',
        smsSent: true,
        emailSent: true,
        smsCount: 1450,
        emailCount: 3200,
        sentAt: '2026-10-24T08:30:00.000Z',
        sentBy: 'Olisa of Ikorodu',
      },
    ],
  },
  {
    id: 'n5',
    category: 'emergency',
    title: {
      en: 'URGENT: Water Pipeline Upgrade Notice in Ebute Quarter',
      yo: 'PÀTÀKÌ: Ìdákúróko Omi ní Àdúgbò Ebute',
    },
    excerpt: {
      en: 'Due to scheduled repairs on the solar water system, water distribution to Ebute and Ipakodo will be interrupted for 24 hours.',
      yo: 'Nípàtàkì iṣẹ́ ìyípadà lórí omi, omi ní àdúgbò Ebute yóò dákú fún wákàti 24.',
    },
    body: {
      en: 'The development union has informed us that the main solar borehole station serving Ebute quarter and adjoining areas will be shut down for routine servicing. Full water supply will resume within 24 hours.',
      yo: 'Egbe àgbàlàgbe ti sọ pé omi solar ti Ebute yóò dákú fún ìtúnṣe. Omi yóò padà ní wákàti 24.',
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
        title: 'URGENT: Water Pipeline Upgrade Notice in Ebute Quarter',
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
      en: 'A proposal for a 3-week skill acquisition workshop hosted at Aga Youth Center.',
      yo: 'Àbá fún ẹ̀kọ́ ọ̀sẹ̀ mẹ́ta lórí ọnà ìlẹ̀kẹ̀ ní Aga.',
    },
    body: {
      en: 'This workshop proposal aims to train 50 young indigenes in traditional crown and necklace beadwork under master artisans.',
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
      yo: 'A fi ránṣẹ́ láti ọ̀dọ̀ Ìgbìmọ̀ Àṣà fún ìfọwọ́sí ọ́fíìsì Ayangburen.',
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
    title: { en: 'Odun Oga Festival Grand Opening 2026', yo: 'Àjọyọ̀ Odun Oga 2026' },
    description: {
      en: 'The grandest annual festival in Ikorodu celebrating the founding ancestor Oga, royal blessings, and community unity.',
      yo: 'Àjọyọ̀ ńlá ọdún ní Ikorodu láti ṣayẹyè Oga, ìre ọba, àti ìṣọ̀kan.',
    },
    date: '2026-11-10',
    time: { en: '10:00 AM WAT', yo: '10:00 AM WAT' },
    location: { en: 'Ayangburen Palace Grounds, Ikorodu', yo: 'Ẹ̀bá Ilé Ayangburen, Ikorodu' },
    category: { en: 'Festival', yo: 'Àjọyọ̀' },
    categoryKey: 'festival',
    image: 'https://images.pexels.com/photos/39638667/pexels-photo-39638667.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 3200,
    capacity: 12000,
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
    title: { en: 'Quarter Chiefs Monthly Assembly', yo: 'Ìpàdé Osú Àwọn Ìjòyè Ikorodu' },
    description: {
      en: 'Regular governance assembly of all traditional quarter chiefs chaired by the Olisa of Ikorodu.',
      yo: 'Ìpàdé ìṣàkóso ìjòyè àdúgbò Ikorodu tí Olisa ń darí.',
    },
    date: '2026-11-18',
    time: { en: '2:00 PM WAT', yo: '2:00 PM WAT' },
    location: { en: 'Ayangburen Palace Council Hall', yo: 'Ilé Ìpàdé Ọba Ayangburen' },
    category: { en: 'Meeting', yo: 'Ìpàdé' },
    categoryKey: 'meeting',
    image: 'https://images.pexels.com/photos/30253020/pexels-photo-30253020.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 18,
    capacity: 25,
    free: true,
    rsvpEnabled: true,
    status: 'published',
    rsvps: {},
  },
  {
    id: 'e3',
    title: { en: 'Annual Asa Cultural Festival & Stilt Pageant', yo: 'Àjọyọ̀ Asa & Mọ̀gún' },
    description: {
      en: 'Sacred stilt masquerade pageant honoring ancestral tradition and cultural arts in Ikorodu.',
      yo: 'Ayẹyẹ mọ̀gún Asa àti orin ìbílẹ̀ ní Ikorodu.',
    },
    date: '2026-12-05',
    time: { en: '9:00 AM WAT', yo: '9:00 AM WAT' },
    location: { en: 'Ikorodu Town Hall Complex, Aga', yo: 'Ikorodu Town Hall, Aga' },
    category: { en: 'Festival', yo: 'Àjọyọ̀' },
    categoryKey: 'festival',
    image: 'https://images.pexels.com/photos/31777375/pexels-photo-31777375.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 2500,
    capacity: 10000,
    free: true,
    rsvpEnabled: true,
    status: 'published',
    rsvps: {},
  },
];

export const initialChiefs: ChiefExt[] = [
  {
    id: 'c1',
    name: { en: 'Chief Tajudeen Odofin', yo: 'Ìjòyè Tajudeen Odofin' },
    title: { en: 'Olisa of Ikorodu', yo: 'Olisa ti Ikorodu' },
    quarter: { en: 'Aga Quarter', yo: 'Àdúgbò Aga' },
    order: 1,
    image: 'https://images.pexels.com/photos/31876668/pexels-photo-31876668.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    bio: {
      en: 'The Olisa of Ikorodu is the prime minister and head of the kingmakers in the traditional palace hierarchy, responsible for advising the Ayangburen on governance and royal decrees.',
      yo: 'Olisa ti Ikorodu ni olórí ìjòyè àti alámọ̀ràn àgbà fún Oba Ayangburen lórí ìṣàkóso àti àṣà.',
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
    title: { en: 'Aro of Ikorodu', yo: 'Aro ti Ikorodu' },
    quarter: { en: 'Isele Quarter', yo: 'Àdúgbò Isele' },
    order: 2,
    image: 'https://images.pexels.com/photos/31779717/pexels-photo-31779717.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    bio: {
      en: 'The Aro of Ikorodu is a principal kingmaker and traditional defense coordinator, holding ancestral custodianship over civic security.',
      yo: 'Aro ti Ikorodu ni ọ̀kan nínú àwọn ìjòyè pàtàkì tí ó ń ṣàkóso ààbò àti àṣà àgbègbè.',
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
    title: { en: 'Solomade of Ikorodu', yo: 'Solomade ti Ikorodu' },
    quarter: { en: 'Ejina Quarter', yo: 'Àdúgbò Ejina' },
    order: 3,
    image: 'https://images.pexels.com/photos/38635880/pexels-photo-38635880.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    bio: {
      en: 'The Solomade of Ikorodu is a key judicial adviser in the traditional cabinet, arbitrating land and chieftaincy disputes.',
      yo: 'Solomade ni alámọ̀ràn lórí ẹ̀tọ̀, ilẹ̀, àti oyè nínú ìgbìmọ̀ ọba.',
    },
    responsibilities: {
      en: 'Judicial arbitration; quarter representative in royal court; land dispute resolution.',
      yo: 'Ìyọ́ ìjà àti ẹ̀tọ̀ ilẹ̀; aṣojú àdúgbò ní ilé ọba.',
    },
    status: 'published',
  },
];
