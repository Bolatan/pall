export const siteConfig = {
  name: 'Ile-Ife Platform',
  url: 'https://ileife.ng',
  email: 'palace@ileife.ng',
  secretaryEmail: 'secretary@ileife.ng',
  phone: '+234 800 000 0000',
  whatsapp: '+234 800 000 0000',
  address: 'Ooni\'s Palace, Enuwa, Ile-Ife, Osun State, Nigeria',
  googleMapsEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15818.15682855598!2d4.545833!3d7.483333!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x10382f7c00000001%3A0x6b093318b76c666f!2sOoni%20of%20Ife%20Palace!5e0!3m2!1sen!2sng!4v1700000000000!5m2!1sen!2sng',
};

export type Bilingual = { en: string; yo: string };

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
};

export const palaceStatements: PalaceStatement[] = [
  {
    id: 'ps-01',
    category: 'decree',
    title: {
      en: 'Royal Proclamation on 2026 Olojo Festival Celebrations & Seclusion Rites',
      yo: 'Ìkéde Ọba lórí Ọjọ́ Àjọyọ̀ Olojo 2026 àti Ìpamọ́ Mímọ́',
    },
    excerpt: {
      en: 'His Imperial Majesty Ooni Adeyeye Enitan Ogunwusi Ojaja II decrees the commencement date and guidelines for the 2026 Olojo Festival.',
      yo: 'Ọba Ooni Adeyeye Enitan Ogunwusi Ojaja II kédè ọjọ́ ìbẹ̀rẹ̀ àti àwọn ìlànà fún àjọyọ̀ Olojo 2026.',
    },
    body: {
      en: 'In accordance with the ancient traditions of Ile-Ife, His Imperial Majesty, the Ooni of Ife, hereby issues this royal proclamation announcing the commencement of the 2026 Olojo Festival on October 14, 2026. The seven-day sacred observance will feature the traditional seven-day seclusion of the Ooni in prayer for peace across Yorubaland and the world, the ceremonial wearing of the sacred Aare Crown, and spiritual pilgrimages to ancient holy sites.',
      yo: 'Gẹ́gẹ́ bí àṣà àtijọ́ Ilẹ̀ Ifẹ̀, Ọba Ooni ti Ilẹ̀ Ifẹ̀ pèsè ìkéde ọba yìí tí ó ń sọ pé àjọyọ̀ Olojo 2026 yóò bẹ̀rẹ̀ ní ọjọ́ kẹrìnlélógún Oṣùẹwà, 2026. Àjọyọ̀ ọjọ́ méje mímọ́ náà yóò pẹ̀lú ìpamọ́ Ooni fún ọjọ́ méje láti gba àdúrà fún àlàáfíà ní ilẹ̀ Yorùbá àti gbogbo àgbáyé, ìṣọ̀ṣọ́ adé Aare mímọ́, àti ìrìn-àjò mímọ́ sí àwọn ibi àtijọ́.',
    },
    issuedBy: {
      en: 'Office of His Imperial Majesty, Ooni of Ife',
      yo: 'Ọ́fíìsì Olórí Ọba, Ooni ti Ilẹ̀ Ifẹ̀',
    },
    date: '2026-10-20',
    urgent: true,
    refNumber: 'PAL/PRO/2026/089',
  },
  {
    id: 'ps-02',
    category: 'press_release',
    title: {
      en: 'Palace Press Statement: Partnership with Diaspora Cultural Trust for Heritage Vault Preservation',
      yo: 'Ọ̀rọ̀ Aṣojú Ọba: Ìbáṣepọ̀ pẹ̀lú Àjọ Àṣà Lókè Èré fún Ìdàpọ̀ Àkójọ́ Àṣà',
    },
    excerpt: {
      en: 'The Palace Media Office announces a global digital archiving initiative to preserve oral histories, ancient brass artifacts, and lineage records.',
      yo: 'Ọ́fíìsì Mọ́díà Ọba kédè ètò ìkẹ́kọ̀ díjí fún ìdàpọ̀ àwọn oríkì, idẹ àtijọ́, àti àkọọ́lẹ̀ ìran.',
    },
    body: {
      en: 'The Office of the Palace Secretary is pleased to announce a strategic partnership between the Royal Court of Ife and the International Yoruba Diaspora Heritage Trust. This landmark initiative aims to digitize, record, and archive over 500 years of oral histories, traditional music, ritual chants, and high-resolution 3D models of royal artifacts. The digital vault will be made accessible to researchers and Yoruba descendants globally.',
      yo: 'Ọ́fíìsì Akọ̀wé Ọba fẹ́ kédè ìbáṣepọ̀ pàtàkì láàrin Ilé Ooni àti Àjọ Àṣà Yorùbá Lókè Èré. Ètò náà dálé lórí ìkẹ́kọ̀ díjí àti àkójọ́ fún ọgọ́rùn-ọdún márùn-ún ti ìtàn ẹnu, orin àṣà, oríkì mímọ́, àti àwòrán idẹ ọba fún àwọn oníṣẹ́-ìwádìí àti ọmọ Yorùbá káàkiri àgbáyé.',
    },
    issuedBy: {
      en: 'Palace Communications & Media Directorate',
      yo: 'Lẹ́ka Ìbánisọ̀rọ̀ àti Mọ́díà Ọba',
    },
    date: '2026-10-15',
    urgent: false,
    refNumber: 'PAL/MED/2026/042',
  },
  {
    id: 'ps-03',
    category: 'statement',
    title: {
      en: 'Official Statement on Youth Vocational Empowerment and Digital Skills Hub',
      yo: 'Ọ̀rọ̀ Ọba lórí Ètò Ọgbọ́n Ọdọ́ àti Sẹ́ńtà Ìmọ̀ Díjí',
    },
    excerpt: {
      en: 'His Imperial Majesty reaffirming commitment to youth development through the launch of the Ife Innovation Hub in Iremo Quarter.',
      yo: 'Ọba Ooni tunsọ ìfẹ́ rẹ̀ fún ìdàgbàsókè àwọn ọdọ́ pẹ̀lú ìṣí pẹpẹ ìmọ̀-ẹrọ Ife Innovation Hub ní Iremo.',
    },
    body: {
      en: 'In line with His Imperial Majesty\'s ongoing vision for economic revitalization and youth empowerment, the Palace hereby confirms the opening of the Ife Innovation & Crafts Hub in Iremo. The hub will provide free technical training in modern software engineering, digital media, as well as traditional textile weaving (Adire) and bronze sculpture preservation for young indigenes.',
      yo: 'Láti mú ìran Ooni ṣẹ fún ìdàgbàsókè ọ̀rọ̀-ajé àti àwọn ọdọ́, Ilé Ooni fọwọ́sí ìṣí sẹ́ńtà ìmọ̀-ẹrọ àti ọgbọ́n ọnà ní Iremo. Sẹ́ńtà náà yóò pèsè ẹ̀kọ́ ìmọ̀-ẹrọ àti ọgbọ́n aṣọ Adire àti idẹ fún àwọn ọdọ́ Ilẹ̀ Ifẹ̀.',
    },
    issuedBy: {
      en: 'Principal Secretary to the Ooni of Ife',
      yo: 'Akọ̀wé Àgbà ti Ooni ti Ilẹ̀ Ifẹ̀',
    },
    date: '2026-10-05',
    urgent: false,
    refNumber: 'PAL/SEC/2026/101',
  },
];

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
      en: 'The Ile-Ife Development Union has announced a major milestone in its diaspora fundraising campaign. Contributions have now surpassed fifty million naira, with funds directed toward school renovations, a community health centre, and a borehole project serving three quarters.',
      yo: 'Egbe Àgbàlàgbe Ilẹ̀ Ifẹ̀ ti sọ ìlọ́po pàtàkì nínú ìpolongo owó ti àwọn lókè èré. Owó ti ju mílíọ̀nù naira marún lọ, pẹ̀lú owó sí ìyípadà ilé-ìwé, ilé-ìlera, àti iṣẹ́ omi.',
    },
    author: 'Development Union',
    date: '2026-10-15',
    image: 'https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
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
      en: 'The development union has informed us that the main borehole serving Moore quarter and adjoining areas will be temporarily shut down for repairs. Water supply is expected to resume within 48 hours.',
      yo: 'Egbe àgbàlàgbe ti sọ pé omi ńlá náà tí ń ṣe àdúgbò Moore yóò dákú fún ìyípadà. Omí yóò padà ní wákàti méjìlélọ́gọ́rin.',
    },
    author: 'Development Union',
    date: '2026-10-22',
    image: 'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    urgent: true,
  },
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
    id: 'e1',
    title: { en: 'Olojo Festival 2026', yo: 'Àjọyọ̀ Olojo 2026' },
    date: '2026-10-26',
    time: { en: '10:00 AM', yo: '10:00 AM' },
    location: { en: 'Ooni\'s Palace, Enuwa', yo: 'Ilé Ooni, Enuwa' },
    category: { en: 'Festival', yo: 'Àjọyọ̀' },
    image: 'https://images.pexels.com/photos/39638667/pexels-photo-39638667.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 2400,
    capacity: 10000,
    free: true,
  },
  {
    id: 'e2',
    title: { en: 'Quarter Chiefs Monthly Meeting', yo: 'Ìpàdé Osú Àwọn Ìjòyè Àdúgbò' },
    date: '2026-10-30',
    time: { en: '2:00 PM', yo: '2:00 PM' },
    location: { en: 'Palace Council Hall', yo: 'Ilé Ìpàdé Ọba' },
    category: { en: 'Meeting', yo: 'Ìpàdé' },
    image: 'https://images.pexels.com/photos/30253020/pexels-photo-30253020.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 13,
    capacity: 13,
    free: true,
  },
  {
    id: 'e3',
    title: { en: 'Edi Festival Celebration', yo: 'Àjọyọ̀ Edi' },
    date: '2026-11-15',
    time: { en: '6:00 AM', yo: '6:00 AM' },
    location: { en: 'Ooni\'s Palace & Moremi Shrine', yo: 'Ilé Ooni & Omi Moremi' },
    category: { en: 'Festival', yo: 'Àjọyọ̀' },
    image: 'https://images.pexels.com/photos/31777375/pexels-photo-31777375.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 1800,
    capacity: 8000,
    free: true,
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
      en: 'The Lowa of Ife is one of the most senior chiefs in the palace hierarchy, responsible for advising the Ooni on matters of governance and tradition.',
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
      en: 'The Jagun of Ife is the traditional defense and security chief. Today, the role focuses on security coordination and community safety.',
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
      en: 'The Obalufe is a key figure in the palace administration, custodian of essential spiritual and cultural rites.',
      yo: 'Obalufe ni ẹni pàtàkì nínú ìṣàkóso ọba, ó ń ṣàmúlò ìṣẹ̀ ẹ̀mí àti àṣà ohùn ọba.',
    },
    responsibilities: {
      en: 'Palace rites; spiritual custodian of palace traditions.',
      yo: 'Ìṣẹ̀ ọba; alùṣọ́ àṣà ọba.',
    },
  },
];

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

