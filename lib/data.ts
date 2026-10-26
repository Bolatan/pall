export const siteConfig = {
  name: 'Ile-Ife Platform',
  url: 'https://ileife.ng',
  email: 'palace@ileife.ng',
  phone: '+234 800 000 0000',
  whatsapp: '+234 800 000 0000',
};

export type Bilingual = { en: string; yo: string };

export type NavLink = { href: string; key: string };

export const navLinks: NavLink[] = [
  { href: '/', key: 'nav.home' },
  { href: '/palace', key: 'nav.palace' },
  { href: '/community', key: 'nav.community' },
  { href: '/chiefs', key: 'nav.chiefs' },
  { href: '/heritage', key: 'nav.heritage' },
  { href: '/roles', key: 'nav.roles' },
  { href: '/contact', key: 'nav.contact' },
];

export const quickLinks = [
  { href: '/palace', icon: 'Crown', titleKey: 'home.quicklinks.palace', descKey: 'home.quicklinks.palace.desc' },
  { href: '/community', icon: 'Newspaper', titleKey: 'home.quicklinks.community', descKey: 'home.quicklinks.community.desc' },
  { href: '/heritage', icon: 'BookOpen', titleKey: 'home.quicklinks.heritage', descKey: 'home.quicklinks.heritage.desc' },
  { href: '/development', icon: 'HandHeart', titleKey: 'home.quicklinks.development', descKey: 'home.quicklinks.development.desc' },
  { href: '/marketplace', icon: 'ShoppingBag', titleKey: 'home.quicklinks.marketplace', descKey: 'home.quicklinks.marketplace.desc' },
] as const;

export type ContentStatus = 'draft' | 'in_review' | 'published';

export type BroadcastType = 'sms' | 'email' | 'both' | 'none';

export type NewsItem = {
  id: string;
  category: 'announcement' | 'event' | 'festival' | 'community' | 'development' | 'security';
  title: Bilingual;
  excerpt: Bilingual;
  body: Bilingual;
  author: string;
  date: string;
  image: string;
  urgent?: boolean;
  status?: ContentStatus;
  broadcastSent?: BroadcastType;
  broadcastTime?: string;
  broadcastRecipientsCount?: number;
};

