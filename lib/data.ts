export const siteConfig = {
  name: 'Igbe Laara Ikorodu',
  url: 'https://ikorodu.ng',
  email: 'palace@ikorodu.ng',
  secretaryEmail: 'secretary@ikorodu.ng',
  phone: '+234 800 000 0000',
  whatsapp: '+234 800 000 0000',
  address: 'Ayangburen Palace, Ayangburen Road, Ikorodu, Lagos State, Nigeria',
  googleMapsEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3963.268759325902!2d3.508333!3d6.616667!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x103bec7000000001%3A0x6b093318b76c666f!2sAyangburen%20Palace%20Ikorodu!5e0!3m2!1sen!2sng!4v1700000000000!5m2!1sen!2sng',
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
      en: 'Royal Proclamation on 2026 Odun Oga Festival Celebrations & Civic Guidelines',
      yo: 'Ìkéde Ọba lórí Ọjọ́ Àjọyọ̀ Odun Oga 2026 àti Àwọn Ìlànà Àgbègbè',
    },
    excerpt: {
      en: 'His Royal Majesty Oba Kabir Adewale Shotobi decrees the commencement date and community guidelines for Odun Oga 2026.',
      yo: 'Ọba Kabir Adewale Shotobi kédè ọjọ́ ìbẹ̀rẹ̀ àti àwọn ìlànà fún àjọyọ̀ Odun Oga 2026.',
    },
    body: {
      en: 'In accordance with the sacred traditions of Igbe Laara Ikorodu, His Royal Majesty, the Ayangburen of Ikorodu, hereby issues this royal proclamation announcing the commencement of the 2026 Odun Oga Festival on November 10, 2026. The week-long cultural celebration will feature royal blessings, community parades across all quarters, Asa masquerade displays, and prayers for economic prosperity across Ikorodu Division.',
      yo: 'Gẹ́gẹ́ bí àṣà àtijọ́ Igbe Laara Ikorodu, Ọba Ayangburen ti Ikorodu pèsè ìkéde ọba yìí tí ó ń sọ pé àjọyọ̀ Odun Oga 2026 yóò bẹ̀rẹ̀ ní ọjọ́ kẹfà Oṣù Kọkànlá, 2026. Àjọyọ̀ ọ̀sẹ̀ gbooro náà yóò pẹ̀lú ìre ọba, ayẹyẹ àdúgbò, àfihàn Asa, àti àdúrà fún ìlọsíwájú ọ̀rọ̀-ajé ní Ikorodu.',
    },
    issuedBy: {
      en: 'Office of His Royal Majesty, Ayangburen of Ikorodu',
      yo: 'Ọ́fíìsì Olórí Ọba, Ayangburen ti Ikorodu',
    },
    date: '2026-10-20',
    urgent: true,
    refNumber: 'PAL/IKD/2026/089',
  },
  {
    id: 'ps-02',
    category: 'press_release',
    title: {
      en: 'Palace Press Statement: Partnership with Diaspora Heritage Trust for Asa Cultural Digitization',
      yo: 'Ọ̀rọ̀ Aṣojú Ọba: Ìbáṣepọ̀ fún Ìkẹ́kọ̀ Díjí àti Àṣà Asa ní Ikorodu',
    },
    excerpt: {
      en: 'The Palace Media Office announces a global digital archiving initiative to preserve oral histories, Asa masquerade traditions, and chieftaincy lineage records.',
      yo: 'Ọ́fíìsì Mọ́díà Ọba kédè ètò ìkẹ́kọ̀ díjí fún ìdàpọ̀ àwọn oríkì, àṣà Asa, àti àkọọ́lẹ̀ ìran ìjòyè.',
    },
    body: {
      en: 'The Office of the Palace Secretary is pleased to announce a strategic partnership between the Royal Court of Ayangburen and the International Ikorodu Diaspora Heritage Trust. This landmark initiative aims to digitize, record, and archive oral histories, traditional drum rhythms, and cultural artifacts. The digital vault will be made accessible to researchers and Ikorodu indigenes globally.',
      yo: 'Ọ́fíìsì Akọ̀wé Ọba fẹ́ kédè ìbáṣepọ̀ pàtàkì láàrin Ilé Ayangburen àti Àjọ Àṣà Ikorodu Lókè Èré. Ètò náà dálé lórí ìkẹ́kọ̀ díjí àti àkójọ́ fún ìtàn ẹnu, orin ìlù, àti àwòrán àṣà fún àwọn ọmọ Ikorodu káàkiri àgbáyé.',
    },
    issuedBy: {
      en: 'Palace Communications & Media Directorate',
      yo: 'Lẹ́ka Ìbánisọ̀rọ̀ àti Mọ́díà Ọba',
    },
    date: '2026-10-15',
    urgent: false,
    refNumber: 'PAL/IKD/2026/042',
  },
  {
    id: 'ps-03',
    category: 'statement',
    title: {
      en: 'Official Statement on Youth Vocational Empowerment and Digital Skills Hub in Aga',
      yo: 'Ọ̀rọ̀ Ọba lórí Ètò Ọgbọ́n Ọdọ́ àti Sẹ́ńtà Ìmọ̀ Díjí ní Aga',
    },
    excerpt: {
      en: 'His Royal Majesty reaffirms commitment to youth development through the launch of the Ikorodu Tech & Innovation Hub in Aga Quarter.',
      yo: 'Ọba Ayangburen tunsọ ìfẹ́ rẹ̀ fún ìdàgbàsókè àwọn ọdọ́ pẹ̀lú ìṣí sẹ́ńtà ìmọ̀-ẹrọ Ikorodu Tech Hub ní Aga.',
    },
    body: {
      en: 'In line with His Royal Majesty\'s vision for economic revitalization and youth empowerment, the Palace hereby confirms the opening of the Ikorodu Tech & Innovation Hub in Aga Quarter. The hub will provide free technical training in modern software engineering, digital media, as well as traditional textile weaving and crafts for young indigenes.',
      yo: 'Láti mú ìran Ayangburen ṣẹ fún ìdàgbàsókè ọ̀rọ̀-ajé àti àwọn ọdọ́, Ilé Ọba fọwọ́sí ìṣí sẹ́ńtà ìmọ̀-ẹrọ àti ọgbọ́n ọnà ní Aga. Sẹ́ńtà náà yóò pèsè ẹ̀kọ́ ìmọ̀-ẹrọ àti ọgbọ́n aṣọ fún àwọn ọdọ́ Ikorodu.',
    },
    issuedBy: {
      en: 'Principal Secretary to the Ayangburen of Ikorodu',
      yo: 'Akọ̀wé Àgbà ti Ayangburen ti Ikorodu',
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
  },
  {
    id: 'n5',
    category: 'announcement',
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
    title: { en: 'Odun Oga Festival Grand Opening 2026', yo: 'Àjọyọ̀ Odun Oga 2026' },
    date: '2026-11-10',
    time: { en: '10:00 AM', yo: '10:00 AM' },
    location: { en: 'Ayangburen Palace Grounds, Ikorodu', yo: 'Ẹ̀bá Ilé Ayangburen, Ikorodu' },
    category: { en: 'Festival', yo: 'Àjọyọ̀' },
    image: 'https://images.pexels.com/photos/39638667/pexels-photo-39638667.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 3200,
    capacity: 12000,
    free: true,
  },
  {
    id: 'e2',
    title: { en: 'Ikorodu High Chiefs & Quarter Council Meeting', yo: 'Ìpàdé Osú Àwọn Ìjòyè Ikorodu' },
    date: '2026-11-18',
    time: { en: '2:00 PM', yo: '2:00 PM' },
    location: { en: 'Ayangburen Palace Council Court', yo: 'Ilé Ìpàdé Ọba Ayangburen' },
    category: { en: 'Meeting', yo: 'Ìpàdé' },
    image: 'https://images.pexels.com/photos/30253020/pexels-photo-30253020.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 18,
    capacity: 25,
    free: true,
  },
  {
    id: 'e3',
    title: { en: 'Annual Asa Cultural Festival & Stilt Pageant', yo: 'Àjọyọ̀ Asa & Mọ̀gún' },
    date: '2026-12-05',
    time: { en: '9:00 AM', yo: '9:00 AM' },
    location: { en: 'Ikorodu Town Hall Complex, Aga', yo: 'Ikorodu Town Hall, Aga' },
    category: { en: 'Festival', yo: 'Àjọyọ̀' },
    image: 'https://images.pexels.com/photos/31777375/pexels-photo-31777375.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    attending: 2500,
    capacity: 10000,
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
    name: { en: 'Chief Tajudeen Odofin', yo: 'Ìjòyè Tajudeen Odofin' },
    title: { en: 'Olisa of Ikorodu', yo: 'Olisa ti Ikorodu' },
    quarter: { en: 'Aga Quarter', yo: 'Àdúgbò Aga' },
    order: 1,
    image: 'https://images.pexels.com/photos/31876668/pexels-photo-31876668.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    bio: {
      en: 'The Olisa of Ikorodu is the prime minister and head of the kingmakers (Ilu Committee), responsible for advising the Ayangburen on matters of governance and tradition.',
      yo: 'Olisa ti Ikorodu ni olórí ìjòyè àti alámọ̀ràn àgbà fún Oba Ayangburen lórí ìṣàkóso àti àṣà.',
    },
    responsibilities: {
      en: 'Prime Minister of traditional council; oversees royal succession and traditional diplomacy.',
      yo: 'Olórí ìgbìmọ̀ ọba; ó ń ṣàkóso oyè ọba àti àṣà.',
    },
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
      en: 'Civil security coordination; traditional festival rites supervisor.',
      yo: 'Ààbò àgbègbè; ìṣàkóso ayẹyẹ àṣà.',
    },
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
      en: 'Judicial arbitration; quarter representative in royal court.',
      yo: 'Ìyọ́ ìjà àti ẹ̀tọ̀ ilẹ̀; aṣojú àdúgbò ní ilé ọba.',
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
    scholarshipTitle: 'Ayangburen Royal Undergraduate Engineering Grant 2026',
    applicantName: 'Oluwaseun Adebayo',
    applicantEmail: 'seun@ikorodu.ng',
    institution: 'Lagos State University (LASU)',
    gpa: '4.65 / 5.00',
    quarter: 'Aga Quarter',
    appliedDate: '2026-10-05',
    status: 'awarded',
    amountAwarded: 500000,
    reviewNotes: 'Verified transcript and quarter chief endorsement. Awarded full grant.',
  },
  {
    id: 'app-02',
    scholarshipId: 'sch-01',
    scholarshipTitle: 'Ayangburen Royal Undergraduate Engineering Grant 2026',
    applicantName: 'Morenikeji Olanrewaju',
    applicantEmail: 'morenike@unilag.edu.ng',
    institution: 'University of Lagos (UNILAG)',
    gpa: '4.80 / 5.00',
    quarter: 'Isele Quarter',
    appliedDate: '2026-10-12',
    status: 'under_review',
    reviewNotes: 'Academic credentials outstanding. Awaiting final interview.',
  },
  {
    id: 'app-03',
    scholarshipId: 'sch-02',
    scholarshipTitle: 'Heritage Preservation & Asa Cultural Research Fellowship',
    applicantName: 'Adewale Onifade',
    applicantEmail: 'adewale@lasu.edu.ng',
    institution: 'Lagos State University (LASU)',
    gpa: '4.50 / 5.00',
    quarter: 'Ebute Quarter',
    appliedDate: '2026-10-14',
    status: 'pending',
  },
];