export const sampleScholarshipApplications: ScholarshipApplication[] = [
  {
    id: 'app-01',
    scholarshipId: 'sch-01',
    scholarshipTitle: 'Ooni Royal Undergraduate Engineering Grant 2026',
    applicantName: 'Oluwaseun Adebayo',
    applicantEmail: 'seun@oauife.edu.ng',
    institution: 'Obafemi Awolowo University (OAU), Ile-Ife',
    gpa: '4.65 / 5.00',
    quarter: 'Iremo Quarter',
    appliedDate: '2026-10-05',
    status: 'awarded',
    amountAwarded: 500000,
    reviewNotes: 'Verified transcript and quarter chief endorsement. Awarded full grant.',
  },
  {
    id: 'app-02',
    scholarshipId: 'sch-01',
    scholarshipTitle: 'Ooni Royal Undergraduate Engineering Grant 2026',
    applicantName: 'Morenikeji Olanrewaju',
    applicantEmail: 'morenike@unilag.edu.ng',
    institution: 'University of Lagos (UNILAG)',
    gpa: '4.80 / 5.00',
    quarter: 'Moore Quarter',
    appliedDate: '2026-10-12',
    status: 'under_review',
    reviewNotes: 'Academic credentials outstanding. Awaiting final interview.',
  },
  {
    id: 'app-03',
    scholarshipId: 'sch-02',
    scholarshipTitle: 'Heritage Preservation & Yoruba Linguistic Research Fellowship',
    applicantName: 'Adewale Onifade',
    applicantEmail: 'adewale@ui.edu.ng',
    institution: 'University of Ibadan (UI)',
    gpa: '4.50 / 5.00',
    quarter: 'Ilode Quarter',
    appliedDate: '2026-10-14',
    status: 'pending',
  },
];

export type HeritageCategory = 'oriki' | 'proverb' | 'story' | 'festival';
export type HeritageMediaType = 'text' | 'image' | 'audio' | 'video';
export type HeritageConsentStatus = 'contributor_approved' | 'family_approved' | 'palace_approved';
export type HeritageAccessLevel = 'public' | 'members' | 'restricted';
export type HeritageStatus = 'published' | 'pending_review';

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
  language: Bilingual;
  clan: Bilingual;
  date: string;
  image: string;
  access: HeritageAccessLevel;
  consentStatus: HeritageConsentStatus;
  tags: string[];
  status: HeritageStatus;
};