export const newsItems: NewsItem[] = [
  {
    id: 'n1',
    category: 'announcement',
    title: {
      en: 'Ooni Announces Date for 2026 Olojo Festival',
      yo: 'Ooni Ṣàkíyèsí Ọjọ́ Àjọyọ̀ Olojo 2026',
    },
    excerpt: {
      en: 'His Imperial Majesty has officially announced that this year\'s Olojo festival will commence on the 14th of October, celebrating the dawn of a new dawn.',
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
      en: 'The Ile-Ife Development Union has announced a major milestone in its diaspora fundraising campaign. Contributions have now surpassed fifty million naira, with funds directed toward school renovations, a community health centre, and a borehole project serving three quarters. The union has published a full transparency report showing budget versus spend for each project.',
      yo: 'Egbe Àgbàlàgbe Ilẹ̀ Ifẹ̀ ti sọ ìlọ́po pàtàkì nínú ìpolongo owó ti àwọn lókè èré. Owó ti ju mílíọ̀nù naira marún lọ, pẹ̀lú owó sí ìyípadà ilé-ìwé, ilé-ìlera, àti iṣẹ́ omi.',
    },
    author: 'Development Union',
    date: '2026-10-15',
    image: 'https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    urgent: false,
  },
  {
    id: 'n4',
    category: 'community',
    title: {
      en: 'Community Health Outreach Programme Launches Next Month',
      yo: 'Ètò Ìlera Àgbègbè Bẹ̀rẹ̀ Oṣù Tó ń Bọ̀',
    },
    excerpt: {
      en: 'A free health screening programme will be available across all quarters of Ile-Ife, supported by the development union and local volunteers.',
      yo: 'Ètò ìyẹ̀wú ìlera làìsanwo yóò wà káàkiri gbogbo àdúgbò Ilẹ̀ Ifẹ̀, pẹ̀lú ìtìlẹ́yìn egbe àgbàlàgbe àti àwọn alábápamọ́.',
    },
    body: {
      en: 'The Ile-Ife Development Union, in partnership with the Ife Central Health Centre, is launching a free community health screening programme next month. The programme will provide blood pressure checks, diabetes screening, and basic consultations across all thirteen quarters. Volunteers are welcome to register at the union office.',
      yo: 'Egbe Àgbàlàgbe Ilẹ̀ Ifẹ̀, pẹ̀lú ìbáṣepọ̀ Ilé-ìlera Àárín Ifẹ̀, ń bẹ̀rẹ̀ ètò ìyẹ̀wú ìlera láìsanwo oṣù tó ń bọ̀. Ètò náà yóò pèsè yíyẹ̀wò ẹ̀jẹ̀ àti àjẹ̀sára káàkiri àdúgbò mẹ́tàlá.',
    },
    author: 'Community Office',
    date: '2026-10-12',
    image: 'https://images.pexels.com/photos/37118594/pexels-photo-37118594.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    urgent: false,
  },
  {
    id: 'n5',
    category: 'announcement',
    title: {
      en: 'URGENT: Water Supply Disruption in Moore Quarter',
      yo: 'PÀTÀKÌ: Ìdákúróko Omí ní Àdúgbò Moore',
    },
    excerpt: {
      en: 'Due to ongoing repairs to the main borehole, water supply to Moore and adjoining quarters will be disrupted for 48 hours.',
      yo: 'Nípàtàkì iṣẹ́ ìyípadà lórí omi, omí ní àdúgbò Moore yóò dákú fún wákàti méjìlélọ́gọ́rin.',
    },
    body: {
      en: 'The development union has informed us that the main borehole serving Moore quarter and adjoining areas will be temporarily shut down for repairs. Water supply is expected to resume within 48 hours. Water tankers will be stationed at three points in the affected area. We apologise for the inconvenience.',
      yo: 'Egbe àgbàlàgbe ti sọ pé omi ńlá náà tí ń ṣe àdúgbò Moore yóò dákú fún ìyípadà. Omí yóò padà ní wákàti méjìlélọ́gọ́rin. Awọ́ omi yóò wà ní àyè mẹ́ta.',
    },
    author: 'Development Union',
    date: '2026-10-22',
    image: 'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    urgent: true,
    status: 'published',
    broadcastSent: 'sms',
    broadcastTime: '2026-10-22 08:30',
    broadcastRecipientsCount: 1420,
  },
  {
    id: 'n7',
    category: 'security',
    title: {
      en: 'EMERGENCY: Security Advisory & Night Patrol Guidance',
      yo: 'PÀTÀKÌ ÀÀBÒ: Ìmọ̀ràn Ààbò àti Ìṣọ́ Òru',
    },
    excerpt: {
      en: 'High Chief Jagun of Ife issues urgent security advisory for Iremo and Enuwa quarters regarding late-night movements during festival preparations.',
      yo: 'Ìjòyè Jagun ń ṣe ìkéde ààbò pàtàkì fún àdúgbò Iremo àti Enuwa lórí ìrìn-àjò òru.',
    },
    body: {
      en: 'In light of upcoming cultural ceremonies, the traditional security council advised all residents in Iremo and Enuwa quarters to adhere to recommended community movement hours. Security posts and local vigilant groups will maintain heightened vigilance. Emergency response contact numbers: 0800-PALACE-SEC.',
      yo: 'Nítorí àwọn ayẹyẹ àṣà tí ó ń bọ̀, ìgbìmọ̀ ààbò ń gba gbogbo àwọn onígbé nímọ̀ràn láti tẹ̀lé àwọn wákàti ìrìn-àjò. Awọn olùṣọ́ ààbò yóò wà ní àyè.',
    },
    author: 'Chief Jagun of Ife / Palace Security',
    date: '2026-10-24',
    image: 'https://images.pexels.com/photos/31779717/pexels-photo-31779717.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    urgent: true,
    status: 'published',
    broadcastSent: 'both',
    broadcastTime: '2026-10-24 10:15',
    broadcastRecipientsCount: 3850,
  },
  {
    id: 'n8',
    category: 'announcement',
    title: {
      en: '[DRAFT] Proposed Quarters Cleanliness Drive Schedule',
      yo: '[ÌṢẸ́] Àtòjọ Ìfọ̀ mọ́ Àdúgbò',
    },
    excerpt: {
      en: 'Draft plan for monthly community environmental sanitation across all 13 quarters.',
      yo: 'Àtòjọ ìṣẹ́ fún ìfọ̀ mọ́ àdúgbò mẹ́tàlá.',
    },
    body: {
      en: 'This document is currently undergoing draft review by union officers and quarter chiefs prior to official publication and scheduling.',
      yo: 'Ẹ̀yà yìí ń lọ níbẹ̀rẹ̀ ayẹ̀wò pẹ̀lú àwọn ìjòyè àdúgbò.',
    },
    author: 'Content Editor Desk',
    date: '2026-10-25',
    image: 'https://images.pexels.com/photos/31890403/pexels-photo-31890403.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    urgent: false,
    status: 'draft',
  },
  {
    id: 'n9',
    category: 'development',
    title: {
      en: '[IN REVIEW] Healthcare Centre Equipment Allocation Report',
      yo: '[ÀYẸ̀WÒ] Àtòjọ Owó àti Eto Ilé-Ìlera',
    },
    excerpt: {
      en: 'Pending Palace Admin review for medical equipment distribution in Ife East.',
      yo: 'Ìròyìn ń dúró de ìfọwọ́sí Aláṣẹ Ilé Ooni.',
    },
    body: {
      en: 'Comprehensive report detailed by the Development Union detailing equipment procurement for three health clinics.',
      yo: 'Ìròyìn kíkún lórí àwọn ẹ̀rọ ilé-ìlera tí a ra.',
    },
    author: 'Development Union Treasury',
    date: '2026-10-25',
    image: 'https://images.pexels.com/photos/37118594/pexels-photo-37118594.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    urgent: false,
    status: 'in_review',
  },
  {
    id: 'n6',
    category: 'community',
    title: {
      en: 'New Youth Skill Acquisition Centre Opens in Iremo',
      yo: 'Sẹ́ńtà Ọgbọ́n Ọdọ́ Tuntun Sí ní Iremo',
    },
    excerpt: {
      en: 'A new skills training centre offering courses in tailoring, beadwork, and digital skills has opened its doors to young people.',
      yo: 'Sẹ́ńtà ẹ̀kọ́ ọgbọ́n tuntun tí ń pèsè ìmọ̀ ìṣẹ́ àti àwọn ìmọ̀ díjí ti sí ìlẹ̀kùn fún àwọn ọdọ́.',
    },
    body: {
      en: 'The palace, in collaboration with the development union, has opened a new youth skill acquisition centre in the Iremo quarter. The centre offers free training in tailoring, beadwork, adire making, and basic digital skills. Registration is open to all young residents aged 16 to 30. The first cohort begins next month.',
      yo: 'Ọba, pẹ̀lú ìbáṣepọ̀ egbe àgbàlàgbe, ti sí sẹ́ńtà ẹ̀kọ́ ọgbọ́n tuntun ní àdúgbò Iremo. Sẹ́ńtà náà ń pèsè ẹ̀kọ́ láìsanwo ní ìṣẹ́ aṣọ, ìlẹ̀kẹ̀, adire, àti ìmọ̀ díjí.',
    },
    author: 'Palace Media Office',
    date: '2026-10-08',
    image: 'https://images.pexels.com/photos/32405947/pexels-photo-32405947.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    urgent: false,
  },
];

export type RSVPRecord = {
  id: string;
  eventId: string;
  name: string;
  emailOrPhone: string;
  guests: number;
  timestamp: string;
};

export type EventItem = {
  id: string;
  title: Bilingual;
  date: string;
  time: Bilingual;
  location: Bilingual;
  category: Bilingual;
  eventType?: 'festival' | 'meeting' | 'funeral' | 'ceremony' | 'community' | 'workshop';
  image: string;
  attending: number;
  capacity?: number;
  free: boolean;
  rsvpEnabled?: boolean;
  status?: ContentStatus;
};