export type HeritageCategory = 'oriki' | 'proverb' | 'story' | 'festival';
export type HeritageMediaType = 'text' | 'image' | 'audio' | 'video';
export type HeritageConsentStatus = 'contributor_approved' | 'family_approved' | 'palace_approved';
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
  consentGiver?: string;
  consentForm?: string;
  rejectionReason?: string;
  tags: string[];
  status: HeritageStatus;
};

export const heritageItems: HeritageItem[] = [
  {
    id: 'h1',
    type: { en: 'Oriki', yo: 'Oríkì' },
    categoryKey: 'oriki',
    mediaType: 'audio',
    title: { en: 'Oriki of Ikorodu Oga (Igbe Laara)', yo: 'Oríkì Ikorodu Oga' },
    description: {
      en: 'Famous praise poetry honoring Ikorodu Oga, celebrating prosperity, commerce, and the royal throne of Ayangburen.',
      yo: 'Oríkì mímọ́ Ikorodu Oga, ti ó ń sọ nípa ìlọsíwájú, ọjà, àti adé Ayangburen.',
    },
    textContent: {
      en: 'Ikorodu Oga, Igbe Laara! Land of enterprise, seat of the Ayangburen, where hard work yields abundant prosperity.',
      yo: 'Ikorodu Oga, Igbe Laara! Ìlú ọjà àti ìlọsíwájú, ilé Ayangburen, níbití iṣẹ́ líle ń mú ọrọ̀ wá.',
    },
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    contributor: 'Baba Onifade Awoyemi',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Ayangburen Royal Lineage', yo: 'Ìran Ọba Ayangburen' },
    date: '2024-03-15',
    image: 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'public',
    consentStatus: 'palace_approved',
    consentGiver: 'Baba Onifade Awoyemi (High Chanting Elder)',
    consentForm: 'Signed Oral Custodianship Agreement & Audio Recording Consent',
    tags: ['Ikorodu Oga', 'Royalty', 'Praise', 'Oral History'],
    status: 'published',
  },
  {
    id: 'h2',
    type: { en: 'Proverb', yo: 'Òwe' },
    categoryKey: 'proverb',
    mediaType: 'text',
    title: { en: 'Proverb on Enterprise & Community Unity', yo: 'Òwe lórí Iṣẹ́ & Ìṣọ̀kan' },
    description: {
      en: 'A traditional Ikorodu proverb teaching that collective effort brings lasting wealth.',
      yo: 'Òwe àtijọ́ Ikorodu tí ó ń sọ pé agbájọ ọwọ́ ni a fi ń sọ̀yà.',
    },
    textContent: {
      en: '"A single strand of broom cannot sweep the yard; together we build Igbe Laara." This proverb underscores community cooperation in civic progress.',
      yo: '“Agbájọ ọwọ́ ni a fi ń sọ̀yà.” Òwe yìí ṣe alàyé bí ìṣọ̀kan ṣe ń mú ìdàgbàsókè wá ní Ikorodu.',
    },
    contributor: 'Chief Modupe Olanrewaju',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Aga Quarter', yo: 'Àdúgbò Aga' },
    date: '2024-02-20',
    image: 'https://images.pexels.com/photos/31890403/pexels-photo-31890403.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'public',
    consentStatus: 'family_approved',
    consentGiver: 'Olanrewaju Family Council',
    consentForm: 'Written Elder Consent Form',
    tags: ['Proverb', 'Wisdom', 'Philosophy', 'Language'],
    status: 'published',
  },
  {
    id: 'h3',
    type: { en: 'Story', yo: 'Ìtàn' },
    categoryKey: 'story',
    mediaType: 'image',
    title: { en: 'The Founding Story of Ikorodu & Prince Oga', yo: 'Ìtàn Ìdásílẹ̀ Ikorodu & Oga' },
    description: {
      en: 'The historical account of how Prince Oga settled in the Odu farm settlement, laying the foundation of Ikorodu.',
      yo: 'Ìtàn bí Ọmọ Ọba Oga ṣe tẹ̀ Ikorodu dó sí oko Odu.',
    },
    textContent: {
      en: 'Oga, a brave prince and hunter from Sagamu, established his farm in the Odu-rich bush ("Oko-Odu"). As the settlement grew, traders called it Ikorodu, giving rise to the motto "Ikorodu Oga, Igbe Laara!"',
      yo: 'Oga, ọmọ ọba àti ọdẹ, tẹ̀ oko rẹ̀ dó sí ibi tí ewe Odu pọ̀ sí. Bẹ́ẹ̀ ni ó di Ikorodu Oga, Igbe Laara!',
    },
    contributor: 'Baba Ifa Aribidesi',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Ayangburen Royal Lineage', yo: 'Ìran Ọba Ayangburen' },
    date: '2024-01-10',
    image: 'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'public',
    consentStatus: 'palace_approved',
    consentGiver: 'Ayangburen Royal Court Historian Council',
    consentForm: 'Palace Decree & Verification',
    tags: ['Founding', 'Oga', 'Ikorodu Origin', 'History'],
    status: 'published',
  },
  {
    id: 'h4',
    type: { en: 'Festival', yo: 'Àjọyọ̀' },
    categoryKey: 'festival',
    mediaType: 'video',
    title: { en: 'Odun Oga Festival Ceremonies & Royal Procession', yo: 'Àjọyọ̀ Odun Oga àti Ìre Ọba' },
    description: {
      en: 'Documentary footage detailing the annual Odun Oga festival, royal blessings by Oba Ayangburen, and cultural displays.',
      yo: 'Fídíò àkójọ́ fún àjọyọ̀ Odun Oga, ìre Oba Ayangburen, àti àfihàn àṣà.',
    },
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    contributor: 'Palace Cultural Directorate',
    language: { en: 'Bilingual', yo: 'Èdè Méjì' },
    clan: { en: 'Ayangburen Palace', yo: 'Aàfin Ayangburen' },
    date: '2025-11-12',
    image: 'https://images.pexels.com/photos/39638667/pexels-photo-39638667.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'members',
    consentStatus: 'palace_approved',
    consentGiver: 'Palace Secretary Office',
    consentForm: 'Official Royal Clearance Certificate',
    tags: ['Odun Oga', 'Ayangburen', 'Procession', 'Festivals'],
    status: 'published',
  },
  {
    id: 'h5',
    type: { en: 'Story', yo: 'Ìtàn' },
    categoryKey: 'story',
    mediaType: 'video',
    title: { en: 'The Legendary Asa Stilt-Walker Traditions', yo: 'Ìtàn Asa àti Mọ̀gún ní Ikorodu' },
    description: {
      en: 'The dramatic narration of Asa stilt masquerades and their historical role in community celebrations across Ikorodu.',
      yo: 'Ìtàn mọ̀gún Asa àti ipò wọn nínú àṣà Ikorodu.',
    },
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    contributor: 'Ikorodu Heritage Society',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Isele Quarter', yo: 'Àdúgbò Isele' },
    date: '2024-04-05',
    image: 'https://images.pexels.com/photos/31777375/pexels-photo-31777375.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'restricted',
    consentStatus: 'family_approved',
    consentGiver: 'Isele Guild Elders',
    consentForm: 'Sacred Ritual Disclosure Authorization',
    tags: ['Asa', 'Masquerade', 'Stilt Walkers', 'Culture'],
    status: 'published',
  },
  {
    id: 'h6_pending',
    type: { en: 'Oriki', yo: 'Oríkì' },
    categoryKey: 'oriki',
    mediaType: 'audio',
    title: { en: 'Elder Audio Chants: Sacred Chanting of Osugbo Lineage', yo: 'Oríkì Mímọ́ Ìran Osùgbó' },
    description: {
      en: 'Rare oral audio recording of Pa Adebayo chanting ancient lineage incantations and history of Ejina quarter.',
      yo: 'Àkójọ́ ohùn àwọn àgbà lórí ìtàn Osùgbó àti Àdúgbò Ejina.',
    },
    textContent: {
      en: 'Sacred lineage chanting recorded in Ejina Quarter, documenting ancestral names and praises.',
      yo: 'Oríkì ìran tí a gbà sílẹ̀ ní Àdúgbò Ejina pẹ̀lú orúkọ àwọn bàbá ńlá.',
    },
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    contributor: 'Oluwaseun Adebayo',
    contributorId: 'usr_member_01',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Ejina Quarter Elders', yo: 'Àgbà Àdúgbò Ejina' },
    date: '2026-10-26',
    image: 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'members',
    consentStatus: 'family_approved',
    consentGiver: 'Elder Pa Adebayo (Aged 88)',
    consentForm: 'Signed Written Consent & Recorded Audio Assent',
    tags: ['Elder Recording', 'Oral Knowledge', 'Osugbo', 'Chants'],
    status: 'pending_review',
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
  { order: 1, name: 'Prince Oga', reign: 'c. 1650 CE', dynasty: 'Founding Ancestor', note: 'Founder of the original settlement in Odu bush that became Ikorodu Oga.' },
  { order: 2, name: 'Oba Lasunwon', reign: 'c. 1700 CE', dynasty: 'Lasunwon Royal Family', note: 'Early paramount monarch who consolidated the quarters of Ikorodu.' },
  { order: 3, name: 'Oba Rademo', reign: 'c. 1750 CE', dynasty: 'Rademo Royal Family', note: 'Renowned ruler who expanded commercial trade along the Lagos Lagoon.' },
  { order: 4, name: 'Oba Ladega', reign: '1929–1952', dynasty: 'Ayangburen Royal Dynasty', note: 'Promoted education and modern civic infrastructure during early 20th century.' },
  { order: 5, name: 'Oba Samuel Aikeleke Oyefusi (Oguntuntun II)', reign: '1971–2014', dynasty: 'Ayangburen Royal Dynasty', note: 'Reigned for over 40 years; spearheaded rapid economic transformation of Ikorodu Division.' },
  { order: 6, name: 'Oba Kabir Adewale Shotobi', reign: '2015–present', dynasty: 'Ayangburen Royal Dynasty', note: 'The current Ayangburen of Ikorodu; champion of peace, industrial growth, and cultural preservation.', isCurrent: true },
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
    id: 'aga',
    name: { en: 'Aga Quarter', yo: 'Àdúgbò Aga' },
    chief: { en: 'Olisa of Ikorodu', yo: 'Olisa ti Ikorodu' },
    landmark: { en: 'Ikorodu Town Hall & Aga Square', yo: 'Ikorodu Town Hall & Àgọ́nlẹ̀ Aga' },
    description: {
      en: 'Major central quarter in Ikorodu, home to civic administrative headquarters, Town Hall, and the seat of the Olisa.',
      yo: 'Àdúgbò gbangba ní Ikorodu, ilé fún Town Hall àti Olisa ti Ikorodu.',
    },
  },
  {
    id: 'isele',
    name: { en: 'Isele Quarter', yo: 'Àdúgbò Isele' },
    chief: { en: 'Aro of Ikorodu', yo: 'Aro ti Ikorodu' },
    landmark: { en: 'Isele Sacred Cultural Ground', yo: 'Agbègbè Àṣà Isele' },
    description: {
      en: 'Historic quarter renowned for traditional masquerade crafts, cultural festivals, and chieftaincy heritage.',
      yo: 'Àdúgbò ìtàn tí ó gbajúmọ̀ fún mọ̀gún, àṣà, àti ìjòyè.',
    },
  },
  {
    id: 'ejina',
    name: { en: 'Ejina Quarter', yo: 'Àdúgbò Ejina' },
    chief: { en: 'Solomade of Ikorodu', yo: 'Solomade ti Ikorodu' },
    landmark: { en: 'Ejina Central Market & Court', yo: 'Ọjà Ejina àti Ilé Ìpàdé' },
    description: {
      en: 'Commercial quarter bustling with traditional markets, artisan guilds, and community councils.',
      yo: 'Àdúgbò ọjà pẹ̀lú oníṣẹ́-ọnà àti ìgbìmọ̀ àgbègbè.',
    },
  },
  {
    id: 'ebute',
    name: { en: 'Ebute Quarter', yo: 'Àdúgbò Ebute' },
    chief: { en: 'Sekoni of Ikorodu', yo: 'Sekoni ti Ikorodu' },
    landmark: { en: 'Ebute Ipakodo Ferry Terminal & Waterfront', yo: 'Èbúté Ipakodo àti Omi' },
    description: {
      en: 'Waterfront quarter serving as the historical and modern maritime gateway connecting Ikorodu to Lagos metropolis.',
      yo: 'Àdúgbò èbúté tí ó so Ikorodu pọ̀ mọ́ Lagos lórí omi.',
    },
  },
  {
    id: 'odogunyan',
    name: { en: 'Odogunyan Quarter', yo: 'Àdúgbò Odogunyan' },
    chief: { en: 'Otunba of Ikorodu', yo: 'Otunba ti Ikorodu' },
    landmark: { en: 'Odogunyan Industrial Hub & Park', yo: 'Sẹ́ńtà Oníṣẹ́ Odogunyan' },
    description: {
      en: 'Rapidly growing quarter housing major industrial manufacturing, tertiary institutions, and commercial parks.',
      yo: 'Àdúgbò iṣẹ́ ẹ̀rọ àti ilé-ìwé gíga.',
    },
  },
  {
    id: 'igbe',
    name: { en: 'Igbe Quarter', yo: 'Àdúgbò Igbe' },
    chief: { en: 'Odofin of Ikorodu', yo: 'Odofin ti Ikorodu' },
    landmark: { en: 'Igbe Laara Civic Center', yo: 'Agbègbè Igbe Laara' },
    description: {
      en: 'Revered residential quarter epitomizing the "Igbe Laara" spirit of prosperity, peaceful living, and community welfare.',
      yo: 'Àdúgbò àlàáfíà àti ìlọsíwájú "Igbe Laara".',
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
    title: { en: 'Sacred Entrance to Ayangburen Palace', yo: 'Ẹ̀bá Mímọ́ Ilé Ayangburen' },
    event: 'coronation',
    eventName: { en: 'Royal Palace Architecture', yo: 'Ìkọ́ Ilé Ọba' },
    src: 'https://images.pexels.com/photos/38192540/pexels-photo-38192540.jpeg?auto=compress&cs=tinysrgb&h=800&w=1200',
    alt: 'Traditional palace entrance in Ikorodu',
    date: '2026-09-10',
    description: { en: 'The grand ornamental gates of Ayangburen Palace, Ikorodu.', yo: 'Abo ilé ọba Ayangburen ní Ikorodu.' },
  },
  {
    id: 'g2',
    type: 'photo',
    title: { en: 'Odun Oga Festival Royal Procession', yo: 'Ìmọ́jú Àjọyọ̀ Odun Oga' },
    event: 'olojo',
    eventName: { en: 'Odun Oga Festival 2025', yo: 'Àjọyọ̀ Odun Oga 2025' },
    src: 'https://images.pexels.com/photos/39638667/pexels-photo-39638667.jpeg?auto=compress&cs=tinysrgb&h=800&w=1200',
    alt: 'Cultural festival celebration in Ikorodu',
    date: '2025-11-12',
    description: { en: 'His Royal Majesty Oba Ayangburen emerging with royal entourage during Odun Oga.', yo: 'Ọba Ayangburen ní àjọyọ̀ Odun Oga.' },
  },
  {
    id: 'g3',
    type: 'video',
    title: { en: 'Documentary: The Heritage of Asa Festival', yo: 'Fídíò Àkójọ́: Ìtàn Àṣà Asa' },
    event: 'edi',
    eventName: { en: 'Asa Cultural Documentary', yo: 'Fídíò Ìtàn Asa' },
    src: 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=800&w=1200',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    alt: 'Traditional stilt walkers and drummers in Ikorodu',
    date: '2025-12-01',
    description: { en: 'High-definition video recording of Asa stilt masquerades in Ikorodu.', yo: 'Fídíò mọ̀gún Asa ní Ikorodu.' },
  },
  {
    id: 'g5',
    type: 'video',
    title: { en: 'Royal Audience & Civic Reception at Ayangburen Palace', yo: 'Fídíò Ìpàdé Ọba pẹ̀lú Àwọn Aṣojú' },
    event: 'audience',
    eventName: { en: 'Palace Audience', yo: 'Ìpàdé Aṣojú Ọba' },
    src: 'https://images.pexels.com/photos/30253020/pexels-photo-30253020.jpeg?auto=compress&cs=tinysrgb&h=800&w=1200',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    alt: 'Diplomats and traditional chiefs in Ayangburen court',
    date: '2026-08-14',
    description: { en: 'Video coverage of official dignitaries visiting His Royal Majesty at the Palace.', yo: 'Fídíò ìpàdé aṣojú pẹ̀lú Oba Ayangburen.' },
  },
  {
    id: 'g6',
    type: 'photo',
    title: { en: 'Ikorodu High Chiefs in Traditional Council Attire', yo: 'Àwọn Ìjòyè Àgbà ní Aṣọ Ìpàdé' },
    event: 'heritage',
    eventName: { en: 'Traditional Council Assembly', yo: 'Ìpàdé Àwọn Ìjòyè' },
    src: 'https://images.pexels.com/photos/31890403/pexels-photo-31890403.jpeg?auto=compress&cs=tinysrgb&h=800&w=1200',
    alt: 'High chiefs of Ikorodu in ceremonial attire',
    date: '2026-06-22',
    description: { en: 'Members of the traditional council assembled for official palace rites.', yo: 'Àwọn ìjòyè àgbà Ikorodu ní ayẹyẹ ọba.' },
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
      { en: 'Apply for Ayangburen royal undergraduate and research scholarships', yo: 'Ṣe ìbéèrè fún àpò ẹ̀kọ́ ọba Ayangburen' },
      { en: 'RSVP for palace ceremonies and community town halls', yo: 'Forúkọ sílẹ̀ fún àjọyọ̀ ọba àti ìpàdé town hall' },
    ],
    targetAudience: { en: 'Verified indigenes of Ikorodu living locally or abroad', yo: 'Àwọn ọmọ ìbílẹ̀ Ikorodu nílé àti lókè èré' },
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
    targetAudience: { en: 'Principal Secretary to the Ayangburen, Palace Chiefs of Staff', yo: 'Akọ̀wé Àgbà ti Ayangburen, Àwọn Olùṣàkóso Ilé Ọba' },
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
    scope: { en: 'Ikorodu Artisan Marketplace & Local Commerce Hub', yo: 'Ọjà Oníṣẹ́-Ọnà & Ìṣòwò Ìbílẹ̀' },
    permissions: [
      { en: 'List traditional crafts, adire textiles, beadwork, and bronze sculptures', yo: 'Fi ọjà ọnà, aṣọ adire, ìlẹ̀kẹ̀, àti idẹ sílẹ̀ fún títà' },
      { en: 'Offer guided cultural walking tours and local heritage experiences', yo: 'Pèsè ìrìn-àjò àṣà àti kíkọ́ ọnà fún àwọn àlejò' },
      { en: 'Manage business directory profile, operating hours, and location contact', yo: 'Ṣàkóso orúkọ iṣòwò, wákàti iṣẹ́, àti àdírẹ́sì' },
      { en: 'Process marketplace orders with automatic community development levy routing', yo: 'Ṣàkóso ìbéèrè ọjà pẹ̀lú owó àgbègbè' },
    ],
    targetAudience: { en: 'Local artisans, guild masters, tour guides, and business owners', yo: 'Àwọn oníṣẹ́-ọnà, olùtọ́sọ́nà, àti oníṣòwò Ikorodu' },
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
      en: '2026 Annual Indigene & Diaspora Membership Levy',
      yo: 'Owó Ọdún Egbe Ọmọ Ìbílẹ̀ & Àjọ Lókè Èré 2026',
    },
    description: {
      en: 'Standard annual civic development levy for all registered Ikorodu indigenes at home and abroad to fund civic infrastructure.',
      yo: 'Owó ọdún fún gbogbo ọmọ Ikorodu nílé àti lókè-èré láti ṣe ìtìlẹ́yìn fún iṣẹ́ àgbègbè.',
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
      en: 'Aga & Ebute Clean Water Solar Borehole Initiative',
      yo: 'Iṣẹ́ Omi Mímọ́ ti Solar ní Aga & Ebute',
    },
    description: {
      en: 'Fundraising campaign to construct 4 high-capacity solar-powered borehole stations across Aga and Ebute quarters.',
      yo: 'Ìpolongo owó fún ìkọ́kọ́ sẹ́ńtà omi mímọ́ solar mẹ́rin ní Aga àti Ebute.',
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
      en: 'Ayangburen Education & Digital Tech Scholarship Fund',
      yo: 'Àpò Ẹ̀kọ́ & Ìmọ̀-Ẹrọ ti Ayangburen',
    },
    description: {
      en: 'Providing full university scholarships and tech bootcamp stipends for talented youth across Ikorodu quarters.',
      yo: 'Pèsè ìfẹ́-ìnọ́wó ẹ̀kọ́ fáfitì àti sẹ́ńtà ìmọ̀-ẹrọ fún àwọn ọdọ́ ní àdúgbò Ikorodu.',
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
    payerEmail: 'member@ikorodu.ng',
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
    payerEmail: 'member@ikorodu.ng',
    amount: 100000,
    currency: 'NGN',
    campaignTitle: 'Aga & Ebute Clean Water Solar Borehole Initiative',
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
      en: 'Aga Water Infrastructure & Solar Pumping Station',
      yo: 'Iṣẹ́ Omi & Sẹ́ńtà Solar ní Aga',
    },
    description: {
      en: 'Construction of deep industrial boreholes, solar generator arrays, and 50,000L elevated water tanks supplying Aga and adjoining compounds.',
      yo: 'Ìkọ́kọ́ sẹ́ńtà omi gígùn, solar, àti tángì omi láti fún àdúgbò Aga ní omi mímọ́.',
    },
    budget: 15000000,
    spentToDate: 10200000,
    location: { en: 'Aga Quarter, Ikorodu', yo: 'Àdúgbò Aga, Ikorodu' },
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
      en: 'Ikorodu Digital Innovation Hub & Vocational Crafts Center',
      yo: 'Sẹ́ńtà Ìmọ̀-Ẹrọ & Ọgbọ́n Ọnà ní Aga',
    },
    description: {
      en: 'Renovation of historic union hall into a modern 50-seat computer center with fiber internet, media recording booth, and textile workshop.',
      yo: 'Ìtúnṣe ilé àgbègbè sí sẹ́ńtà ìmọ̀-ẹrọ kọ̀mpútà 50, mọ́díà, àti workshop aṣọ.',
    },
    budget: 25000000,
    spentToDate: 18500000,
    location: { en: 'Aga / Ebute Axis', yo: 'Aga / Ebute' },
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
        title: { en: 'Delivery of 50 Workstations & High-Speed Broadband Setup', yo: 'Ìgbégá Kọ̀mpútà 50 & Intanẹ́ẹ̀ti' },
        description: { en: 'Installed 50 desktop units, backup inverter batteries, and satellite broadband.', yo: 'A ti fi kọ̀mpútà 50, iná inverter, àti intanẹ́ẹ̀ti sọ́pọ̀.' },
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
    title: { en: 'Ayangburen Royal Undergraduate Engineering Grant 2026', yo: 'Àpò Ẹ̀kọ́ Injinníà ti Ayangburen 2026' },
    fieldOfStudy: { en: 'STEM / Software Engineering / Renewable Energy', yo: 'Injinníà / Ìmọ̀-Ẹrọ / Iná Solar' },
    amountPerAward: 500000,
    deadline: '2026-11-15',
    status: 'open',
    description: {
      en: 'Merit-based financial aid for 20 undergraduate Ikorodu students enrolled in accredited Nigerian universities.',
      yo: 'Ìfẹ́-ìnọ́wó fún àwọn ọmọ ilé-ìwé fáfitì ogún tí ó ń kẹ́kọ̀ọ́ injinníà.',
    },
  },
  {
    id: 'sch-02',
    title: { en: 'Heritage Preservation & Asa Cultural Research Fellowship', yo: 'Àpò Ìwádìí Àṣà & Asa Cultural Research' },
    fieldOfStudy: { en: 'African History / Cultural Studies / Archaeology', yo: 'Ìtàn Áfríkà / Àṣà / Ìwádìí' },
    amountPerAward: 750000,
    deadline: '2026-12-01',
    status: 'open',
    description: {
      en: 'Postgraduate research fellowship supporting documentation of oral traditions, Asa masquerades, and local heritage.',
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

export const sampleVendors: Vendor[] = [
  {
    id: 'vnd-01',
    businessName: { en: 'Ikorodu Royal Crafts Atelier', yo: 'Ilé Aṣọ & Ọnà ti Ikorodu' },
    ownerName: 'Mama Olamide',
    quarter: { en: 'Aga Quarter', yo: 'Àdúgbò Aga' },
    category: 'textiles',
    approved: true,
    rating: 4.9,
    image: 'https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    id: 'vnd-02',
    businessName: { en: 'Ayangburen Sacred Bronze & Bead Crafters', yo: 'Àwọn Oníṣẹ́ Idẹ & Ìlẹ̀kẹ̀ Ayangburen' },
    ownerName: 'Master Artisan Adebayo',
    quarter: { en: 'Ebute Quarter', yo: 'Àdúgbò Ebute' },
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
    vendorName: 'Ikorodu Royal Crafts Atelier',
    title: { en: 'Hand-Dyed Premium Woven Adire Fabric (5 Yards)', yo: 'Aṣọ Adire Ẹlẹ́kọ̀ Mọ́ga (Yààdì 5)' },
    description: {
      en: 'Authentic organic indigo dye pattern handcrafted by traditional female artisans in Ikorodu using resist-wax techniques.',
      yo: 'Aṣọ Adire àtijọ́ ti a fi aró ṣe pẹ̀lú ọgbọ́n Ikorodu.',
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
    vendorName: 'Ayangburen Sacred Bronze & Bead Crafters',
    title: { en: 'Royal Ceremonial Coral Bead Necklace & Crown Set', yo: 'Ìlẹ̀kẹ̀ Ìyùn Ọba & Adé' },
    description: {
      en: 'Hand-strung authentic royal coral beads designed after ancient Ayangburen chieftaincy regalia.',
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
    vendorName: 'Ayangburen Sacred Bronze & Bead Crafters',
    title: { en: 'Miniature Carved Wood Replica of Asa Stilt Masquerade', yo: 'Àwòrán Igi Asa (Mọ̀gún)' },
    description: {
      en: 'Hand-carved hardwood sculpture representing the iconic Asa stilt-walking masquerade of Ikorodu.',
      yo: 'Àwòrán igi fún mọ̀gún Asa ti Ikorodu.',
    },
    price: 45000,
    currency: 'NGN',
    category: 'carving',
    image: 'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    stock: 7,
    featured: true,
  },
  {
    id: 'prd-04',
    vendorId: 'vnd-01',
    vendorName: 'Ikorodu Royal Crafts Atelier',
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
    title: { en: 'Ayangburen Palace Royal Heritage & Cultural Guided Walking Tour', yo: 'Ìrìn-Àjò Mímọ́ Ilé Ayangburen & Àṣà' },
    description: {
      en: 'Exclusive 3-hour guided pilgrimage covering Ayangburen Royal Palace, Ikorodu Town Hall, and historic council halls with an official palace historian.',
      yo: 'Ìrìn-àjò wákàti mẹ́ta pẹ̀lú akọ̀wé ọba sí ilé Ayangburen àti Ikorodu Town Hall.',
    },
    guideName: 'Chief Historian Olabisi',
    duration: { en: '3 Hours', yo: 'Wákàti 3' },
    pricePerPerson: 15000,
    currency: 'NGN',
    capacityPerSlot: 15,
    bookedCount: 6,
    meetingPoint: { en: 'Ayangburen Palace Main Gate, Ikorodu', yo: 'Ẹ̀bá Ilé Ayangburen, Ikorodu' },
    image: 'https://images.pexels.com/photos/38192540/pexels-photo-38192540.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    availableDates: ['2026-11-05', '2026-11-12', '2026-11-19', '2026-11-26'],
  },
  {
    id: 'tour-02',
    title: { en: 'Ebute Waterfront & Asa Cultural Masterclass Tour', yo: 'Ìrìn-Àjò Ebute Waterfront & Asa' },
    description: {
      en: 'Immersive workshop visiting Ebute Ipakodo waterfront and viewing Asa masquerade textile crafters.',
      yo: 'Ìrìn-àjò kíkọ́ ọnà ní Ebute waterfront àti àṣà Asa.',
    },
    guideName: 'Master Artisan Adebayo',
    duration: { en: '4 Hours', yo: 'Wákàti 4' },
    pricePerPerson: 25000,
    currency: 'NGN',
    capacityPerSlot: 10,
    bookedCount: 4,
    meetingPoint: { en: 'Ebute Ipakodo Ferry Terminal Pavilion', yo: 'AgbègbÈ Ebute Ipakodo' },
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
    name: 'Igbe Laara Grand Heritage Hotel & Suites',
    category: { en: 'Hospitality & Accommodation', yo: 'Ilé Ìsora & Àlejò' },
    quarter: { en: 'Aga Quarter', yo: 'Àdúgbò Aga' },
    address: { en: '12 Ayangburen Road, Aga, Ikorodu', yo: '12 Ayangburen Road, Aga, Ikorodu' },
    phone: '+234 803 123 4567',
    hours: { en: '24/7 Daily', yo: 'Wákàti 24 Lójojúmọ́' },
    approved: true,
    description: {
      en: 'Boutique accommodation featuring authentic Yoruba decor, swimming pool, and traditional restaurant near Ayangburen Palace.',
      yo: 'Ilé ìsora pẹ̀lú aṣọ àti ọnà Yorùbá, pool omi, àti onjẹ ìbílẹ̀.',
    },
    image: 'https://images.pexels.com/photos/38192540/pexels-photo-38192540.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    id: 'biz-02',
    name: 'Ebute Waterfront Royal Kitchen & Amala Spot',
    category: { en: 'Restaurants & Traditional Foods', yo: 'Ilé Onjẹ Ìbílẹ̀' },
    quarter: { en: 'Ebute Quarter', yo: 'Àdúgbò Ebute' },
    address: { en: '5 Ebute Waterfront Road, Ikorodu', yo: '5 Ebute Waterfront Road, Ikorodu' },
    phone: '+234 802 987 6543',
    hours: { en: '8:00 AM – 9:00 PM Daily', yo: '8:00 AM – 9:00 PM Lójojúmọ́' },
    approved: true,
    description: {
      en: 'Famous culinary destination serving fresh Amala, Gbegiri, Ewedu, and fresh fish near Ebute waterfront.',
      yo: 'Ilé onjẹ gbajúmọ̀ fún Àmàlà, Gbegiri, Ewewù, àti eja wẹ́ẹ́wẹ́.',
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
    name: { en: 'Ayangburen Royal Palace Complex & Royal Court', yo: 'Ilé Oba Ayangburen' },
    quarter: { en: 'Aga Quarter', yo: 'Àdúgbò Aga' },
    category: { en: 'Royal Palace & Traditional Government', yo: 'Ilé Ọba & Ìṣàkóso' },
    description: {
      en: 'The majestic seat of the Ayangburen of Ikorodu, housing ancestral council courts and royal reception halls.',
      yo: 'Ilé Oba Ayangburen ti Ikorodu, orísun ìṣàkóso àti ọ̀rọ̀ ọba.',
    },
    image: 'https://images.pexels.com/photos/38192540/pexels-photo-38192540.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    coordinates: { lat: 6.616, lng: 3.508 },
    mapQuery: 'Ayangburen+Palace+Ikorodu',
  },
  {
    id: 'lmk-02',
    name: { en: 'Asa Cultural Monument & Ikorodu Town Hall', yo: 'Àwòrán Asa & Town Hall' },
    quarter: { en: 'Aga Quarter', yo: 'Àdúgbò Aga' },
    category: { en: 'Cultural Monument & Civic Center', yo: 'Àwòrán Àṣà & Agbègbè' },
    description: {
      en: 'The landmark civic town hall and monument commemorating Asa cultural heritage and community gatherings in Ikorodu.',
      yo: 'Town Hall àti àwòrán àṣà Asa fún Ikorodu.',
    },
    image: 'https://images.pexels.com/photos/31777375/pexels-photo-31777375.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    coordinates: { lat: 6.618, lng: 3.510 },
    mapQuery: 'Ikorodu+Town+Hall',
  },
  {
    id: 'lmk-03',
    name: { en: 'Ebute Ipakodo Waterfront & Heritage Ferry Wharf', yo: 'Ebute Ipakodo Waterfront' },
    quarter: { en: 'Ebute Quarter', yo: 'Àdúgbò Ebute' },
    category: { en: 'Waterfront & Maritime Gateway', yo: 'Èbúté & Omi' },
    description: {
      en: 'Historic maritime wharf on the Lagos Lagoon connecting Ikorodu trade routes to Lagos and beyond.',
      yo: 'Èbúté Ipakodo ti ó so Ikorodu pọ̀ mọ́ Lagos lórí omi.',
    },
    image: 'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    coordinates: { lat: 6.595, lng: 3.498 },
    mapQuery: 'Ebute+Ipakodo+Ferry+Terminal',
  },
];