export const heritageItems: HeritageItem[] = [
  {
    id: 'h1',
    type: { en: 'Oriki', yo: 'Oríkì' },
    categoryKey: 'oriki',
    mediaType: 'audio',
    title: { en: 'Oriki of Oduduwa (Royal Progenitor)', yo: 'Oríkì Odùduwà' },
    description: {
      en: 'Sacred praise poetry honoring Oduduwa, the ancestral founder of the Yoruba nation, with audio chant recording.',
      yo: 'Oríkì mímọ́ Odùduwà, baba ńlá ilẹ̀ Yorùbá, pẹ̀lú ohùn ìkọrin àtijọ́.',
    },
    textContent: {
      en: 'Oduduwa, Ateworogbo, the ancestor who walked down from the heavens on a chain of gold, owner of the sacred crown and progenitor of kings.',
      yo: 'Odùduwà, Àtẹ̀wọ̀rógbò, ọmọ adé mímọ́, ẹni tí ó sọ̀kalẹ̀ láti ọ̀run pẹ̀lú ẹ̀wọ̀n gọ̀òdù, olúwa gbogbo adé, baba àwọn ọba.',
    },
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    contributor: 'Baba Onifade Awoyemi',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Royal Lineage', yo: 'Ìran Ọba' },
    date: '2024-03-15',
    image: 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'public',
    consentStatus: 'palace_approved',
    tags: ['Oduduwa', 'Royalty', 'Praise', 'Oral History'],
    status: 'published',
  },
  {
    id: 'h2',
    type: { en: 'Proverb', yo: 'Òwe' },
    categoryKey: 'proverb',
    mediaType: 'text',
    title: { en: 'Proverb on Wisdom & Speech', yo: 'Òwe lórí Ọgbọ́n àti Ọ̀rọ̀' },
    description: {
      en: 'A collection of foundational Ife proverbs explaining the horse of speech and the recovery of truth.',
      yo: 'Òwe àtijọ́ Ilẹ̀ Ifẹ̀ tí ó ń sọ pé òwe lẹṣin ọ̀rọ̀, bí ọ̀rọ̀ bá sọnù, òwe ni a fi ń wá a.',
    },
    textContent: {
      en: '"Proverbs are the horses of speech; when communication is lost, proverbs are used to retrieve it." This proverb underscores the role of indirect wisdom in Yoruba conflict resolution and diplomacy.',
      yo: '“Òwe lẹṣin ọ̀rọ̀, bí ọ̀rọ̀ bá sọnù, òwe ni a fi ń wá a.” Òwe yìí ṣe alàyé bí ọgbọ́n àtijọ́ ṣe ń yanjú ẹ̀rọ̀ àti ìjà ní ilẹ̀ Yorùbá.',
    },
    contributor: 'Chief Modupe Olanrewaju',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Moore Quarter', yo: 'Àdúgbò Moore' },
    date: '2024-02-20',
    image: 'https://images.pexels.com/photos/31890403/pexels-photo-31890403.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'public',
    consentStatus: 'family_approved',
    tags: ['Proverb', 'Wisdom', 'Philosophy', 'Language'],
    status: 'published',
  },
  {
    id: 'h3',
    type: { en: 'Story', yo: 'Ìtàn' },
    categoryKey: 'story',
    mediaType: 'image',
    title: { en: 'The Sacred Creation at Ife', yo: 'Ìdásílẹ̀ Ayé ní Ifẹ̀' },
    description: {
      en: 'The cosmological creation story of how Olodumare sent Oduduwa with a bag of earth and a five-toed cockerel to form solid earth.',
      yo: 'Ìtàn mímọ́ bí Olódùmarè ṣe rán Odùduwà pẹ̀lú àpò ilẹ̀ mímọ́ àti àkùkọ ẹsẹ̀ márùn-ún láti dá ayé ní Ilẹ̀ Ifẹ̀.',
    },
    textContent: {
      en: 'Before the earth was created, water covered everything. Olodumare dispatched Oduduwa with a golden chain, earth, and a sacred cockerel. Poured at Ile-Ife, the earth expanded ("Ife") to form the continents of the world.',
      yo: 'Kí ayé tó wà, omi nìkan ni ó bo gbogbo ibi. Olódùmarè rán Odùduwà pẹ̀lú ẹ̀wọ̀n, ilẹ̀, àti àkùkọ mímọ́. Ní Ilẹ̀ Ifẹ̀ ni ilẹ̀ ti fẹ̀ rí gbogbo ayé.',
    },
    contributor: 'Baba Ifa Aribidesi',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Royal Lineage', yo: 'Ìran Ọba' },
    date: '2024-01-10',
    image: 'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'public',
    consentStatus: 'palace_approved',
    tags: ['Creation', 'Cosmology', 'Ife Origin', 'Mythology'],
    status: 'published',
  },
  {
    id: 'h4',
    type: { en: 'Festival', yo: 'Àjọyọ̀' },
    categoryKey: 'festival',
    mediaType: 'video',
    title: { en: 'Olojo Festival Sacred Rites & Aare Crown', yo: 'Àjọyọ̀ Olojo àti Adé Aare Mímọ́' },
    description: {
      en: 'Documentary footage detailing the 7-day seclusion rites, the emergence with the Aare Crown, and ancient prayers for humanity.',
      yo: 'Fídíò àkójọ́ fún ọjọ́ méje ìpamọ́ Ooni, ìfarahàn pẹ̀lú Adé Aare, àti àdúrà àlàáfíà fún gbogbo àgbáyé.',
    },
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    contributor: 'Palace Cultural Directorate',
    language: { en: 'Bilingual', yo: 'Èdè Méjì' },
    clan: { en: 'Enuwa Royal Palace', yo: 'Aàfin Enuwa' },
    date: '2025-10-22',
    image: 'https://images.pexels.com/photos/39638667/pexels-photo-39638667.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'members',
    consentStatus: 'palace_approved',
    tags: ['Olojo', 'Aare Crown', 'Seclusion', 'Festivals'],
    status: 'published',
  },
  {
    id: 'h5',
    type: { en: 'Story', yo: 'Ìtàn' },
    categoryKey: 'story',
    mediaType: 'video',
    title: { en: 'Queen Moremi Ajasoro Heroic Saga', yo: 'Ìtàn Ọba Obìnrin Moremi Ajasoro' },
    description: {
      en: 'The dramatic narration of Queen Moremi\'s sacrifice and bravery to protect Ile-Ife from ancient raiders.',
      yo: 'Ìtàn ìgboyà àti ìfẹ́yìnsì Moremi Ajasoro fún ààbò Ilẹ̀ Ifẹ̀ kúrò lọ́wọ́ àwọn ọ̀tá.',
    },
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    contributor: 'Ife Heritage Society',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Moore Quarter', yo: 'Àdúgbò Moore' },
    date: '2024-04-05',
    image: 'https://images.pexels.com/photos/31777375/pexels-photo-31777375.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'public',
    consentStatus: 'family_approved',
    tags: ['Moremi', 'Heroine', 'Bravery', 'Sacrifice'],
    status: 'published',
  },
  {
    id: 'h6',
    type: { en: 'Oriki', yo: 'Oríkì' },
    categoryKey: 'oriki',
    mediaType: 'text',
    title: { en: 'Oriki Iremo Quarter & Chieftaincy', yo: 'Oríkì Àdúgbò Iremo àti Lowa' },
    description: {
      en: 'Lineage praise poetry for the chiefs and historic families of Iremo, seat of the Lowa of Ife.',
      yo: 'Oríkì ìran àti ìjòyè Iremo, nítòsí àgọ́nlẹ̀ Lowa Ilẹ̀ Ifẹ̀.',
    },
    textContent: {
      en: 'Iremo agba, quarter of council and diplomacy, where decision-makers gather under the royal banner of Lowa.',
      yo: 'Iremo àgbà, àdúgbò ọgbọ́n àti ìṣàkóso, ibi tí àwọn ìjòyè ń pàdé láti bọ́wọ̀ fún lẹ́ka ọba.',
    },
    contributor: 'Lowa Council of Elders',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Iremo Quarter', yo: 'Àdúgbò Iremo' },
    date: '2024-05-12',
    image: 'https://images.pexels.com/photos/31876668/pexels-photo-31876668.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'restricted',
    consentStatus: 'palace_approved',
    tags: ['Oriki', 'Iremo', 'Lowa', 'Chieftaincy'],
    status: 'published',
  },
  {
    id: 'h7',
    type: { en: 'Festival', yo: 'Àjọyọ̀' },
    categoryKey: 'festival',
    mediaType: 'image',
    title: { en: 'Edi Cleansing Festival & Torch Rituals', yo: 'Àjọyọ̀ Edi àti Fitila Mímọ́' },
    description: {
      en: 'Documentation and photo archive of the annual Edi festival, honoring Moremi\'s sacrifice with symbolic fire cleansing.',
      yo: 'Àkójọ́ àwòrán àjọyọ̀ Edi ti ọdún, láti rántí Moremi pẹ̀lú fitila mímọ́.',
    },
    contributor: 'Erelu Ooni Circle',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Ilode Quarter', yo: 'Àdúgbò Ilode' },
    date: '2025-11-15',
    image: 'https://images.pexels.com/photos/30253020/pexels-photo-30253020.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'public',
    consentStatus: 'contributor_approved',
    tags: ['Edi Festival', 'Cleansing', 'Moremi', 'Fire Rites'],
    status: 'published',
  },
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
  { order: 1, name: 'Oduduwa', reign: 'c. 500 CE', dynasty: 'Founding Ancestor', note: 'Progenitor of the Yoruba nation; descended from the heavens to create land at Ile-Ife.' },
  { order: 2, name: 'Ooni Obalufon Ogbogbodirin', reign: 'c. 600 CE', dynasty: 'Obalufon Dynasty', note: 'Son of Oduduwa; legendary ruler who consolidated the early Ife kingdom.' },
  { order: 3, name: 'Ooni Obalufon Alayemore', reign: 'c. 650 CE', dynasty: 'Obalufon Dynasty', note: 'Renowned patron of arts, bronze craftwork, and urban organization in Ife.' },
  { order: 4, name: 'Ooni Oranmiyan', reign: 'c. 700 CE', dynasty: 'Oranmiyan Dynasty', note: 'Warrior king, founder of Oyo Empire and Benin Royal Dynasty, returned to rule Ife.' },
  { order: 5, name: 'Ooni Ayetise', reign: 'c. 800 CE', dynasty: 'Classical Era', note: 'Expanded diplomatic and trade relations across West Africa.' },
  { order: 6, name: 'Ooni Lajamisan', reign: 'c. 1100 CE', dynasty: 'Golden Age of Ife Art', note: 'Connected to the peak period of world-famous Ife terracotta and copper heads.' },
  { order: 7, name: 'Ooni Giesi', reign: 'c. 1400 CE', dynasty: 'Giesi Royal House', note: 'Established one of the four contemporary ruling houses of Ile-Ife.' },
  { order: 8, name: 'Ooni Lafogido', reign: 'c. 1450 CE', dynasty: 'Lafogido Royal House', note: 'Progenitor of the Lafogido ruling dynasty.' },
  { order: 9, name: 'Ooni Ogboru', reign: 'c. 1500 CE', dynasty: 'Ogboru Royal House', note: 'Reigned for over seven decades; ancestor to the Ogboru royal line.' },
  { order: 10, name: 'Ooni Osinkola', reign: 'c. 1550 CE', dynasty: 'Osinkola Royal House', note: 'Established the Osinkola ruling branch.' },
  { order: 46, name: 'Ooni Adelekan Olubuse I', reign: '1894–1910', dynasty: 'Ogboru Royal House', note: 'First Ooni to travel outside Ife in modern diplomatic history to settle regional peace.' },
  { order: 47, name: 'Ooni Ademiluyi Ajagun', reign: '1910–1930', dynasty: 'Lafogido Royal House', note: 'Guarded traditional autonomy during colonial administrative changes.' },
  { order: 48, name: 'Ooni Sir Adesoji Aderemi', reign: '1930–1980', dynasty: 'Osinkola Royal House', note: 'Reigned for 50 years; served as Governor of Western Nigeria and co-founded University of Ife (OAU).' },
  { order: 49, name: 'Ooni Okunade Sijuwade Olubuse II', reign: '1980–2015', dynasty: 'Ogboru Royal House', note: 'Reigned for 35 years; elevated the international diplomatic standing of the Ife throne.' },
  { order: 51, name: 'Ooni Adeyeye Enitan Ogunwusi Ojaja II', reign: '2015–present', dynasty: 'Giesi Royal House', note: 'The 51st Ooni of Ife; champion of global peace, youth empowerment, and cultural revival.', isCurrent: true },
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
    id: 'iremo',
    name: { en: 'Iremo Quarter', yo: 'Àdúgbò Iremo' },
    chief: { en: 'Lowa of Ife', yo: 'Lowa Ilẹ̀ Ifẹ̀' },
    landmark: { en: 'Iremo Square & Sacred Grove', yo: 'Àgọ́nlẹ̀ Iremo àti Igbo Mímọ́' },
    description: {
      en: 'The largest quarter in Ile-Ife, known for governance, commercial vibrancy, and being the seat of the Lowa of Ife.',
      yo: 'Àdúgbò tó tóbi jùlọ ní Ilẹ̀ Ifẹ̀, ó gbajúmọ̀ fún ìṣàkóso, ọjà, àti ipò Lowa ti Ilẹ̀ Ifẹ̀.',
    },
  },
  {
    id: 'moore',
    name: { en: 'Moore Quarter', yo: 'Àdúgbò Moore' },
    chief: { en: 'Jagun of Ife', yo: 'Jagun Ilẹ̀ Ifẹ̀' },
    landmark: { en: 'Moremi Statue of Liberty & Shrine', yo: 'Àwòrán Moremi & Omi Moremi' },
    description: {
      en: 'Historic quarter synonymous with Queen Moremi Ajasoro\'s legendary bravery and defense of Ife.',
      yo: 'Àdúgbò ìtàn tí ó jẹ́ orísun Ọba Obìnrin Moremi Ajasoro àti ààbò Ilẹ̀ Ifẹ̀.',
    },
  },
  {
    id: 'okerewe',
    name: { en: 'Okerewe Quarter', yo: 'Àdúgbò Okerewe' },
    chief: { en: 'Ladin Ooni', yo: 'Ladin Ooni' },
    landmark: { en: 'Oranmiyan Staff (Opa Oranmiyan)', yo: 'Ọ̀pá Ọ̀rànmíyàn Mímọ́' },
    description: {
      en: 'Home to the iconic Opa Oranmiyan monolith, symbolizing ancient martial strength and royal authority.',
      yo: 'Ilé fún Ọ̀pá Ọ̀rànmíyàn mímọ́, àmì alágbára ogun àti ọlá ọba àtijọ́.',
    },
  },
  {
    id: 'ilode',
    name: { en: 'Ilode Quarter', yo: 'Àdúgbò Ilode' },
    chief: { en: 'Erelu Ooni', yo: 'Erelu Ooni' },
    landmark: { en: 'Olokun Sacred Shrine', yo: 'Omi Olókun Mímọ́' },
    description: {
      en: 'Spiritual quarter dedicated to Olokun rites, textile weaving arts, and traditional women governance.',
      yo: 'Àdúgbò mímọ́ fún ìṣẹ̀ Olókun, aṣọ ìpìlẹ̀, àti ìṣàkóso àwọn obìnrin.',
    },
  },
  {
    id: 'egbedi',
    name: { en: 'Egbedi Quarter', yo: 'Àdúgbò Egbedi' },
    chief: { en: 'Sanmori of Ife', yo: 'Sanmori Ilẹ̀ Ifẹ̀' },
    landmark: { en: 'Egbedi Ancient Court', yo: 'Ilé Ìpàdé Egbedi Àtijọ́' },
    description: {
      en: 'Quarter entrusted with land customs, arbitration, and council diplomacy between royal houses.',
      yo: 'Àdúgbò tí ó ń ṣàkóso ìṣẹ̀ ilẹ̀, ìyọ́ ìjà, àti àjọṣepọ̀ àwọn ìdílé ọba.',
    },
  },
  {
    id: 'modakeke',
    name: { en: 'Modakeke Quarter', yo: 'Àdúgbò Modakeke' },
    chief: { en: 'Asa of Ife', yo: 'Asa Ilẹ̀ Ifẹ̀' },
    landmark: { en: 'Ogun Suet Court & Market', yo: 'Ọjà Ogun àti Àgọ́nlẹ̀' },
    description: {
      en: 'Vibrant quarter known for agricultural trade, traditional craftsmanship, and cultural resilience.',
      yo: 'Àdúgbò agbára fún ọjà àgbẹ̀, ọnà àtijọ́, àti ìdàpọ̀ àṣà.',
    },
  },
  {
    id: 'igbodigo',
    name: { en: 'Igbodigo Quarter', yo: 'Àdúgbò Igbodigo' },
    chief: { en: 'Jigan of Ife', yo: 'Jigan Ilẹ̀ Ifẹ̀' },
    landmark: { en: 'Igbodigo Cultural Pavilion', yo: 'Agbègbè Àṣà Igbodigo' },
    description: {
      en: 'Respected residential quarter dedicated to traditional crafts, festival drumming, and elder councils.',
      yo: 'Àdúgbò pẹ̀lú ọgbọ́n ìlù, ọnà àtijọ́, àti ìgbìmọ̀ àgbà.',
    },
  },
];