export const eventItems: EventItem[] = [
  {
    id: 'e1',
    title: { en: 'Olojo Festival 2026', yo: 'Àjọyọ̀ Olojo 2026' },
    date: '2026-10-26',
    time: { en: '10:00 AM', yo: '10:00 AM' },
    location: { en: 'Ooni\'s Palace, Enuwa', yo: 'Ilé Ooni, Enuwa' },
    category: { en: 'Festival', yo: 'Àjọyọ̀' },
    eventType: 'festival',
    image: 'https://images.pexels.com/photos/39638667/pexels-photo-39638667.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 2400,
    capacity: 10000,
    free: true,
    rsvpEnabled: true,
    status: 'published',
  },
  {
    id: 'e2',
    title: { en: 'Quarter Chiefs Monthly Meeting', yo: 'Ìpàdé Osú Àwọn Ìjòyè Àdúgbò' },
    date: '2026-10-30',
    time: { en: '2:00 PM', yo: '2:00 PM' },
    location: { en: 'Palace Council Hall', yo: 'Ilé Ìpàdé Ọba' },
    category: { en: 'Meeting', yo: 'Ìpàdé' },
    eventType: 'meeting',
    image: 'https://images.pexels.com/photos/30253020/pexels-photo-30253020.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 13,
    capacity: 13,
    free: true,
    rsvpEnabled: true,
    status: 'published',
  },
  {
    id: 'e3',
    title: { en: 'Community Town Hall', yo: 'Ìpàdé Àgbègbè' },
    date: '2026-11-05',
    time: { en: '4:00 PM', yo: '4:00 PM' },
    location: { en: 'Iremo Square', yo: 'Àgọ́nlẹ̀ Iremo' },
    category: { en: 'Community', yo: 'Àgbègbè' },
    eventType: 'community',
    image: 'https://images.pexels.com/photos/31890403/pexels-photo-31890403.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 120,
    capacity: 250,
    free: true,
    rsvpEnabled: true,
    status: 'published',
  },
  {
    id: 'e4',
    title: { en: 'Edi Festival Ceremony', yo: 'Àjọyọ̀ Edi' },
    date: '2026-11-15',
    time: { en: '6:00 AM', yo: '6:00 AM' },
    location: { en: 'Ooni\'s Palace', yo: 'Ilé Ooni' },
    category: { en: 'Festival', yo: 'Àjọyọ̀' },
    eventType: 'ceremony',
    image: 'https://images.pexels.com/photos/31777375/pexels-photo-31777375.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 1800,
    capacity: 8000,
    free: true,
    rsvpEnabled: true,
    status: 'published',
  },
  {
    id: 'e5',
    title: { en: 'Heritage Preservation Workshop', yo: 'Àpéjọ̀ Ìdàpọ̀ Àṣà' },
    date: '2026-11-22',
    time: { en: '11:00 AM', yo: '11:00 AM' },
    location: { en: 'Cultural Centre, Ile-Ife', yo: 'Sẹ́ńtà Àṣà, Ilẹ̀ Ifẹ̀' },
    category: { en: 'Workshop', yo: 'Àpéjọ̀' },
    eventType: 'workshop',
    image: 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 45,
    capacity: 60,
    free: true,
    rsvpEnabled: true,
    status: 'published',
  },
  {
    id: 'e6',
    title: { en: 'Memorial Rite & Funeral Commemoration Ceremonies', yo: 'Àsìkò Ìgbéyàwó àti Ìsìnkú' },
    date: '2026-12-02',
    time: { en: '1:00 PM', yo: '1:00 PM' },
    location: { en: 'Enuwa Royal Grounds', yo: 'Ilẹ̀ Enuwa' },
    category: { en: 'Funeral / Ceremony', yo: 'Àyẹyẹ Ìsìnkú' },
    eventType: 'funeral',
    image: 'https://images.pexels.com/photos/30253020/pexels-photo-30253020.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 320,
    capacity: 500,
    free: true,
    rsvpEnabled: true,
    status: 'published',
  },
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

export const chiefs: Chief[] = [
  {
    id: 'c1',
    name: { en: 'Chief Olayinka Adewoyin', yo: 'Ìjòyè Olayinka Adewoyin' },
    title: { en: 'Lowa of Ife', yo: 'Lowa Ilẹ̀ Ifẹ̀' },
    quarter: { en: 'Iremo', yo: 'Iremo' },
    order: 1,
    image: 'https://images.pexels.com/photos/31876668/pexels-photo-31876668.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    bio: {
      en: 'The Lowa of Ife is one of the most senior chiefs in the palace hierarchy, responsible for advising the Ooni on matters of governance and tradition. Chief Adewoyin has served in this role for over two decades.',
      yo: 'Lowa jẹ́ ọ̀kan nínú àwọn ìjòyè pàtàkì jùlọ, ó ń ṣàmúlò ìmọ̀ràn fún Ooni lórí ìjọba àti àṣà.',
    },
    responsibilities: {
      en: 'Senior palace adviser; oversees protocol and ceremonial arrangements.',
      yo: 'Alámọ̀ràn ọba; nọ́mọ̀ ìpìlẹ̀ àti àṣà.',
    },
  },
  {
    id: 'c2',
    name: { en: 'Chief Modupe Olanrewaju', yo: 'Ìjòyè Modupe Olanrewaju' },
    title: { en: 'Jagun of Ife', yo: 'Jagun Ilẹ̀ Ifẹ̀' },
    quarter: { en: 'Moore', yo: 'Moore' },
    order: 2,
    image: 'https://images.pexels.com/photos/31779717/pexels-photo-31779717.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    bio: {
      en: 'The Jagun of Ife is the traditional war chief, a title of great historical significance. Today, the role focuses on security coordination and community safety.',
      yo: 'Jagun ni olórí ogun àtijọ́, oyè pàtàkì nínú ìtàn. Lónìí, ipò náà dálé lórí ààbò àgbègbè.',
    },
    responsibilities: {
      en: 'Community security; festival safety coordination.',
      yo: 'Ààbò àgbègbè; ààbò àjọyọ̀.',
    },
  },
  {
    id: 'c3',
    name: { en: 'Chief Saheed Fagbenle', yo: 'Ìjòyè Saheed Fagbenle' },
    title: { en: 'Obalufe of Ile-Ife', yo: 'Obalufe Ilẹ̀ Ifẹ̀' },
    quarter: { en: 'Iremo', yo: 'Iremo' },
    order: 3,
    image: 'https://images.pexels.com/photos/38635880/pexels-photo-38635880.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    bio: {
      en: 'The Obalufe is a key figure in the palace administration, responsible for the spiritual and cultural rites associated with the Ooni\'s household and the palace grounds.',
      yo: 'Obalufe ni ẹni pàtàkì nínú ìṣàkóso ọba, ó ń ṣàmúlò ìṣẹ̀ ẹ̀mí àti àṣà ohùn ọba.',
    },
    responsibilities: {
      en: 'Palace rites; spiritual custodian of palace traditions.',
      yo: 'Ìṣẹ̀ ọba; alùṣọ́ àṣà ọba.',
    },
  },
  {
    id: 'c4',
    name: { en: 'Chief Abiodun Oyediran', yo: 'Ìjòyè Abiodun Oyediran' },
    title: { en: 'Ladin Ooni', yo: 'Ladin Ooni' },
    quarter: { en: 'Okerewe', yo: 'Okerewe' },
    order: 4,
    image: 'https://images.pexels.com/photos/31876668/pexels-photo-31876668.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    bio: {
      en: 'The Ladin Ooni serves as a close aide to the Ooni, managing daily palace affairs and coordinating communications between the palace and the community.',
      yo: 'Ladin Ooni jẹ́ alábàáṣepọ̀ Ooni, ó ń ṣàkóso ohùn ọba àti ìbáṣepọ̀ àgbègbè.',
    },
    responsibilities: {
      en: 'Palace administration; community liaison.',
      yo: 'Ìṣàkóso ọba; alájàṣepọ̀ àgbègbè.',
    },
  },
  {
    id: 'c5',
    name: { en: 'Chief Folake Adesina', yo: 'Ìjòyè Folake Adesina' },
    title: { en: 'Erelu Ooni', yo: 'Erelu Ooni' },
    quarter: { en: 'Ilode', yo: 'Ilode' },
    order: 5,
    image: 'https://images.pexels.com/photos/30879257/pexels-photo-30879257.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    bio: {
      en: 'The Erelu Ooni is the most senior female chief, responsible for women\'s affairs, cultural education, and the preservation of women\'s traditions within the palace and the community.',
      yo: 'Erelu Ooni ni obìnrin ìjòyè pàtàkì jùlọ, ó ń ṣàmúlò ohùn obìnrin àti àṣà.',
    },
    responsibilities: {
      en: 'Women\'s affairs; cultural education; heritage preservation.',
      yo: 'Ohùn obìnrin; ẹ̀kọ́ àṣà; ìdàpọ̀ àṣà.',
    },
  },
  {
    id: 'c6',
    name: { en: 'Chief Tunde Olubunmi', yo: 'Ìjòyè Tunde Olubunmi' },
    title: { en: 'Sanmori of Ife', yo: 'Sanmori Ilẹ̀ Ifẹ̀' },
    quarter: { en: 'Egbedi', yo: 'Egbedi' },
    order: 6,
    image: 'https://images.pexels.com/photos/31779717/pexels-photo-31779717.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    bio: {
      en: 'The Sanmori of Ife plays an important role in land matters and community dispute resolution, serving as a bridge between the palace and the families of Ile-Ife.',
      yo: 'Sanmori ń ṣe iṣẹ́ pàtàkì lórí ilẹ̀ àti ìyọ́ ìjà, ó ń ṣe àjọṣepọ̀ láàrin ọba àti àwọn ìdílé.',
    },
    responsibilities: {
      en: 'Land matters; dispute resolution; family liaison.',
      yo: 'Ilẹ̀; ìyọ́ ìjà; alájàṣepọ̀ ìdílé.',
    },
  },
  {
    id: 'c7',
    name: { en: 'Chief Rasaq Ogunleye', yo: 'Ìjòyè Rasaq Ogunleye' },
    title: { en: 'Asa of Ife', yo: 'Asa Ilẹ̀ Ifẹ̀' },
    quarter: { en: 'Modakeke', yo: 'Modakeke' },
    order: 7,
    image: 'https://images.pexels.com/photos/31876668/pexels-photo-31876668.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    bio: {
      en: 'The Asa of Ife is responsible for cultural preservation, overseeing festivals, and ensuring the continuity of the oral and performing arts traditions of Ile-Ife.',
      yo: 'Asa ń ṣe ìdàpọ̀ àṣà, nọ́mọ̀ àjọyọ̀ àti àṣà ọnà.',
    },
    responsibilities: {
      en: 'Cultural preservation; festival oversight; arts coordination.',
      yo: 'Ìdàpọ̀ àṣà; nọ́mọ̀ àjọyọ̀; ọnà.',
    },
  },
  {
    id: 'c8',
    name: { en: 'Chief Olamide Bakare', yo: 'Ìjòyè Olamide Bakare' },
    title: { en: 'Jigan of Ife', yo: 'Jigan Ilẹ̀ Ifẹ̀' },
    quarter: { en: 'Igbodigo', yo: 'Igbodigo' },
    order: 8,
    image: 'https://images.pexels.com/photos/30879257/pexels-photo-30879257.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    bio: {
      en: 'The Jigan of Ife is a respected elder chief who assists in the administration of the quarters and the coordination of community development projects.',
      yo: 'Jigan jẹ́ ìjòyè àgbà, ó ń ṣàràwádì ìṣàkóso àdúgbò àti iṣẹ́ ìdàgbà.',
    },
    responsibilities: {
      en: 'Quarter administration; development projects.',
      yo: 'Ìṣàkóso àdúgbò; iṣẹ́ ìdàgbà.',
    },
  },
];