export type GalleryItem = {
  id: string;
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
    id: 'g1',
    type: 'photo',
    title: { en: 'Sacred Entrance to the Ooni\'s Palace', yo: 'Ẹ̀bá Mímọ́ Ilé Ooni' },
    event: 'coronation',
    eventName: { en: 'Royal Palace Architecture', yo: 'Ìkọ́ Ilé Ọba' },
    src: 'https://images.pexels.com/photos/38192540/pexels-photo-38192540.jpeg?auto=compress&cs=tinysrgb&h=800&w=1200',
    alt: 'Traditional palace entrance in Nigeria',
    date: '2026-09-10',
    description: { en: 'The grand ornamental gates of Enuwa Palace, Ile-Ife.', yo: 'Abo ilé ọba ní Enuwa, Ilẹ̀ Ifẹ̀.' },
  },
  {
    id: 'g2',
    type: 'photo',
    title: { en: 'Olojo Festival Procession with Sacred Aare Crown', yo: 'Ìmọ́jú Àjọyọ̀ Olojo pẹ̀lú Adé Aare' },
    event: 'olojo',
    eventName: { en: 'Olojo Festival 2025', yo: 'Àjọyọ̀ Olojo 2025' },
    src: 'https://images.pexels.com/photos/39638667/pexels-photo-39638667.jpeg?auto=compress&cs=tinysrgb&h=800&w=1200',
    alt: 'Cultural festival celebration in Ile-Ife',
    date: '2025-10-18',
    description: { en: 'His Imperial Majesty emerging with the sacred Aare Crown during Olojo.', yo: 'Ọba Ooni pẹ̀lú adé Aare mímọ́ ní àjọyọ̀ Olojo.' },
  },
  {
    id: 'g3',
    type: 'video',
    title: { en: 'Documentary: The Sacred Rites of Olojo Festival', yo: 'Fídíò Àkójọ́: Ìṣẹ̀ Mímọ́ Àjọyọ̀ Olojo' },
    event: 'olojo',
    eventName: { en: 'Olojo Festival Documentary', yo: 'Fídíò Ìtàn Olojo' },
    src: 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=800&w=1200',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    alt: 'Traditional African drummers at Olojo festival',
    date: '2025-10-20',
    description: { en: 'High-definition video recording of the ritual drumming and Ooni\'s emergence.', yo: 'Fídíò kíkún lórí ìlù mímọ́ àti ìfarahàn Ooni.' },
  },
  {
    id: 'g4',
    type: 'photo',
    title: { en: 'Edi Festival Torch Cleansing Ceremony', yo: 'Ayẹyẹ Fitila Mímọ́ ní Àjọyọ̀ Edi' },
    event: 'edi',
    eventName: { en: 'Edi Festival 2025', yo: 'Àjọyọ̀ Edi 2025' },
    src: 'https://images.pexels.com/photos/31777375/pexels-photo-31777375.jpeg?auto=compress&cs=tinysrgb&h=800&w=1200',
    alt: 'Yoruba festival rituals in Ife',
    date: '2025-11-12',
    description: { en: 'Traditional symbolic torch lighting commemorating Queen Moremi.', yo: 'Ìsọfọ̀ àtijọ́ pẹ̀lú fitila mímọ́ fún Moremi.' },
  },
  {
    id: 'g5',
    type: 'video',
    title: { en: 'Royal Audience & Diplomatic Reception at Enuwa', yo: 'Fídíò Ìpàdé Ọba pẹ̀lú Àwọn Aṣojú' },
    event: 'audience',
    eventName: { en: 'Palace Diplomatic Audience', yo: 'Ìpàdé Aṣojú Ọba' },
    src: 'https://images.pexels.com/photos/30253020/pexels-photo-30253020.jpeg?auto=compress&cs=tinysrgb&h=800&w=1200',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    alt: 'Diplomats and traditional chiefs in audience hall',
    date: '2026-08-14',
    description: { en: 'Video coverage of high diplomats visiting His Imperial Majesty at the Palace.', yo: 'Fídíò ìpàdé àwọn aṣojú àgbáyé pẹ̀lú Ooni.' },
  },
  {
    id: 'g6',
    type: 'photo',
    title: { en: 'Ife High Chiefs in Traditional Council Attire', yo: 'Àwọn Ìjòyè Àgbà ní Aṣọ Ìpàdé' },
    event: 'heritage',
    eventName: { en: 'Traditional Council Assembly', yo: 'Ìpàdé Àwọn Ìjòyè' },
    src: 'https://images.pexels.com/photos/31890403/pexels-photo-31890403.jpeg?auto=compress&cs=tinysrgb&h=800&w=1200',
    alt: 'High chiefs of Ile-Ife in ceremonial attire',
    date: '2026-06-22',
    description: { en: 'Members of the traditional council assembled for official palace rites.', yo: 'Àwọn ìjòyè àgbà ní ayẹyẹ ọba.' },
  },
  {
    id: 'g7',
    type: 'video',
    title: { en: 'Youth Innovation & Adire Weaving Showcase', yo: 'Fídíò Ọgbọ́n Ọdọ́ & Aṣọ Adire' },
    event: 'youth',
    eventName: { en: 'Youth Skill Exhibition', yo: 'Ayẹyẹ Ọgbọ́n Ọdọ́' },
    src: 'https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=800&w=1200',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    alt: 'Young artisans weaving traditional textiles',
    date: '2026-07-05',
    description: { en: 'Demonstration of modern Adire textile art produced at the Youth Hub.', yo: 'Fídíò iṣẹ́ aṣọ Adire ti àwọn ọdọ́ ṣe.' },
  },
  {
    id: 'g8',
    type: 'photo',
    title: { en: 'Historic Ife Bronze Replica Display', yo: 'Àwòrán Idẹ Àtijọ́ ti Ifẹ̀' },
    event: 'heritage',
    eventName: { en: 'Ife Classical Art Exhibition', yo: 'Àwòrán Ọnà Idẹ Ifẹ̀' },
    src: 'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=800&w=1200',
    alt: 'Classical bronze sculptures of Ile-Ife',
    date: '2026-05-30',
    description: { en: 'Royal bronze casting exhibited at the palace museum archive.', yo: 'Àwòrán idẹ ọba ní ilé mọ́díà ọba.' },
  },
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
      { en: 'Submit audience requests directly to the Palace Secretary', yo: 'Fi ìbéèrè ìpàdé ránṣẹ́ sí akọ̀wé ọba' },
    ],
    targetAudience: { en: 'General public, tourists, researchers, and prospective members', yo: 'Gbogbo ènìyàn, onírin-àjò, àti àwọn oníṣẹ́-ìwádìí' },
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
    scope: { en: 'Royal Executive Office & Audience Management', yo: 'Ọ́fíìsì Olórí Ọba & Ìṣàkóso Ìpàdé' },
    permissions: [
      { en: 'Final review and approval authority for published news and press statements', yo: 'Ìfọwọ́sí kẹ́yìn fún gbogbo ìròyìn àti ìkéde ọba' },
      { en: 'Manage royal audience requests routed to Palace Secretary', yo: 'Ṣàkóso ìbéèrè ìpàdé ọba ti akọ̀wé ọba' },
      { en: 'Authorize restricted or sensitive cultural heritage archive publications', yo: 'Fọwọ́sí ìgbéjáde àwọn àṣà mímọ́ tí ó ní àdénẹ́nu' },
      { en: 'Issue emergency proclamations and urgent alerts to the platform', yo: 'Tẹ ìkéde pàtàkì àti ìdákúróko jade sí gbogbo ènìyàn' },
    ],
    targetAudience: { en: 'Principal Secretary to the Ooni, Palace Chiefs of Staff', yo: 'Akọ̀wé Àgbà ti Ooni, Àwọn Olùṣàkóso Ilé Ọba' },
  },
];