export type HeritageItem = {
  id: string;
  type: Bilingual;
  title: Bilingual;
  description: Bilingual;
  contributor: string;
  language: Bilingual;
  clan: Bilingual;
  date: string;
  image: string;
  access: 'public' | 'members' | 'restricted';
};

export const heritageItems: HeritageItem[] = [
  {
    id: 'h1',
    type: { en: 'Oriki', yo: 'Oríkì' },
    title: { en: 'Oriki of Oduduwa', yo: 'Oríkì Odùduwà' },
    description: {
      en: 'The praise name of Oduduwa, progenitor of the Yoruba people, recited to honour the founder of the nation.',
      yo: 'Oríkì Odùduwà, baba Yorùbá, tí a ń kọ́ láti bọ́wọ̀ fún ìdásílẹ̀ Yorùbá.',
    },
    contributor: 'Baba Onifade Awoyemi',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Royal Lineage', yo: 'Ìran Ọba' },
    date: '2024-03-15',
    image: 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'public',
  },
  {
    id: 'h2',
    type: { en: 'Proverb', yo: 'Òwe' },
    title: { en: 'Omo ti o ba se ise omo ni', yo: 'Omo tí ó bá ṣe iṣẹ́ ọmọ ni' },
    description: {
      en: 'A child who does good work is truly a child. A Yoruba proverb about the value of responsibility and good character.',
      yo: 'Omo tí ó bá ṣe iṣẹ́ ọmọ ni ọmọ. Òwe Yorùbá lórí iye ìṣẹ́ àti ọmọlúàbí.',
    },
    contributor: 'Iya Aduke Oyeniran',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Iremo Quarter', yo: 'Àdúgbò Iremo' },
    date: '2024-06-20',
    image: 'https://images.pexels.com/photos/30879264/pexels-photo-30879264.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'public',
  },
  {
    id: 'h3',
    type: { en: 'Story', yo: 'Ìtàn' },
    title: { en: 'The Creation at Ife', yo: 'Ìdásílẹ̀ Ayé ní Ifẹ̀' },
    description: {
      en: 'The sacred creation story of how Olodumare sent Oduduwa to create the world at Ile-Ife, the cradle of Yoruba civilisation.',
      yo: 'Ìtàn mímọ́ bí Olódùmarè ṣe rán Odùduwà láti dá ayé ní Ilẹ̀ Ifẹ̀.',
    },
    contributor: 'Baba Ifa Aribidesi',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Royal Lineage', yo: 'Ìran Ọba' },
    date: '2024-01-10',
    image: 'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'public',
  },
  {
    id: 'h4',
    type: { en: 'Festival', yo: 'Àjọyọ̀' },
    title: { en: 'Olojo Festival Documentation', yo: 'Ìdásílẹ̀ Àjọyọ̀ Olojo' },
    description: {
      en: 'A comprehensive documentation of the Olojo festival, including the sacred Aare crown ceremony, the Ooni\'s seclusion, and the full order of events.',
      yo: 'Ìdásílẹ̀ kíkún ti àjọyọ̀ Olojo, pẹ̀lú adé Aare àti ìpamọ́ Ooni.',
    },
    contributor: 'Palace Media Office',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Royal Lineage', yo: 'Ìran Ọba' },
    date: '2024-10-20',
    image: 'https://images.pexels.com/photos/39638667/pexels-photo-39638667.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'members',
  },
  {
    id: 'h5',
    type: { en: 'Oriki', yo: 'Oríkì' },
    title: { en: 'Oriki of Ooni', yo: 'Oríkì Ooni' },
    description: {
      en: 'The praise name of the Ooni, recited during palace ceremonies and festivals to honour the spiritual head of the Yoruba people.',
      yo: 'Oríkì Ooni, tí a ń kọ́ ní àsìkò àjọyọ̀ láti bọ́wọ̀ fún olórí ẹ̀mí Yorùbá.',
    },
    contributor: 'Chief Modupe Olanrewaju',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Royal Lineage', yo: 'Ìran Ọba' },
    date: '2024-02-05',
    image: 'https://images.pexels.com/photos/31876668/pexels-photo-31876668.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'restricted',
  },
  {
    id: 'h6',
    type: { en: 'Proverb', yo: 'Òwe' },
    title: { en: 'Ile la wa, ni ile a nlo si', yo: 'Ilé là ń wá, ní ilé a ń lọ sí' },
    description: {
      en: 'We are from home, and to home we return. A Yoruba proverb about the enduring bond between a person and their roots.',
      yo: 'Ilé là ń wá, ní ilé a ń lọ sí. Òwe lórí ìbáṣepọ̀ ènìyàn àti orísun rẹ̀.',
    },
    contributor: 'Baba Kofoworola Salami',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Moore Quarter', yo: 'Àdúgbò Moore' },
    date: '2024-07-18',
    image: 'https://images.pexels.com/photos/31890403/pexels-photo-31890403.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'public',
  },
  {
    id: 'h7',
    type: { en: 'Story', yo: 'Ìtàn' },
    title: { en: 'The Moremi Legend', yo: 'Ìtàn Moremi' },
    description: {
      en: 'The heroic tale of Queen Moremi of Ile-Ife, who sacrificed to liberate her people from raiders, one of the most celebrated stories in Yoruba history.',
      yo: 'Ìtàn Ọba Binrín Moremi Ilẹ̀ Ifẹ̀, tí ó ṣẹ́ láti tú àwọn ènìyàn rẹ̀ sónù.',
    },
    contributor: 'Iya Folake Adesina',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Royal Lineage', yo: 'Ìran Ọba' },
    date: '2024-05-12',
    image: 'https://images.pexels.com/photos/31777375/pexels-photo-31777375.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'public',
  },
  {
    id: 'h8',
    type: { en: 'Festival', yo: 'Àjọyọ̀' },
    title: { en: 'Egungun Festival Traditions', yo: 'Àṣà Àjọyọ̀ Egungun' },
    description: {
      en: 'Documentation of the Egungun masquerade festival, its spiritual significance, the order of appearance, and the role of ancestral veneration in Yoruba culture.',
      yo: 'Ìdásílẹ̀ àjọyọ̀ Egungun, òye ẹ̀mí, ìbáṣepọ̀ àti ipò bábá ní àṣà Yorùbá.',
    },
    contributor: 'Baba Ifa Aribidesi',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Okerewe Quarter', yo: 'Àdúgbò Okerewe' },
    date: '2024-08-30',
    image: 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'members',
  },
  {
    id: 'h9',
    type: { en: 'Oriki', yo: 'Oríkì' },
    title: { en: 'Oriki for the Children of Ife', yo: 'Oríkì fún Àwọn Ọmọ Ifẹ̀' },
    description: {
      en: 'A collection of oriki specific to the families and children of Ile-Ife, preserving the praise traditions unique to the sacred city.',
      yo: 'Àkójọ́ oríkì fún àwọn ìdílé àti ọmọ Ilẹ̀ Ifẹ̀.',
    },
    contributor: 'Iya Aduke Oyeniran',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Iremo Quarter', yo: 'Àdúgbò Iremo' },
    date: '2024-04-22',
    image: 'https://images.pexels.com/photos/30253020/pexels-photo-30253020.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'public',
  },
];