// Phase 4: Development Union & Diaspora Platform Data Entities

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
      en: '2026 Annual Indigene & Diaspora Membership Levy',
      yo: 'Owó Ọdún Egbe Ọmọ Ìbílẹ̀ & Àjọ Lókè Èré 2026',
    },
    description: {
      en: 'Standard annual civic development levy for all registered Ife indigenes at home and abroad to fund civic infrastructure.',
      yo: 'Owó ọdún fún gbogbo ọmọ Ilẹ̀ Ifẹ̀ nílé àti lókè-èré láti ṣe ìtìlẹ́yìn fún iṣẹ́ àgbègbè.',
    },
    targetAmount: 30000000,
    raisedAmount: 22500000,
    currency: 'NGN',
    deadline: '2026-12-31',
    category: 'annual_dues',
    status: 'active',
    donorsCount: 450,
    linkedProjectId: 'prj-01',
  },
  {
    id: 'cmp-02',
    title: {
      en: 'Enuwa & Iremo Clean Water Solar Borehole Initiative',
      yo: 'Iṣẹ́ Omi Mímọ́ ti Solar ní Enuwa & Iremo',
    },
    description: {
      en: 'Fundraising campaign to construct 4 high-capacity solar-powered borehole stations across Iremo and Enuwa quarters.',
      yo: 'Ìpolongo owó fún ìkọ́kọ́ sẹ́ńtà omi mímọ́ solar mẹ́rin ní Iremo àti Enuwa.',
    },
    targetAmount: 15000000,
    raisedAmount: 11200000,
    currency: 'NGN',
    deadline: '2026-11-30',
    category: 'infrastructure',
    status: 'active',
    donorsCount: 182,
    linkedProjectId: 'prj-01',
  },
  {
    id: 'cmp-03',
    title: {
      en: 'Ooni Education & Digital Tech Scholarship Fund',
      yo: 'Àpò Ìfẹ́-Ìnọ́wó Ẹ̀kọ́ & Ìmọ̀-Ẹrọ ti Ooni',
    },
    description: {
      en: 'Providing full university scholarships and tech bootcamp stipends for talented youth across all 13 Ife quarters.',
      yo: 'Pèsè ìfẹ́-ìnọ́wó ẹ̀kọ́ fáfitì àti sẹ́ńtà ìmọ̀-ẹrọ fún àwọn ọdọ́ ní àdúgbò mẹ́tàlá Ifẹ̀.',
    },
    targetAmount: 25000000,
    raisedAmount: 19800000,
    currency: 'NGN',
    deadline: '2026-10-31',
    category: 'education',
    status: 'active',
    donorsCount: 210,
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

export const sampleUserPayments: UserPayment[] = [
  {
    id: 'pay-101',
    payerName: 'Oluwaseun Adebayo',
    payerEmail: 'member@ileife.ng',
    amount: 50000,
    currency: 'NGN',
    campaignTitle: '2026 Annual Indigene & Diaspora Membership Levy',
    date: '2026-10-12',
    status: 'SUCCESSFUL',
    method: 'PAYSTACK',
    receiptRef: 'RCP-2026-88912',
    isAnonymous: false,
  },
  {
    id: 'pay-102',
    payerName: 'Oluwaseun Adebayo',
    payerEmail: 'member@ileife.ng',
    amount: 100000,
    currency: 'NGN',
    campaignTitle: 'Enuwa & Iremo Clean Water Solar Borehole Initiative',
    date: '2026-09-28',
    status: 'SUCCESSFUL',
    method: 'FLUTTERWAVE',
    receiptRef: 'RCP-2026-74510',
    isAnonymous: false,
  },
];

export type ProjectUpdate = {
  id: string;
  date: string;
  title: Bilingual;
  description: Bilingual;
  amountSpent: number;
  milestone: Bilingual;
  image?: string;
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
      en: 'Iremo Water Infrastructure & Solar Pumping Station',
      yo: 'Iṣẹ́ Omi & Sẹ́ńtà Solar ní Iremo',
    },
    description: {
      en: 'Construction of deep industrial boreholes, solar generator arrays, and 50,000L elevated water tanks supplying Iremo and adjoining compounds.',
      yo: 'Ìkọ́kọ́ sẹ́ńtà omi gígùn, solar, àti tángì omi láti fún àdúgbò Iremo ní omi mímọ́.',
    },
    budget: 15000000,
    spentToDate: 10200000,
    location: { en: 'Iremo Quarter, Ile-Ife', yo: 'Àdúgbò Iremo, Ilẹ̀ Ifẹ̀' },
    startDate: '2026-06-01',
    status: 'in_progress',
    image: 'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    linkedCampaignId: 'cmp-02',
    updates: [
      {
        id: 'up-101',
        date: '2026-10-01',
        title: { en: 'Geophysical Survey & Drilling Completed', yo: 'Ìwádìí Ilẹ̀ & Ìgégùn Omi Parí' },
        description: {
          en: 'Hydro-geological testing confirmed water table at 180 meters. Heavy drilling equipment successfully completed aquifer perforation.',
          yo: 'Ìwádìí fi hàn pé omi wà ní 180m. Iṣẹ́ ìgégùn ilẹ̀ ti parí pẹ̀lú àṣeyọrí.',
        },
        amountSpent: 6000000,
        milestone: { en: 'Phase 1: Drilling', yo: 'Ìgbésẹ̀ Kinní: Ìgégùn' },
        image: 'https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      },
      {
        id: 'up-102',
        date: '2026-10-18',
        title: { en: 'Solar Panel Array & Tank Tower Erection', yo: 'Ìgbésẹ̀ Solar & Ìkọ́ Tángì Omi' },
        description: {
          en: 'Steel scaffolding and 50,000L tank mounted. 12kW solar inverter array installed.',
          yo: 'A ti kọ́ tángì 50,000L àti apẹrẹ solar 12kW.',
        },
        amountSpent: 4200000,
        milestone: { en: 'Phase 2: Solar & Overhead Tank', yo: 'Ìgbésẹ̀ Kejì: Solar & Tángì' },
        image: 'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      },
    ],
  },
  {
    id: 'prj-02',
    title: {
      en: 'Ife Digital Innovation Hub & Vocational Crafts Center',
      yo: 'Sẹ́ńtà Ìmọ̀-Ẹrọ & Ọgbọ́n Ọnà ní Iremo',
    },
    description: {
      en: 'Renovation of historic union hall into a modern 50-seat computer center with fiber internet, media recording booth, and Adire weaving workshop.',
      yo: 'Ìtúnṣe ilé àgbègbè sí sẹ́ńtà ìmọ̀-ẹrọ kọ̀mpútà 50, mọ́díà, àti workshop aṣọ Adire.',
    },
    budget: 25000000,
    spentToDate: 18500000,
    location: { en: 'Enuwa / Iremo Axis', yo: 'Enuwa / Iremo' },
    startDate: '2026-03-15',
    status: 'in_progress',
    image: 'https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    linkedCampaignId: 'cmp-03',
    updates: [
      {
        id: 'up-201',
        date: '2026-08-10',
        title: { en: 'Facility Structural Refurbishment & Roof Replacement', yo: 'Ìtúnṣe Ilé & Ìpààrọ̀ Òrùlé' },
        description: { en: 'Complete roofing, ceiling insulation, and interior tiling completed.', yo: 'Ìgbésẹ̀ òrùlé, fìlọ́ọ̀, àti tẹ́ẹ̀lì parí.' },
        amountSpent: 9500000,
        milestone: { en: 'Civil Works', yo: 'Iṣẹ́ Ìkọ́lé' },
      },
      {
        id: 'up-202',
        date: '2026-09-25',
        title: { en: 'Delivery of 50 Workstations & High-Speed Starlink Setup', yo: 'Ìgbégá Kọ̀mpútà 50 & Intanẹ́ẹ̀ti' },
        description: { en: 'Installed 50 core-i7 desktop units, backup inverter batteries, and satellite broadband.', yo: 'A ti fi kọ̀mpútà 50, iná inverter, àti intanẹ́ẹ̀ti sọ́pọ̀.' },
        amountSpent: 9000000,
        milestone: { en: 'IT Equipment Deployment', yo: 'Ìpèsè Kọ̀mpútà' },
      },
    ],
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
    title: { en: 'Ooni Royal Undergraduate Engineering Grant 2026', yo: 'Àpò Ẹ̀kọ́ Injinníà ti Ooni 2026' },
    fieldOfStudy: { en: 'STEM / Software Engineering / Renewable Energy', yo: 'Injinníà / Ìmọ̀-Ẹrọ / Iná Solar' },
    amountPerAward: 500000,
    deadline: '2026-11-15',
    status: 'open',
    description: {
      en: 'Merit-based financial aid for 20 undergraduate Ife students enrolled in accredited Nigerian universities.',
      yo: 'Ìfẹ́-ìnọ́wó fún àwọn ọmọ ilé-ìwé fáfitì ogún tí ó ń kẹ́kọ̀ọ́ injinníà.',
    },
  },
  {
    id: 'sch-02',
    title: { en: 'Heritage Preservation & Yoruba Linguistic Research Fellowship', yo: 'Àpò Ìwádìí Àṣà & Èdè Yorùbá' },
    fieldOfStudy: { en: 'Yoruba Linguistics / African History / Archaeology', yo: 'Èdè Yorùbá / Ìtàn Áfríkà / Àṣà' },
    amountPerAward: 750000,
    deadline: '2026-12-01',
    status: 'open',
    description: {
      en: 'Postgraduate research fellowship supporting documentation of oral traditions, shrines, and bronze metallurgy.',
      yo: 'Ìfẹ́-ìnọ́wó fún àwọn oníṣẹ́-ìwádìí tí ó ń ṣe àkójọ́ oríkì àti ìtàn àṣà.',
    },
  },
];

// Phase 5: Tourism, Marketplace & Business Directory Data Entities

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

export const sampleVendors: Vendor[] = [
  {
    id: 'vnd-01',
    businessName: { en: 'Ife Royal Adire & Batik Atelier', yo: 'Ilé Aṣọ Adire & Batik ti Ifẹ̀' },
    ownerName: 'Mama Moremi Oladipo',
    quarter: { en: 'Ilode Quarter', yo: 'Àdúgbò Ilode' },
    category: 'textiles',
    approved: true,
    rating: 4.9,
    image: 'https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    id: 'vnd-02',
    businessName: { en: 'Oduduwa Sacred Bronze & Bead Crafters', yo: 'Àwọn Oníṣẹ́ Idẹ & Ìlẹ̀kẹ̀ Odùduwà' },
    ownerName: 'Master Artisan Adebayo',
    quarter: { en: 'Iremo Quarter', yo: 'Àdúgbò Iremo' },
    category: 'crafts',
    approved: true,
    rating: 4.8,
    image: 'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
];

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

export const marketplaceProducts: Product[] = [
  {
    id: 'prd-01',
    vendorId: 'vnd-01',
    vendorName: 'Ife Royal Adire Atelier',
    title: { en: 'Hand-Dyed Premium Indigo Adire Eleko Fabric (5 Yards)', yo: 'Aṣọ Adire Ẹlẹ́kọ̀ Mọ́ga (Yààdì 5)' },
    description: {
      en: 'Authentic organic indigo dye pattern handcrafted by traditional female artisans in Ilode quarter using resist-wax techniques.',
      yo: 'Aṣọ Adire àtijọ́ ti a fi aró ṣe pẹ̀lú ọgbọ́n ilé Ilode.',
    },
    price: 35000,
    currency: 'NGN',
    category: 'adire',
    image: 'https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    stock: 12,
    featured: true,
  },
  {
    id: 'prd-02',
    vendorId: 'vnd-02',
    vendorName: 'Oduduwa Sacred Bronze & Bead Crafters',
    title: { en: 'Royal Ceremonial Coral Bead Necklace & Crown Replica Set', yo: 'Ìlẹ̀kẹ̀ Ìyùn Ọba & Adé' },
    description: {
      en: 'Hand-strung authentic royal coral beads designed after ancient Ife chieftaincy regalia.',
      yo: 'Ìlẹ̀kẹ̀ ìyùn ọba àtijọ́ ti a ṣe fún ayẹyẹ àti adé.',
    },
    price: 85000,
    currency: 'NGN',
    category: 'beadwork',
    image: 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    stock: 5,
    featured: true,
  },
  {
    id: 'prd-03',
    vendorId: 'vnd-02',
    vendorName: 'Oduduwa Sacred Bronze & Bead Crafters',
    title: { en: 'Miniature Bronze Replica Head of Ooni (Classical 12th C. Style)', yo: 'Àwòrán Idẹ Ooni ti Àtijọ́' },
    description: {
      en: 'Hand-cast lost-wax bronze head replica crafted according to 12th century Ife metallurgical technique.',
      yo: 'Àwòrán idẹ Ooni ti a ṣe gẹ́gẹ́ bí ọnà idẹ àtijọ́ ti Ilẹ̀ Ifẹ̀.',
    },
    price: 120000,
    currency: 'NGN',
    category: 'bronze',
    image: 'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    stock: 3,
    featured: true,
  },
  {
    id: 'prd-04',
    vendorId: 'vnd-01',
    vendorName: 'Ife Royal Adire Atelier',
    title: { en: 'Carved Iroko Wood Talking Drum (Gangan) with Beaded Strap', yo: 'Ìlù Gangan ti Aṣo pẹ̀lú Ìlẹ̀kẹ̀' },
    description: {
      en: 'Hand-carved Iroko wood talking drum with genuine leather heads, tuned for traditional Yoruba praise poetry.',
      yo: 'Ìlù Gangan ti a ṣe láti igi Iroko pẹ̀lú awọ ẹ̀ran fún oríkì.',
    },
    price: 45000,
    currency: 'NGN',
    category: 'carving',
    image: 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    stock: 8,
    featured: false,
  },
];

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

export const guidedTours: Tour[] = [
  {
    id: 'tour-01',
    title: { en: 'Palace Royal Heritage & Ancient Sacred Groves Guided Walking Tour', yo: 'Ìrìn-Àjò Mímọ́ Ilé Ooni & Igbo Àtijọ́' },
    description: {
      en: 'Exclusive 3-hour guided pilgrimage covering Enuwa Royal Palace, Obalufe Court, and Opa Oranmiyan Staff with an official palace historian.',
      yo: 'Ìrìn-àjò wákàti mẹ́ta pẹ̀lú akọ̀wé ọba sí ilé Ooni, ilé Obalufe, àti Ọ̀pá Ọ̀rànmíyàn.',
    },
    guideName: 'Chief Historian Olabisi',
    duration: { en: '3 Hours', yo: 'Wákàti 3' },
    pricePerPerson: 15000,
    currency: 'NGN',
    capacityPerSlot: 15,
    bookedCount: 6,
    meetingPoint: { en: 'Enuwa Palace Main Gate, Ile-Ife', yo: 'Ẹ̀bá Ilé Ooni, Enuwa, Ilẹ̀ Ifẹ̀' },
    image: 'https://images.pexels.com/photos/38192540/pexels-photo-38192540.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    availableDates: ['2026-11-05', '2026-11-12', '2026-11-19', '2026-11-26'],
  },
  {
    id: 'tour-02',
    title: { en: 'Classical Ife Art & Bronze Foundry Masterclass Tour', yo: 'Ìrìn-Àjò Ọnà Idẹ & Amọ ti Ilẹ̀ Ifẹ̀' },
    description: {
      en: 'Immersive workshop visiting active bronze sculpture foundries and Adire textile master weavers in Ilode.',
      yo: 'Ìrìn-àjò kíkọ́ ọnà idẹ àti aṣọ Adire pẹ̀lú àwọn oníṣẹ́-ọnà ní Ilode.',
    },
    guideName: 'Master Artisan Adebayo',
    duration: { en: '4 Hours', yo: 'Wákàti 4' },
    pricePerPerson: 25000,
    currency: 'NGN',
    capacityPerSlot: 10,
    bookedCount: 4,
    meetingPoint: { en: 'Ilode Quarter Craft Pavilion', yo: 'Agbègbè Àṣà Ilode' },
    image: 'https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    availableDates: ['2026-11-08', '2026-11-15', '2026-11-22'],
  },
];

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

export const localBusinesses: LocalBusiness[] = [
  {
    id: 'biz-01',
    name: 'Oranmiyan Grand Heritage Hotel & Suites',
    category: { en: 'Hospitality & Accommodation', yo: 'Ilé Ìsora & Àlejò' },
    quarter: { en: 'Moore Quarter', yo: 'Àdúgbò Moore' },
    address: { en: '12 Opa Oranmiyan Way, Moore, Ile-Ife', yo: '12 Ọ̀pá Ọ̀rànmíyàn Way, Moore, Ilẹ̀ Ifẹ̀' },
    phone: '+234 803 123 4567',
    hours: { en: '24/7 Daily', yo: 'Wákàti 24 Lójojúmọ́' },
    approved: true,
    description: {
      en: 'Luxury boutique accommodation featuring authentic Yoruba decor, swimming pool, and traditional cuisine restaurant near royal landmarks.',
      yo: 'Ilé ìsora pẹ̀lú aṣọ àti ọnà Yorùbá, pool omi, àti onjẹ ìbílẹ̀.',
    },
    image: 'https://images.pexels.com/photos/38192540/pexels-photo-38192540.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    id: 'biz-02',
    name: 'Olokun Royal Kitchen & Amala Spot',
    category: { en: 'Restaurants & Traditional Foods', yo: 'Ilé Onjẹ Ìbílẹ̀' },
    quarter: { en: 'Iremo Quarter', yo: 'Àdúgbò Iremo' },
    address: { en: '5 Iremo Square Road, Ile-Ife', yo: '5 Ọjà Iremo, Ilẹ̀ Ifẹ̀' },
    phone: '+234 802 987 6543',
    hours: { en: '8:00 AM – 9:00 PM Daily', yo: '8:00 AM – 9:00 PM Lójojúmọ́' },
    approved: true,
    description: {
      en: 'Famous culinary destination serving fresh Amala, Gbegiri, Ewedu, and fresh palm wine served in calabashes.',
      yo: 'Ilé onjẹ gbajúmọ̀ fún Àmàlà, Gbegiri, Ewewù, àti ẹmu ọ̀pẹ.',
    },
    image: 'https://images.pexels.com/photos/31890403/pexels-photo-31890403.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
];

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
    id: 'lmk-01',
    name: { en: 'Opa Oranmiyan (Staff of Oranmiyan Monolith)', yo: 'Ọ̀pá Ọ̀rànmíyàn Mímọ́' },
    quarter: { en: 'Okerewe Quarter', yo: 'Àdúgbò Okerewe' },
    category: { en: 'Sacred Monolith & Shrine', yo: 'Ọ̀pá Mímọ́ & Ibọ́' },
    description: {
      en: 'A 5.5-meter ancient stone obelisk studded with iron trident nails, marking the grave and eternal strength of Oranmiyan, warrior prince of Ife.',
      yo: 'Ọ̀pá mímọ́ 5.5m ti a fi ìṣetán pẹ̀lú ìṣọ́ idẹ ṣe, àmì ogun àti ọlá Ọ̀rànmíyàn.',
    },
    image: 'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    coordinates: { lat: 7.481, lng: 4.551 },
    mapQuery: 'Opa+Oranmiyan+Ile+Ife',
  },
  {
    id: 'lmk-02',
    name: { en: 'Moremi Ajasoro Sacred Statue of Liberty & Shrine', yo: 'Àwòrán & Omi Moremi Ajasoro' },
    quarter: { en: 'Moore Quarter', yo: 'Àdúgbò Moore' },
    category: { en: 'Heroine Monument & Memorial', yo: 'Àwòrán Akọ Obìnrin' },
    description: {
      en: 'The 42-foot monument—the tallest statue in Nigeria—honouring Queen Moremi Ajasoro who saved Ile-Ife from ancient invaders.',
      yo: 'Àwòrán ti ó ga jùlọ ní Nàìjíríà fún ọba obìnrin Moremi tí ó gba Ilẹ̀ Ifẹ̀.',
    },
    image: 'https://images.pexels.com/photos/31777375/pexels-photo-31777375.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    coordinates: { lat: 7.485, lng: 4.558 },
    mapQuery: 'Moremi+Statue+Ile+Ife',
  },
  {
    id: 'lmk-03',
    name: { en: 'Enuwa Royal Palace Complex & Royal Court', yo: 'Ilé Ooni Enuwa' },
    quarter: { en: 'Enuwa', yo: 'Enuwa' },
    category: { en: 'Royal Palace & Traditional Government', yo: 'Ilé Ọba & Ìṣàkóso' },
    description: {
      en: 'The majestic seat of the Ooni of Ife, housing sacred ancestral chambers, council courts, and royal reception halls.',
      yo: 'Ilé Ooni ti Ilẹ̀ Ifẹ̀, orísun ìṣàkóso àti ọ̀rọ̀ ọba.',
    },
    image: 'https://images.pexels.com/photos/38192540/pexels-photo-38192540.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    coordinates: { lat: 7.483, lng: 4.545 },
    mapQuery: 'Ooni+of+Ife+Palace',
  },
];