export type LineageEntry = {
  order: number;
  name: string;
  reign: string;
  note?: string;
};

export const royalLineage: LineageEntry[] = [
  { order: 1, name: 'Oduduwa', reign: 'c. 500 CE', note: 'Progenitor of the Yoruba nation; descended from the heavens to create land at Ife.' },
  { order: 2, name: 'Ooni Obalufon Ogbogbodirin', reign: 'c. 600 CE', note: 'Son of Oduduwa; said to have reigned for an extraordinarily long time.' },
  { order: 3, name: 'Ooni Obalufon Alayemore', reign: 'c. 650 CE', note: 'Associated with the early development of Ife art and craft traditions.' },
  { order: 4, name: 'Ooni Obalufon II', reign: 'c. 700 CE', note: 'Commissioned some of the earliest known bronze castings in Ife.' },
  { order: 5, name: 'Ooni Lajamisan', reign: 'c. 1100 CE', note: 'Connected to the famous Ife terracotta and bronze heads.' },
  { order: 10, name: 'Ooni Sijuwade Adelekan Olubuse I', reign: '1890–1910' },
  { order: 20, name: 'Ooni Adesoji Aderemi', reign: '1930–1980', note: 'One of the longest-reigning Ooni; also served as Governor of Western Nigeria.' },
  { order: 35, name: 'Ooni Okunade Sijuwade Olubuse II', reign: '1980–2015', note: 'Reigned for 35 years; greatly expanded the global profile of the throne.' },
  { order: 38, name: 'Ooni Adeyeye Enitan Ogunwusi', reign: '2015–present', note: 'The 51st Ooni; known for youth empowerment and diaspora engagement.' },
];

export type Quarter = {
  name: Bilingual;
  chief: Bilingual;
};

export const quarters: Quarter[] = [
  { name: { en: 'Iremo', yo: 'Iremo' }, chief: { en: 'Lowa of Ife', yo: 'Lowa' } },
  { name: { en: 'Moore', yo: 'Moore' }, chief: { en: 'Jagun of Ife', yo: 'Jagun' } },
  { name: { en: 'Okerewe', yo: 'Okerewe' }, chief: { en: 'Ladin Ooni', yo: 'Ladin' } },
  { name: { en: 'Ilode', yo: 'Ilode' }, chief: { en: 'Erelu Ooni', yo: 'Erelu' } },
  { name: { en: 'Egbedi', yo: 'Egbedi' }, chief: { en: 'Sanmori of Ife', yo: 'Sanmori' } },
  { name: { en: 'Modakeke', yo: 'Modakeke' }, chief: { en: 'Asa of Ife', yo: 'Asa' } },
  { name: { en: 'Igbodigo', yo: 'Igbodigo' }, chief: { en: 'Jigan of Ife', yo: 'Jigan' } },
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
      en: 'Anyone browsing without an account.',
      yo: 'Ẹnikẹ́ni tí ó ń wo ilé ìkẹ́kọ̀ láìní àkọọ́lẹ̀.',
    },
    iconName: 'Globe',
    badgeColor: 'bg-slate-500/10 text-slate-700 border-slate-300 dark:text-slate-300',
    scope: { en: 'Public Platform & Read-Only Content', yo: 'Ilé Ìkẹ́kọ̀ Gbogbo Ènìyàn & Àwòrán Nìkan' },
    permissions: [
      { en: 'Browse public palace history, lineage, and quarter information', yo: 'Wo ìtàn ọba, ìran, àti àdúgbò' },
      { en: 'View public news, announcements, and upcoming community events', yo: 'Wo ìròyìn gbogbo ènìyàn àti àlejò àgbègbè' },
      { en: 'Access public cultural heritage items (oriki, proverbs, stories)', yo: 'Wo àwọn àṣà gbogbo ènìyàn (oríkì, òwe, ìtàn)' },
      { en: 'Submit audience requests to the Ooni\'s palace', yo: 'Fi ìbéèrè ìpàdé ránṣẹ́ sí ilé Ooni' },
      { en: 'Explore marketplace business listings and tour packages', yo: 'Wo àwọn ọjà àti ìrìn-àjò' },
    ],
    targetAudience: { en: 'General public, tourists, researchers, and prospective members', yo: 'Gbogbo ènìyàn, onírin-àjò, àti àwọn oníṣẹ́-ìwádìí' },
  },
  {
    id: 'member',
    role: { en: 'Member', yo: 'Ọmọ Ẹgbẹ́' },
    description: {
      en: 'Registered indigene or resident, at home or in the diaspora.',
      yo: 'Ọmọ bíbí tàbí onígbé tí ó forúkọ sílẹ̀, nílé tàbí lókè-èré.',
    },
    iconName: 'UserCheck',
    badgeColor: 'bg-emerald-500/10 text-emerald-700 border-emerald-300 dark:text-emerald-400',
    scope: { en: 'Member Portal, Heritage Vault & Dues Tracking', yo: 'Agbègbè Ọmọ Ẹgbẹ́, Àkójọ́ Àṣà & Owó Ọdún' },
    permissions: [
      { en: 'Access members-only heritage archive items and restricted historical documents', yo: 'Wo àwọn àṣà àti ìtàn ti ọmọ ẹgbẹ́ nìkan' },
      { en: 'Pay union dues and track personal contribution history', yo: 'San owó ọdún àti wo àtòjọ owó tí ó san' },
      { en: 'Vote in community polls and participate in development project feedback', yo: 'Dìbò nínú ìbéèrè àgbègbè àti fi ero ránṣẹ́' },
      { en: 'RSVP to restricted community events and town hall meetings', yo: 'Ṣàtẹ́jú àlejò àgbègbè àti ìpàdé' },
      { en: 'Receive official SMS and email updates from palace and union officers', yo: 'Gba ìkéde pàtàkì nípa SMS àti ìméèlì' },
    ],
    targetAudience: { en: 'Verified Ife indigenes, home residents, and global diaspora members', yo: 'Àwọn ọmọ bíbí Ilẹ̀ Ifẹ̀ nílé àti lókè-èré' },
  },
  {
    id: 'chief',
    role: { en: 'Chief', yo: 'Ìjòyè' },
    description: {
      en: 'Titled chief with a profile and limited publishing rights.',
      yo: 'Ìjòyè tí ó ní oyè pẹ̀lú àkọọ́lẹ̀ àti ẹ̀tọ̀ ìgbéjáde mọ́ni-mọ̀ni.',
    },
    iconName: 'Crown',
    badgeColor: 'bg-amber-500/10 text-amber-700 border-amber-300 dark:text-amber-400',
    scope: { en: 'Quarter Governance & Chiefs Portal', yo: 'Ìṣàkóso Àdúgbò & Àyè Àwọn Ìjòyè' },
    permissions: [
      { en: 'Maintain and update official chief profile, quarter details, and history', yo: 'Ṣàtúnṣe àkọọ́lẹ̀ oyè, àdúgbò, àti ìtàn' },
      { en: 'Draft and submit quarter notices, cultural commentaries, and announcements', yo: 'Kọ ìkéde àdúgbò àti ọ̀rọ̀ àṣà' },
      { en: 'Review quarter dispute submissions and family liaison requests', yo: 'Ṣàyẹ̀wò ìyọ́ ìjà àdúgbò àti ìbéèrè ìdílé' },
      { en: 'Access traditional council meeting agendas and confidential briefs', yo: 'Wo àtòjọ ìpàdé ìgbìmọ̀ àtijọ́' },
      { en: 'Contribute restricted oral traditions and heritage records to the archive', yo: 'Kó àwọn oríkì àti àṣà mímọ́ pama sí àkójọ́' },
    ],
    targetAudience: { en: 'High Chiefs, Quarter Chiefs, and traditional title holders', yo: 'Àwọn Ìjòyè àgbà, Ìjòyè àdúgbò àti olóyè' },
  },
  {
    id: 'content_editor',
    role: { en: 'Content Editor', yo: 'Aṣàtúnṣe Àkóónú' },
    description: {
      en: 'Palace media aide who drafts and publishes content.',
      yo: 'Alábàáṣepọ̀ mọ́díà ọba tí ó ń kọ àti gbé àkóónú jáde.',
    },
    iconName: 'FileText',
    badgeColor: 'bg-blue-500/10 text-blue-700 border-blue-300 dark:text-blue-400',
    scope: { en: 'Palace Media Desk & Content Management', yo: 'Mọ́díà Ọba & Ìṣàkóso Àkóónú' },
    permissions: [
      { en: 'Draft, format, and schedule news articles, press releases, and announcements', yo: 'Kọ, ṣàtúnṣe, àti ṣètò ìròyìn àti ìkéde' },
      { en: 'Upload and manage media assets in the palace photo and video gallery', yo: 'Kó àwòrán àti fídíò sí ilé mọ́díà ọba' },
      { en: 'Publish general community updates and event listings', yo: 'Gbé ìròyìn àgbègbè àti àlejò jáde' },
      { en: 'Moderate public comments and community discussion threads', yo: 'Ṣàyẹ̀wò àwọn ọ̀rọ̀ gbogbo ènìyàn' },
      { en: 'Prepare draft notices for Palace Admin approval before release', yo: 'Ṣètò ìkéde fún ìṣàyẹ̀wò Palace Admin' },
    ],
    targetAudience: { en: 'Palace press unit, media aides, and communications staff', yo: 'Àwọn alábàáṣepọ̀ mọ́díà àti akọ̀wé ọba' },
  },
  {
    id: 'union_officer',
    role: { en: 'Union Officer', yo: 'Aláṣẹ Ẹgbẹ́' },
    description: {
      en: 'Treasurer or secretary who manages dues, campaigns and projects.',
      yo: 'Aláṣẹ owó tàbí akọ̀wé tí ó ń ṣàkóso owó ọdún, ìpolongo àti iṣẹ́.',
    },
    iconName: 'Building2',
    badgeColor: 'bg-purple-500/10 text-purple-700 border-purple-300 dark:text-purple-400',
    scope: { en: 'Development Union Treasury & Project Tracker', yo: 'Ìṣàkóso Owó & Iṣẹ́ Ìdàgbà' },
    permissions: [
      { en: 'Manage member dues records, generate receipts, and reconcile payments', yo: 'Ṣàkóso owó ọdún, pèsè rísíìtì, àti ṣàyẹ̀wò owó' },
      { en: 'Create and launch fundraising campaigns for community development', yo: 'Dá ìpolongo owó sílẹ̀ fún iṣẹ́ ìdàgbà àgbègbè' },
      { en: 'Publish budget allocation reports and financial transparency dashboards', yo: 'Gbé ákoọ́lẹ̀ owó àti òótọ́ jáde fún gbogbo ènìyàn' },
      { en: 'Track infrastructure project milestones, expenses, and contractor status', yo: 'Tẹ̀lé ìlọsíwájú iṣẹ́ ìdàgbà, owó nínú rẹ̀, àti alágbaṣe' },
      { en: 'Verify member registration applications and issue membership credentials', yo: 'Ṣàyẹ̀wò ìfágbẹ̀yìn ọmọ ẹgbẹ́ tuntun' },
    ],
    targetAudience: { en: 'Union Treasurers, Financial Secretaries, and Project Managers', yo: 'Àwọn akọ̀wé owó, akọ̀wé ẹgbẹ́ àti olùṣàkóso iṣẹ́' },
  },
  {
    id: 'palace_admin',
    role: { en: 'Palace Admin', yo: 'Aláṣẹ Ilé Ooni' },
    description: {
      en: 'Ooni\'s office; approves members, sensitive content and final publication.',
      yo: 'Ọ́fíìsì Ooni; ó ń fọwọ́sí ọmọ ẹgbẹ́, àkóónú pàtàkì àti ìgbéjáde kẹ́yìn.',
    },
    iconName: 'ShieldCheck',
    badgeColor: 'bg-rose-500/10 text-rose-700 border-rose-300 dark:text-rose-400',
    scope: { en: 'Royal Executive Office & Publishing Approval', yo: 'Ọ́fíìsì Olórí Ọba & Ìfọwọ́sí Ìgbéjáde' },
    permissions: [
      { en: 'Final review and approval authority for all published news and press statements', yo: 'Ìfọwọ́sí kẹ́yìn fún gbogbo ìròyìn àti ìkéde ọba' },
      { en: 'Approve new member registrations and grant special access classifications', yo: 'Fọwọ́sí ọmọ ẹgbẹ́ tuntun àti fún wọn ní ẹ̀tọ̀ àyè' },
      { en: 'Manage royal audience requests, appointment calendars, and official replies', yo: 'Ṣàkóso ìbéèrè ìpàdé ọba, ìkànnà, àti ìfèsì' },
      { en: 'Authorize restricted or sensitive cultural heritage archive publications', yo: 'Fọwọ́sí ìgbéjáde àwọn àṣà mímọ́ tí ó ní àdénẹ́nu' },
      { en: 'Issue emergency announcements and urgent alerts to the platform', yo: 'Tẹ ìkéde pàtàkì àti ìdákúróko jade sí gbogbo ènìyàn' },
    ],
    targetAudience: { en: 'Principal Secretary to the Ooni, Palace Chiefs of Staff, Royal Advisory Board', yo: 'Akọ̀wé Àgbà ti Ooni, Àwọn Olùṣàkóso Ilé Ọba' },
  },
  {
    id: 'vendor',
    role: { en: 'Vendor', yo: 'Oníṣẹ́ / Oníṣòwò' },
    description: {
      en: 'Artisan, tour guide or business owner who lists products or services.',
      yo: 'Oníṣẹ́-ọnà, alábájọ̀ ìrìn-àjò tàbí oníṣòwò tí ó ń tà ohun tàbí iṣẹ́.',
    },
    iconName: 'Store',
    badgeColor: 'bg-orange-500/10 text-orange-700 border-orange-300 dark:text-orange-400',
    scope: { en: 'Marketplace, Cultural Tourism & Storefront Management', yo: 'Ọjà, Ìrìn-Àjò Àṣà & Ìṣàkóso Ísọ' },
    permissions: [
      { en: 'Create and maintain vendor profile and storefront details', yo: 'Dá àkọọ́lẹ̀ ísọ sílẹ̀ àti ṣàtúnṣe rẹ̀' },
      { en: 'List traditional crafts, adire textiles, beadwork, and artworks for sale', yo: 'Gbé adire, ìlẹ̀kẹ̀, àti àwòrán fún títà' },
      { en: 'Offer guided tour packages and heritage experience bookings', yo: 'Tà ìrìn-àjò àṣà àti ẹ̀kọ́ ìrìn-àjò' },
      { en: 'Process customer inquiries, bookings, and direct messages', yo: 'Fèsì sí ìbéèrè oníbàárà àti ìsọfúnni' },
      { en: 'Access vendor performance analytics and sales metrics', yo: 'Wo àtòjọ ìlọsíwájú ọjà àti owó títà' },
    ],
    targetAudience: { en: 'Local artisans, guild members, accredited tour guides, and Ife business owners', yo: 'Àwọn oníṣẹ́-ọnà, adẹ́ṣẹ́, alábájọ̀ ìrìn-àjò, àti oníṣòwò Ifẹ̀' },
  },
  {
    id: 'super_admin',
    role: { en: 'Super Admin', yo: 'Aláṣẹ Tuntun Àgbà' },
    description: {
      en: 'Technical administrator; manages roles, settings and audit logs.',
      yo: 'Olùṣàkóso ìmọ̀-ẹrọ; ó ń ṣàkóso ipò, ètò ilé ìkẹ́kọ̀ àti àkọọ́lẹ̀ àyẹ̀wò.',
    },
    iconName: 'KeyRound',
    badgeColor: 'bg-indigo-500/10 text-indigo-700 border-indigo-300 dark:text-indigo-400',
    scope: { en: 'System Settings, Role Management & Audit Logging', yo: 'Ètò Ìpínlẹ̀, Ìṣàkóso Ipò & Àkọọ́lẹ̀ Àyẹ̀wò' },
    permissions: [
      { en: 'Configure system settings, integrations, and global security policies', yo: 'Ṣàtúnṣe ètò ilé ìkẹ́kọ̀, ààbò, àti ìmọ̀-ẹrọ' },
      { en: 'Assign and modify user roles and system permissions across all accounts', yo: 'Fún tàbí yí ipò oníṣe àti ẹ̀tọ̀ pín pín fún olúkúlùkù' },
      { en: 'Inspect system-wide audit logs, security events, and login activity', yo: 'Ṣàyẹ̀wò àkọọ́lẹ̀ ilé ìkẹ́kọ̀, ààbò, àti ìwọlé' },
      { en: 'Manage platform databases, backups, and infrastructure health', yo: 'Ṣàkóso àkójọ́ ìmọ̀-ẹrọ, àwọn àdàkọ ààbò àti ẹ̀rọ' },
      { en: 'Deploy software updates and configure bilingual translation mappings', yo: 'Ṣe ìmúdógba ìmọ̀-ẹrọ àti ìyípadà èdè' },
    ],
    targetAudience: { en: 'Lead technical architects, platform engineers, and system administrators', yo: 'Àwọn oníṣẹ́ ìmọ̀-ẹrọ àti olùṣàkóso ẹ̀rọ' },
  },
];
export const galleryImages = [
  { src: 'https://images.pexels.com/photos/38192540/pexels-photo-38192540.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'Traditional palace entrance in Nigeria' },
  { src: 'https://images.pexels.com/photos/39638667/pexels-photo-39638667.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'Cultural festival celebration' },
  { src: 'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'Vibrant Nigerian traditional architecture' },
  { src: 'https://images.pexels.com/photos/31777375/pexels-photo-39638667.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'Yoruba festival in Osogbo' },
  { src: 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'African drummers at cultural celebration' },
  { src: 'https://images.pexels.com/photos/30253020/pexels-photo-30253020.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'Men in traditional attire' },
  { src: 'https://images.pexels.com/photos/31890403/pexels-photo-31890403.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'Nigerians in traditional attire at festival' },
  { src: 'https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'Celebration in traditional African attire' },
];
