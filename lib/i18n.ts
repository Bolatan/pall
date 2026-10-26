export type Language = 'en' | 'yo';

export type TranslationKey = keyof typeof translations.en;

export const translations = {
  en: {
    'site.name': 'Ile-Ife Platform',
    'site.tagline': 'The Source of Yoruba Civilization',
    'site.description':
      'The official digital home of Ile-Ife — the ancestral cradle of the Yoruba people. Explore the palace of the Ooni, community news, cultural heritage, development projects, and the marketplace.',

    'nav.home': 'Home',
    'nav.palace': 'The Palace',
    'nav.community': 'Community',
    'nav.chiefs': 'Chiefs',
    'nav.heritage': 'Heritage',
    'nav.development': 'Development Union',
    'nav.marketplace': 'Marketplace & Tourism',
    'nav.roles': 'User Roles',
    'nav.contact': 'Contact',

    'lang.toggle': 'Switch language',
    'lang.en': 'English',
    'lang.yo': 'Yorùbá',

    'cta.join': 'Join the Community',
    'cta.support': 'Support a Project',
    'cta.audience': 'Request an Audience',
    'cta.explore': 'Explore the Platform',
    'cta.learnMore': 'Learn More',
    'cta.viewAll': 'View All',
    'cta.readMore': 'Read More',
    'cta.browse': 'Browse Archive',
    'cta.visit': 'Visit Marketplace',
    'cta.contribute': 'Contribute',
    'cta.book': 'Book a Tour',

    'home.hero.title': 'Where the World Began',
    'home.hero.subtitle':
      'Ile-Ife — the sacred origin of the Yoruba people, home of the Ooni, and a living centre of culture, tradition, and community.',
    'home.hero.badge': 'Official Platform of the Ooni\'s Palace',

    'home.quicklinks.palace': 'The Palace',
    'home.quicklinks.palace.desc': 'The Ooni, royal lineage, history, announcements, and audience request.',
    'home.quicklinks.community': 'Community',
    'home.quicklinks.community.desc': 'News, events, and notices from Ile-Ife.',
    'home.quicklinks.heritage': 'Heritage Archive',
    'home.quicklinks.heritage.desc': 'Oriki, proverbs, stories, and festival records.',
    'home.quicklinks.development': 'Development Union',
    'home.quicklinks.development.desc': 'Dues, donations, projects, and transparency.',
    'home.quicklinks.marketplace': 'Marketplace',
    'home.quicklinks.marketplace.desc': 'Adire, beadwork, tours, and local businesses.',

    'home.about.title': 'A Sacred City, A Living Tradition',
    'home.about.body':
      'Ile-Ife is revered as the place where the world began. According to Yoruba tradition, Olodumare sent Oduduwa down from the heavens to create land at Ife. From here, the Yoruba civilisation spread across West Africa and, through the diaspora, across the world. Today, Ile-Ife remains a spiritual and cultural capital, home to the Ooni — the spiritual head of the Yoruba nation.',
    'home.about.stat1.label': 'Years of History',
    'home.about.stat1.value': '1,000+',
    'home.about.stat2.label': 'Quarters (Akoda)',
    'home.about.stat2.value': '13',
    'home.about.stat3.label': 'Festivals Each Year',
    'home.about.stat3.value': '20+',
    'home.about.stat4.label': 'Diaspora Worldwide',
    'home.about.stat4.value': 'Millions',

    'home.news.title': 'Latest News & Announcements',
    'home.news.subtitle': 'Official updates from the palace and the community.',
    'home.events.title': 'Upcoming Events',
    'home.events.subtitle': 'Festivals, meetings, and ceremonies in Ile-Ife.',

    'home.oni.title': 'The Ooni of Ife',
    'home.oni.body':
      'The Ooni of Ife is the traditional ruler and spiritual leader of the Yoruba people. The throne of Oduduwa has been held in unbroken succession for over a thousand years, making it one of the oldest living monarchies in the world.',
    'home.oni.current': 'Current Reign',
    'home.oni.lineage': '51st in the line of Ooni',

    'home.heritage.title': 'Cultural Heritage Archive',
    'home.heritage.subtitle':
      'Preserving the oral knowledge, proverbs, oriki, and traditions of Ile-Ife for future generations.',
    'home.heritage.featured': 'Featured Items',

    'home.cta.title': 'Be Part of the Legacy',
    'home.cta.body':
      'Join the Ile-Ife community. Connect with indigenes at home and in the diaspora, support development projects, and help preserve our heritage.',
    'home.cta.note':
      'Membership is open to all indigenes and residents. Applications are reviewed by the development union.',

    /* Palace section translations */
    'palace.title': 'The Palace of the Ooni of Ife',
    'palace.subtitle':
      'The spiritual seat of the Yoruba nation, where tradition, royal lineage, and governance have been preserved for over a thousand years.',

    'palace.tab.profile': 'Ooni Profile',
    'palace.tab.history': 'Founding & History',
    'palace.tab.lineage': 'Royal Lineage',
    'palace.tab.quarters': 'The Quarters',
    'palace.tab.announcements': 'Palace Statements',
    'palace.tab.gallery': 'Photos & Videos',
    'palace.tab.audience': 'Audience Request',

    'palace.oni.title': 'His Imperial Majesty, Ooni Adeyeye Enitan Ogunwusi Ojaja II',
    'palace.oni.role': 'The 51st Ooni of Ife • Spiritual Head of the Yoruba People',
    'palace.oni.bio':
      'The Ooni of Ife is the traditional ruler and spiritual father of all Yoruba people worldwide. Reigning on the sacred throne of Oduduwa, His Imperial Majesty Ooni Adeyeye Enitan Ogunwusi Ojaja II ascended the throne in 2015 as the 51st Ooni. A champion of youth empowerment, cultural preservation, and interfaith peace, the Ooni bridges ancient Yoruba heritage with modern global diplomacy.',
    'palace.oni.reignLabel': 'Current Reign',
    'palace.oni.reignValue': '2015 – Present',
    'palace.oni.dynastyLabel': 'Ruling House',
    'palace.oni.dynastyValue': 'Giesi Royal House',

    'palace.founding.title': 'The Sacred Founding Story of Ile-Ife',
    'palace.founding.subtitle': 'The origin of the world in Yoruba cosmology and sacred tradition.',
    'palace.founding.body1':
      'According to Yoruba cosmology, before the world existed as land, there was only water and sky. The Supreme Creator, Olodumare, commissioned Oduduwa to descend from the heavens on a golden chain, carrying a bag of sacred earth, a five-toed cockerel, and a palm nut.',
    'palace.founding.body2':
      'At the spot that became Ile-Ife, Oduduwa poured the earth onto the waters, and the five-toed cockerel scratched it across the abyss, expanding it into solid land. The palm nut sprouted into a majestic tree with sixteen branches representing the founding dynasties and quarters. Hence, Ile-Ife translates to "the place of expansion and land creation."',

    'palace.history.title': 'Historical Evolution & Classical Civilization',
    'palace.history.body1':
      'From its sacred founding, Ile-Ife evolved into a powerful city-state and the spiritual cradle of West African civilization. Between the 11th and 15th centuries CE, Ife experienced a golden age of naturalistic sculpture, creating world-famous terracotta and copper alloy heads that amazed global art historians.',
    'palace.history.body2':
      'The city structure was organized around administrative quarters led by high chiefs, establishing a sophisticated system of checks and balances under the Ooni. Today, Ile-Ife stands as both an active modern metropolis and an revered living museum of African kingship.',

    'palace.lineage.title': 'Royal Lineage & Past Oonis of Ife',
    'palace.lineage.subtitle':
      'Explore the unbroken succession of the 51 Ooni of Ife from Oduduwa to the present day.',
    'palace.lineage.searchPlaceholder': 'Search past Oonis by name, reign date, or house...',
    'palace.lineage.filterAll': 'All Monarchs',
    'palace.lineage.note':
      'The throne of Oduduwa has maintained continuous leadership for over ten centuries across four ruling houses: Giesi, Lafogido, Ogboru, and Osinkola.',

    'palace.quarters.title': 'The Quarters of Ile-Ife (Akoda)',
    'palace.quarters.subtitle':
      'Each quarter holds distinct traditional duties, chief leadership, and sacred cultural landmarks.',
    'palace.quarters.chiefTitle': 'Quarter Chief',
    'palace.quarters.landmarkTitle': 'Key Landmark',

    'palace.announcements.title': 'Palace Announcements & Official Statements',
    'palace.announcements.subtitle': 'Official decrees, press releases, and royal statements published by the Ooni\'s Office.',
    'palace.announcements.filterAll': 'All Statements',
    'palace.announcements.filterDecree': 'Royal Decrees',
    'palace.announcements.filterPress': 'Press Releases',
    'palace.announcements.filterStatement': 'Statements',
    'palace.announcements.ref': 'Ref. No',
    'palace.announcements.readFull': 'Read Full Statement',
    'palace.announcements.close': 'Close Statement',

    'palace.gallery.title': 'Palace Media Gallery: Photos & Videos',
    'palace.gallery.subtitle': 'Visual archives of royal festivals, ceremonies, diplomatic audiences, and cultural events.',
    'palace.gallery.filterAllEvents': 'All Events',
    'palace.gallery.filterOlojo': 'Olojo Festival',
    'palace.gallery.filterEdi': 'Edi Festival',
    'palace.gallery.filterAudience': 'Royal Audiences',
    'palace.gallery.filterHeritage': 'Cultural Heritage',
    'palace.gallery.filterYouth': 'Youth & Crafts',
    'palace.gallery.filterAllMedia': 'All Media',
    'palace.gallery.filterPhotos': 'Photos Only',
    'palace.gallery.filterVideos': 'Videos Only',
    'palace.gallery.playVideo': 'Watch Video',

    'palace.audience.title': 'Request a Royal Audience or Appointment',
    'palace.audience.subtitle':
      'Formal audience requests are routed directly to the Principal Secretary to the Ooni of Ife.',
    'palace.audience.routedInfo': 'Routing destination: Palace Secretary Office (secretary@ileife.ng)',
    'palace.audience.name': 'Full Name / Organization',
    'palace.audience.titleRole': 'Title / Rank',
    'palace.audience.contact': 'Email Address & Phone Number',
    'palace.audience.category': 'Purpose Category',
    'palace.audience.catCourtesy': 'Cultural Courtesy Call',
    'palace.audience.catResearch': 'Academic / Heritage Research',
    'palace.audience.catDiplomatic': 'Diplomatic / Official Delegation',
    'palace.audience.catCommunity': 'Community Governance / Chieftaincy',
    'palace.audience.preferredDate': 'Preferred Meeting Date',
    'palace.audience.letter': 'Request Details & Purpose',
    'palace.audience.submitBtn': 'Submit Request to Palace Secretary',
    'palace.audience.successTitle': 'Audience Request Sent to Palace Secretary',
    'palace.audience.successBody':
      'Your request has been successfully routed to the Office of the Palace Secretary. A formal reply will be sent to your provided contact details.',
    'palace.audience.refCode': 'Request Reference',

    'community.title': 'Community Portal',
    'community.subtitle':
      'News, events, and notices from the palace and the people of Ile-Ife.',
    'community.news.title': 'News & Announcements',
    'community.news.search': 'Search news...',
    'community.news.all': 'All Categories',
    'community.news.category.announcement': 'Announcements',
    'community.news.category.event': 'Events',
    'community.news.category.festival': 'Festivals',
    'community.news.category.community': 'Community',
    'community.news.category.development': 'Development',
    'community.news.noResults': 'No news found matching your search.',
    'community.calendar.title': 'Event Calendar',
    'community.calendar.subtitle': 'Upcoming festivals, meetings, and ceremonies.',
    'community.notices.title': 'Urgent Notices',
    'community.notices.subtitle': 'Important announcements that require your attention.',

    'chiefs.title': 'Chiefs Directory',
    'chiefs.subtitle':
      'The traditional council of Ile-Ife, in the order of precedence.',
    'chiefs.profile.title': 'About',
    'chiefs.profile.responsibilities': 'Responsibilities',
    'chiefs.profile.quarter': 'Quarter',
    'chiefs.profile.order': 'Order of Precedence',

    'roles.title': 'User Roles & Governance',
    'roles.subtitle': 'Overview of user roles, capabilities, and access permissions across the Ile-Ife digital platform.',
    'roles.card.permissions': 'Key Permissions & Capabilities',
    'roles.card.scope': 'Access Scope',
    'roles.filter.all': 'All Roles',

    'heritage.title': 'Cultural Heritage Archive',
    'heritage.subtitle':
      'A living archive of the oral knowledge, proverbs, stories, oriki, and festival traditions of Ile-Ife.',
    'heritage.search': 'Search heritage items...',
    'heritage.filter.all': 'All Types',
    'heritage.filter.allLang': 'All Languages',
    'heritage.noResults': 'No items found matching your search.',
    'heritage.membersOnly': 'Members Only',
    'heritage.restricted': 'Restricted',
    'heritage.loginPrompt': 'Please log in to view this item.',

    'contact.title': 'Contact the Palace & Administrative Offices',
    'contact.subtitle':
      'Reach the Ooni\'s palace, chat via WhatsApp, make calls, or locate us in Enuwa, Ile-Ife.',
    'contact.info.title': 'Palace Contact Details',
    'contact.info.address': 'Ooni\'s Palace, Enuwa, Ile-Ife, Osun State, Nigeria',
    'contact.info.phone': 'Palace Office Phone',
    'contact.info.email': 'Official Palace Email',
    'contact.info.secretaryEmail': 'Palace Secretary Email',
    'contact.info.whatsapp': 'WhatsApp Contact Line',
    'contact.info.whatsappChat': 'Chat with Palace Secretary on WhatsApp',
    'contact.info.hours': 'Administrative Office Hours',
    'contact.info.hoursValue': 'Monday – Friday: 9:00 AM – 4:00 PM WAT',
    'contact.map.title': 'Interactive Map & Location',
    'contact.audience.title': 'Audience Form Routed to Palace Secretary',
    'contact.audience.subtitle':
      'Fill in this official form to request a meeting with the Palace. It is directly routed to secretary@ileife.ng.',
    'contact.audience.name': 'Full Name',
    'contact.audience.contact': 'Email or Phone Number',
    'contact.audience.purpose': 'Purpose of Meeting',
    'contact.audience.date': 'Preferred Date',
    'contact.audience.message': 'Additional Notes',
    'contact.audience.submit': 'Send to Palace Secretary',
    'contact.audience.success.title': 'Message Transmitted to Palace Secretary',
    'contact.audience.success.body':
      'Your message has been delivered to the Palace Secretary. You will receive an official response shortly.',
    'contact.audience.success.another': 'Submit Another Request',
    'contact.audience.error.required': 'Please fill in all required fields.',
    'contact.audience.error.name': 'Please enter your full name.',
    'contact.audience.error.contact': 'Please enter your email or phone number.',
    'contact.audience.error.purpose': 'Please describe the purpose of your meeting.',

    'footer.about': 'The official digital platform of Ile-Ife, the ancestral home of the Yoruba people.',
    'footer.links.palace': 'The Palace',
    'footer.links.community': 'Community',
    'footer.links.chiefs': 'Chiefs',
    'footer.links.heritage': 'Heritage',
    'footer.links.roles': 'User Roles',
    'footer.links.contact': 'Contact',
    'footer.modules.title': 'Platform Modules',
    'footer.modules.palace': 'Palace & Public Site',
    'footer.modules.community': 'Community Portal',
    'footer.modules.heritage': 'Heritage Archive',
    'footer.modules.development': 'Development Union',
    'footer.modules.marketplace': 'Marketplace & Tourism',
    'footer.newsletter.title': 'Stay Connected',
    'footer.newsletter.body': 'Receive palace announcements and community news.',
    'footer.newsletter.placeholder': 'Your email',
    'footer.newsletter.button': 'Subscribe',
    'footer.rights': 'All rights reserved.',
    'footer.disclaimer':
      'A platform for the Ooni\'s palace and the people of Ile-Ife.',

    'common.by': 'By',
    'common.on': 'on',
    'common.attending': 'attending',
    'common.free': 'Free',
    'common.contributor': 'Contributor',
    'common.language': 'Language',
    'common.back': 'Back',

    /* Development Union section translations */
    'dev.title': 'Ile-Ife Development Union & Diaspora Platform',
    'dev.subtitle': 'Uniting Ife indigenes worldwide to finance civic infrastructure, track project milestones, and support youth education.',
    'dev.tab.campaigns': 'Dues & Campaigns',
    'dev.tab.projects': 'Project Transparency',
    'dev.tab.scholarships': 'Scholarships',
    'dev.tab.history': 'My Payment History',
    'dev.tab.offline': 'Record Offline Payment',

    'dev.campaigns.title': 'Active Dues & Fundraising Campaigns',
    'dev.campaigns.target': 'Target Goal',
    'dev.campaigns.raised': 'Raised to Date',
    'dev.campaigns.donors': 'Contributors',
    'dev.campaigns.deadline': 'Deadline',
    'dev.campaigns.payBtn': 'Pay / Donate Online',

    'dev.projects.title': 'Community Development Projects & Milestone Ledger',
    'dev.projects.budget': 'Total Budget',
    'dev.projects.spent': 'Spent to Date',
    'dev.projects.progress': 'Completion Progress',
    'dev.projects.updates': 'Project Milestone Updates',

    'dev.scholarship.title': 'Royal Education Grants & Tech Scholarships',
    'dev.scholarship.applyBtn': 'Submit Scholarship Application',
    'dev.scholarship.award': 'Award Amount',

    /* Marketplace section translations */
    'mkt.title': 'Tourism, Craft Marketplace & Business Directory',
    'mkt.subtitle': 'Explore authentic Ife craftwork, book guided cultural tours, and discover local businesses.',
    'mkt.tab.products': 'Crafts & Textiles',
    'mkt.tab.tours': 'Guided Tours',
    'mkt.tab.directory': 'Local Business Directory',
    'mkt.tab.landmarks': 'Sacred Landmarks & Shrines',
    'mkt.tab.vendor': 'Become a Vendor',

    'mkt.cart.title': 'Shopping Cart',
    'mkt.cart.empty': 'Your cart is empty.',
    'mkt.cart.checkout': 'Proceed to Checkout',
    'mkt.products.addCart': 'Add to Cart',
    'mkt.products.stock': 'In Stock',
    'mkt.products.outOfStock': 'Out of Stock',

    'mkt.tours.bookBtn': 'Book Tour Slot',
    'mkt.tours.guide': 'Tour Guide',
    'mkt.tours.duration': 'Duration',
    'mkt.tours.meeting': 'Meeting Point',
    'mkt.tours.slots': 'Remaining Slots',

    'mkt.directory.search': 'Search businesses by name, category, or quarter...',
    'mkt.landmarks.title': 'Sacred Shrines & Historic Landmarks',
  },
  yo: {
    'site.name': 'Ilẹ̀ Ifẹ̀',
    'site.tagline': 'Orísun Àwọn Yorùbá',
    'site.description':
      'Ilé ìkẹ́kọ̀ àti ìpínlẹ̀ òde-óní ti Ilẹ̀ Ifẹ̀ — orísun àwọn Yorùbá. Ṣàwárí ohùn ọba Ooni, ìròyìn àgbègbè, àṣà, àti ọjà.',

    'nav.home': 'Ilé',
    'nav.palace': 'Ooni',
    'nav.community': 'Àgbègbè',
    'nav.chiefs': 'Ìjòyè',
    'nav.heritage': 'Àṣà',
    'nav.development': 'Egbe Àgbàlàgbe',
    'nav.marketplace': 'Ọjà & Ìrìn-Àjò',
    'nav.roles': 'Ipò Oníṣe',
    'nav.contact': 'Ìkànnà',

    'lang.toggle': 'Yí padà èdè',
    'lang.en': 'English',
    'lang.yo': 'Yorùbá',

    'cta.join': 'Darapọ̀ Mọ́ Àgbègbè',
    'cta.support': 'Ṣàtìlẹ́yìn Iṣẹ́ Àjègbè',
    'cta.audience': 'Béèrè Ìpàdé',
    'cta.explore': 'Ṣàwárí',
    'cta.learnMore': 'Kọ́ Diẹ̀ Sii',
    'cta.viewAll': 'Wo Gbogbo Rẹ̀',
    'cta.readMore': 'Ka Diẹ̀ Sii',
    'cta.browse': 'Wo Àkójọ́pọ̀',
    'cta.visit': 'Lọ Sí Ọjà',
    'cta.contribute': 'Dàpọ̀',
    'cta.book': 'Ṣàtẹ́jú Ìrìn-àjò',

    'home.hero.title': 'Níbití Ayé Bẹ̀rẹ̀',
    'home.hero.subtitle':
      'Ilẹ̀ Ifẹ̀ — orísun àwọn Yorùbá, ilé Ooni, àti ibi àṣà, àṣà, àti àgbègbè.',
    'home.hero.badge': 'Ilé Ìkẹ́kọ̀ ti Ooni',

    'home.quicklinks.palace': 'Ooni',
    'home.quicklinks.palace.desc': 'Ooni, ìran ọba, ìtàn, ìkéde, àti ìbéèrè ìpàdé.',
    'home.quicklinks.community': 'Àgbègbè',
    'home.quicklinks.community.desc': 'Ìròyìn, àlejò, àti ìkéde ti Ilẹ̀ Ifẹ̀.',
    'home.quicklinks.heritage': 'Àkójọ́ Àṣà',
    'home.quicklinks.heritage.desc': 'Oríkì, òwe, ìtàn, àti ìgbékalẹ̀ àjọyọ.',
    'home.quicklinks.development': 'Egbe Àgbàlàgbe',
    'home.quicklinks.development.desc': 'Owó ọdún, ìfẹ́yìn, iṣẹ́, àti òótọ́.',
    'home.quicklinks.marketplace': 'Ọjà',
    'home.quicklinks.marketplace.desc': 'Adire, ìlẹ̀kẹ̀, ìrìn-àjò, àti iṣẹ́ agbègbè.',

    'home.about.title': 'Ìlú Mímọ́, Àṣà Àtí Pẹ̀',
    'home.about.body':
      'Ilẹ̀ Ifẹ̀ ni a ń lò pé ni ibi tí ayé bẹ̀rẹ̀. Gẹ́gẹ́ bí ìtàn Yorùbá, Olódùmarè rán Odùduwà wá láti ọ̀run láti dá ilẹ̀ ní Ifẹ̀. Láti ibẹ̀, àṣà Yorùbá tàn káàkiri ilẹ̀ Yorùbá àti gbogbo ayé. Lónìí, Ilẹ̀ Ifẹ̀ jẹ́ orísun ẹ̀mí àti àṣà, ilé Ooni — olórí ẹ̀mí àwọn Yorùbá.',
    'home.about.stat1.label': 'Ọdún Ìtàn',
    'home.about.stat1.value': '1,000+',
    'home.about.stat2.label': 'Àdúgbò',
    'home.about.stat2.value': '13',
    'home.about.stat3.label': 'Àjọyọ̀ Ọdún',
    'home.about.stat3.value': '20+',
    'home.about.stat4.label': 'Àjọ Yorùbá Lókè Èré',
    'home.about.stat4.value': 'Mílíọ̀nù',

    'home.news.title': 'Ìròyìn Àtijọ́ àti Ìkéde',
    'home.news.subtitle': 'Ìmúyẹ̀ láti ọ̀dọ̀ ọba àti àgbègbè.',
    'home.events.title': 'Àlejò Tó ń Bọ̀',
    'home.events.subtitle': 'Àjọyọ̀, ìpàdé, àti ayẹyẹ ní Ilẹ̀ Ifẹ̀.',

    'home.oni.title': 'Ooni Ilẹ̀ Ifẹ̀',
    'home.oni.body':
      'Ooni Ilẹ̀ Ifẹ̀ ni olórí àtijọ́ àti olórí ẹ̀mí àwọn Yorùbá. Ìgboyà Odùduwà ti wà fún ọgọ́rùn-ọdún lọ́wọ́, ó sì jẹ́ ọ̀kan nínú àwọn ọba tí ó pẹ́ jùlọ ní ayé.',
    'home.oni.current': 'Ìjọba Lọ́wọ́lọ́wọ́',
    'home.oni.lineage': 'Ẹ̀kẹtàlélọ́gọ́ta nínú ìran Ooni',

    'home.heritage.title': 'Àkójọ́ Àṣà',
    'home.heritage.subtitle':
      'Ìdàpọ̀ ìmọ̀ ẹnu, òwe, oríkì, àti àṣà Ilẹ̀ Ifẹ̀ fún àwọn ọmọ-eyín.',
    'home.heritage.featured': 'Àwọn Ohun Pàtàkì',

    'home.cta.title': 'Jẹ́ Ara Àṣà Wa',
    'home.cta.body':
      'Darapọ̀ mọ́ àgbègbè Ilẹ̀ Ifẹ̀. Ṣèbá àwọn ọmọ bíbí nílé àti lókè-èré, ṣàtìlẹ́yìn iṣẹ́, kọ́ sì dàpọ̀ mọ́ àṣà wa.',
    'home.cta.note':
      'Ẹgbẹ́ ṣí sí gbogbo àwọn ọmọ bíbí àti àwọn tí ń gbé. Àwọn ìfágbẹ̀yìn ń ṣàyẹ̀wò.',

    /* Palace section translations */
    'palace.title': 'Ilé Ooni Ilẹ̀ Ifẹ̀',
    'palace.subtitle':
      'Orísun ẹ̀mí àwọn Yorùbá, níbití àṣà, ìran ọba, àti ìṣàkóso ti wà fún ọgọ́rùn-ọdún.',

    'palace.tab.profile': 'Àkọọ́lẹ̀ Ooni',
    'palace.tab.history': 'Ìdásílẹ̀ & Ìtàn',
    'palace.tab.lineage': 'Ìran Ọba',
    'palace.tab.quarters': 'Àwọn Àdúgbò',
    'palace.tab.announcements': 'Ìkéde Ọba',
    'palace.tab.gallery': 'Àwòrán & Fídíò',
    'palace.tab.audience': 'Ìbéèrè Ìpàdé',

    'palace.oni.title': 'Ọba Ooni Adeyeye Enitan Ogunwusi Ojaja II',
    'palace.oni.role': 'Ooni Ẹ̀kẹerìndínlọ́gọ́ta ti Ilẹ̀ Ifẹ̀ • Olórí Ẹ̀mí Àwọn Yorùbá',
    'palace.oni.bio':
      'Ooni Ilẹ̀ Ifẹ̀ ni olórí àtijọ́ àti bábá ẹ̀mí gbogbo Yorùbá ní àgbáyé. Ní orí adé Odùduwà, Ooni Adeyeye Enitan Ogunwusi Ojaja II gun adé ní ọdún 2015 gẹ́gẹ́ bí Ooni ẹ̀kẹerìndínlọ́gọ́ta. Ó ń ṣe ìtìlẹ́yìn fún àwọn ọdọ́, àṣà, àti àlàáfíà ní àgbáyé.',
    'palace.oni.reignLabel': 'Ìjọba Lọ́wọ́lọ́wọ́',
    'palace.oni.reignValue': '2015 – Lọ́wọ́lọ́wọ́',
    'palace.oni.dynastyLabel': 'Ilé Ọba',
    'palace.oni.dynastyValue': 'Ilé Ọba Giesi',

    'palace.founding.title': 'Ìtàn Mímọ́ Ìdásílẹ̀ Ilẹ̀ Ifẹ̀',
    'palace.founding.subtitle': 'Orísun ayé nínú ìtàn Yorùbá àti àṣà mímọ́.',
    'palace.founding.body1':
      'Gẹ́gẹ́ bí ìtàn Yorùbá, kí ayé tó wà, omi àti ọ̀run nìkan ni ó wà. Olódùmarè rán Odùduwà láti ọ̀run lórí ẹ̀wọ̀n gọ̀òdù pẹ̀lú àpò ilẹ̀ mímọ́, àkùkọ ẹsẹ̀ márùn-ún, àti ọ̀pẹ̀.',
    'palace.founding.body2':
      'Ní ibi tí ó di Ilẹ̀ Ifẹ̀, Odùduwà da ilẹ̀ sí lórí omi, àkùkọ sì kọ́ ọ́ káàkiri, ó sì di ilẹ̀ gbígbẹ. Ọ̀pẹ̀ náà hu pẹ̀lú ẹ̀ka mẹ́rìnlélógún. Ìdí nìyẹn tí Ilẹ̀ Ifẹ̀ fi n jẹ́ "ibi tí ilẹ̀ ti fẹ̀."',

    'palace.history.title': 'Ìlọsíwájú Ìtàn & Ọnà Àtijọ́',
    'palace.history.body1':
      'Láti ìbẹ̀rẹ̀ mímọ́ yìí, Ilẹ̀ Ifẹ̀ dàgbà sí ìlú ńlá àti orísun ìmọ̀ ní Áfríkà. Ní ọdún 1100 sí 1500, Ifẹ̀ ṣe àwọn idẹ àti amọ tí ó yà àgbáyé lẹ́rù pẹ̀lú ọnà wọn.',
    'palace.history.body2':
      'Ìlú náà pín sí àdúgbò pẹ̀lú àwọn ìjòyè àgbà tí ó ń ṣe ìṣàkóso pẹ̀lú Ooni. Lónìí, Ilẹ̀ Ifẹ̀ jẹ́ ìlú òde-ọnà àti ilé àṣà ọba.',

    'palace.lineage.title': 'Ìran Ọba & Àwọn Ooni Àtijọ́',
    'palace.lineage.subtitle':
      'Ṣàwárí àtòjọ àwọn Ooni mẹ́tàlélọ́gọ́ta láti Odùduwà títí dé lónìí.',
    'palace.lineage.searchPlaceholder': 'Wá Ooni nípa orúkọ, ọdún, tàbí ilé ọba...',
    'palace.lineage.filterAll': 'Gbogbo Ọba',
    'palace.lineage.note':
      'Adé Odùduwà ti wà ní ìgbésẹ̀ fún ọgọ́rùn-ọdún lọ́wọ́ ní ilé ọba mẹ́rin: Giesi, Lafogido, Ogboru, àti Osinkola.',

    'palace.quarters.title': 'Àwọn Àdúgbò Ilẹ̀ Ifẹ̀ (Akoda)',
    'palace.quarters.subtitle':
      'Àdúgbò kọ̀ọ̀kan ní iṣẹ́ ìpìlẹ̀, ìjòyè, àti ibi mímọ́ rẹ̀.',
    'palace.quarters.chiefTitle': 'Ìjòyè Àdúgbò',
    'palace.quarters.landmarkTitle': 'Ibi Mímọ́ Pàtàkì',

    'palace.announcements.title': 'Ìkéde Ọba & Ọ̀rọ̀ Aṣojú',
    'palace.announcements.subtitle': 'Ìkéde mímọ́, ọ̀rọ̀ aṣojú, àti ìpinnu ti ọ́fíìsì Ooni gbé jáde.',
    'palace.announcements.filterAll': 'Gbogbo Ìkéde',
    'palace.announcements.filterDecree': 'Ìkéde Ọba',
    'palace.announcements.filterPress': 'Ọ̀rọ̀ Mọ́díà',
    'palace.announcements.filterStatement': 'Ọ̀rọ̀ Aṣojú',
    'palace.announcements.ref': 'Nọ́mbà Ìkànnà',
    'palace.announcements.readFull': 'Ka Ìkéde Kíkún',
    'palace.announcements.close': 'Tì Ìkéde',

    'palace.gallery.title': 'Àwòrán & Fídíò Ilé Ọba',
    'palace.gallery.subtitle': 'Àkójọ́ fọ́tò àti fídíò lórí àjọyọ̀ ọba, ìpàdé, àti àṣà.',
    'palace.gallery.filterAllEvents': 'Gbogbo Àlejò',
    'palace.gallery.filterOlojo': 'Àjọyọ̀ Olojo',
    'palace.gallery.filterEdi': 'Àjọyọ̀ Edi',
    'palace.gallery.filterAudience': 'Ìpàdé Ọba',
    'palace.gallery.filterHeritage': 'Àṣà àti Oríkì',
    'palace.gallery.filterYouth': 'Ọgbọ́n Ọdọ́',
    'palace.gallery.filterAllMedia': 'Gbogbo Mọ́díà',
    'palace.gallery.filterPhotos': 'Fọ́tò Nìkan',
    'palace.gallery.filterVideos': 'Fídíò Nìkan',
    'palace.gallery.playVideo': 'Horí Fídíò',

    'palace.audience.title': 'Béèrè Ìpàdé pẹ̀lú Ooni',
    'palace.audience.subtitle':
      'Ìbéèrè ìpàdé ń lọ sí ọ́fíìsì Akọ̀wé Àgbà ti Ooni Ilẹ̀ Ifẹ̀.',
    'palace.audience.routedInfo': 'Ibi tí ó ń lọ: Ọ́fíìsì Akọ̀wé Ọba (secretary@ileife.ng)',
    'palace.audience.name': 'Orúkọ Kíkún / Àjọ',
    'palace.audience.titleRole': 'Oyè / Ipò',
    'palace.audience.contact': 'Ìméèlì & Fọ́ǹu',
    'palace.audience.category': 'Ìdí Ìpàdé',
    'palace.audience.catCourtesy': 'Ìkíni Àṣà',
    'palace.audience.catResearch': 'Ìwádìí Ìtàn & Àṣà',
    'palace.audience.catDiplomatic': 'Ìpàdé Aṣojú Ìjọba',
    'palace.audience.catCommunity': 'Ìṣàkóso Àdúgbò & Oyè',
    'palace.audience.preferredDate': 'Ọjọ́ Tó Fẹ̀rẹ̀',
    'palace.audience.letter': 'Àlàyé Ìbéèrè Ìpàdé',
    'palace.audience.submitBtn': 'Fi Ìbéèrè Ránṣẹ́ sí Akọ̀wé Ọba',
    'palace.audience.successTitle': 'A ti fi Ìbéèrè Ránṣẹ́ sí Akọ̀wé Ọba',
    'palace.audience.successBody':
      'A ti fi ìbéèrè rẹ ránṣẹ́ sí Akọ̀wé Ọba. Ìfèsì yóò wá sí ìméèlì tàbí fọ́ǹu rẹ.',
    'palace.audience.refCode': 'Nọ́mbà Ìkànnà',

    'community.title': 'Àgbègbè',
    'community.subtitle': 'Ìròyìn, àlejò, àti ìkéde láti ọba àti àgbègbè.',
    'community.news.title': 'Ìròyìn àti Ìkéde',
    'community.news.search': 'Ìròyìn wá...',
    'community.news.all': 'Gbogbo Ẹ̀ka',
    'community.news.category.announcement': 'Ìkéde',
    'community.news.category.event': 'Àlejò',
    'community.news.category.festival': 'Àjọyọ̀',
    'community.news.category.community': 'Àgbègbè',
    'community.news.category.development': 'Ìdàgbà',
    'community.news.noResults': 'Kò sí ìròyìn bí ìbéèrè rẹ.',
    'community.calendar.title': 'Ìkànnà Àlejò',
    'community.calendar.subtitle': 'Àjọyọ̀, ìpàdé, àti ayẹyẹ tó ń bọ̀.',
    'community.notices.title': 'Ìkéde Pàtàkì',
    'community.notices.subtitle': 'Ìkéde pàtàkì tí ó nílò àkíyèsí rẹ.',

    'chiefs.title': 'Àtòjọ Ìjòyè',
    'chiefs.subtitle': 'Ìgbìmọ̀ àtijọ́ Ilẹ̀ Ifẹ̀, nípa ìpìnrọ̀.',
    'chiefs.profile.title': 'Nípa',
    'chiefs.profile.responsibilities': 'Ìṣẹ́',
    'chiefs.profile.quarter': 'Àdúgbò',
    'chiefs.profile.order': 'Ìpìnrọ̀',

    'roles.title': 'Àwọn Ipò Oníṣe & Ìṣàkóso',
    'roles.subtitle': 'Àtòjọ àwọn ipò oníṣe, ẹ̀tọ̀ àti àyè lórí ilé ìkẹ́kọ̀ Ilẹ̀ Ifẹ̀.',
    'roles.card.permissions': 'Àwọn Ẹ̀tọ̀ Pàtàkì',
    'roles.card.scope': 'Ìpín Àyè',
    'roles.filter.all': 'Gbogbo Ipò',

    'heritage.title': 'Àkójọ́ Àṣà',
    'heritage.subtitle':
      'Àkójọ́ ìmọ̀ ẹnu, òwe, ìtàn, oríkì, àti àṣà Ilẹ̀ Ifẹ̀.',
    'heritage.search': 'Ìròyìn wá...',
    'heritage.filter.all': 'Gbogbo Iru',
    'heritage.filter.allLang': 'Gbogbo Èdè',
    'heritage.noResults': 'Kò sí ohun bí ìbéèrè rẹ.',
    'heritage.membersOnly': 'Ẹgbẹ́ Nìkan',
    'heritage.restricted': 'Àdénẹ́nu',
    'heritage.loginPrompt': 'Jọwọ̀ wọ́ láti wò èyí.',

    'contact.title': 'Ìkànnà Ọba & Ọ́fíìsì Ìṣàkóso',
    'contact.subtitle':
      'Kàn sí ilé Ooni, spọ̀ pẹ̀lú wa lórí WhatsApp, fọ́ǹu, tàbí wá a wa ní Enuwa, Ilẹ̀ Ifẹ̀.',
    'contact.info.title': 'Ìkànnà Ọba Kíkún',
    'contact.info.address': 'Ilé Ooni, Enuwa, Ilẹ̀ Ifẹ̀, Ìpínlẹ̀ Ọ̀ṣun, Nàìjíríà',
    'contact.info.phone': 'Fọ́ǹu Ọ́fíìsì Ọba',
    'contact.info.email': 'Ìméèlì Ọba',
    'contact.info.secretaryEmail': 'Ìméèlì Akọ̀wé Ọba',
    'contact.info.whatsapp': 'Láìnì WhatsApp Ọba',
    'contact.info.whatsappChat': 'Sọ̀rọ̀ pẹ̀lú Akọ̀wé Ọba lórí WhatsApp',
    'contact.info.hours': 'Wákàti Iṣẹ́ Ọ́fíìsì',
    'contact.info.hoursValue': 'Àbámẹ́ta – Ẹtị̀: 9:00 AM – 4:00 PM WAT',
    'contact.map.title': 'Agbègbè Ilé Ooni lórí Màápu',
    'contact.audience.title': 'Fọ́ọ̀mù Ìpàdé ti Akọ̀wé Ọba',
    'contact.audience.subtitle':
      'Kọ fọ́ọ̀mù yìí láti béèrè ìpàdé pẹ̀lú Ooni. Ó ń lọ tààrà sí secretary@ileife.ng.',
    'contact.audience.name': 'Orúkọ Kíkún',
    'contact.audience.contact': 'Ìméèlì tàbí Fọ́ǹu',
    'contact.audience.purpose': 'Ìdí Ìpàdé',
    'contact.audience.date': 'Ọjọ́ Tó Fẹ̀rẹ̀',
    'contact.audience.message': 'Àlàyé Diẹ̀ Sii',
    'contact.audience.submit': 'Fi Ránṣẹ́ sí Akọ̀wé Ọba',
    'contact.audience.success.title': 'A ti Fi Ìṣẹ́ Ránṣẹ́ sí Akọ̀wé Ọba',
    'contact.audience.success.body':
      'A ti fi ìṣẹ́ rẹ ránṣẹ́ sí Akọ̀wé Ọba. Ìfèsì yóò wá sí ọ lọ́ọ́lọ́ọ́.',
    'contact.audience.success.another': 'Fi Ìbéèrè Mìíràn Ránṣẹ́',
    'contact.audience.error.required': 'Jọwọ̀ kó gbogbo àyè pàtàkì.',
    'contact.audience.error.name': 'Jọwọ̀ tè orúkọ rẹ̀.',
    'contact.audience.error.contact': 'Jọwọ̀ tè ìméèlì tàbí fọ́ǹu rẹ̀.',
    'contact.audience.error.purpose': 'Jọwọ̀ sàlàyé ìdí ìpàdé rẹ.',

    'footer.about': 'Ilé ìkẹ́kọ̀ òde-ọnà ti Ilẹ̀ Ifẹ̀, orísun àwọn Yorùbá.',
    'footer.links.palace': 'Ooni',
    'footer.links.community': 'Àgbègbè',
    'footer.links.chiefs': 'Ìjòyè',
    'footer.links.heritage': 'Àṣà',
    'footer.links.roles': 'Ipò Oníṣe',
    'footer.links.contact': 'Ìkànnà',
    'footer.modules.title': 'Àwọn Ìpìlẹ̀',
    'footer.modules.palace': 'Ilé Ọba',
    'footer.modules.community': 'Àgbègbè',
    'footer.modules.heritage': 'Àṣà',
    'footer.modules.development': 'Egbe Àgbàlàgbe',
    'footer.modules.marketplace': 'Ọjà àti Ìrìn-àjò',
    'footer.newsletter.title': 'Dákàràkọ̀',
    'footer.newsletter.body': 'Gba ìkéde ọba àti ìròyìn àgbègbè.',
    'footer.newsletter.placeholder': 'Ìméèlì rẹ̀',
    'footer.newsletter.button': 'Dápadà',
    'footer.rights': 'Gbogbo ẹ̀tọ̀.',
    'footer.disclaimer': 'Ilé ìkẹ́kọ̀ fún Ooni àti àwọn ènìyàn Ilẹ̀ Ifẹ̀.',

    'common.by': 'Ní',
    'common.on': 'ní',
    'common.attending': 'ń lọ',
    'common.free': 'Láìsí owó',
    'common.contributor': 'Aláfarawà',
    'common.language': 'Èdè',
    'common.back': 'Pada',

    /* Development Union section translations */
    'dev.title': 'Egbe Àgbàlàgbe Ilẹ̀ Ifẹ̀ & Àjọ Lókè Èré',
    'dev.subtitle': 'Mú gbogbo ọmọ Ilẹ̀ Ifẹ̀ nílé àti lókè-èré ṣọ̀kan láti pèsè owó fún iṣẹ́ àgbègbè àti ẹ̀kọ́ ọdọ́.',
    'dev.tab.campaigns': 'Owó Ọdún & Ìpolongo',
    'dev.tab.projects': 'Òótọ́ Iṣẹ́ Àgbègbè',
    'dev.tab.scholarships': 'Àpò Ẹ̀kọ́',
    'dev.tab.history': 'Àkọọ́lẹ̀ Owó Mi',
    'dev.tab.offline': 'Kọ́ Owó Cash / Bank Transfer',

    'dev.campaigns.title': 'Owó Ọdún & Ìpolongo Tó Lọ́wọ́',
    'dev.campaigns.target': 'Àpò Tí À Ń Wá',
    'dev.campaigns.raised': 'Owó Tí A Ti Ri',
    'dev.campaigns.donors': 'Àwọn Tí Ó Dá',
    'dev.campaigns.deadline': 'Ọjọ́ Ìparí',
    'dev.campaigns.payBtn': 'San Owó lórí Intanẹ́ẹ̀ti',

    'dev.projects.title': 'Iṣẹ́ Àgbègbè & Àkọọ́lẹ̀ Ìgbésẹ̀',
    'dev.projects.budget': 'Àpò Owó Kíkún',
    'dev.projects.spent': 'Owó Tí A Ti Ná',
    'dev.projects.progress': 'Ìlọsíwájú',
    'dev.projects.updates': 'Ìmúyẹ̀ Ìgbésẹ̀ Iṣẹ́',

    'dev.scholarship.title': 'Àpò Ẹ̀kọ́ Ọba & Ìmọ̀-Ẹrọ',
    'dev.scholarship.applyBtn': 'Fi Ìbéèrè Ẹ̀kọ́ Ránṣẹ́',
    'dev.scholarship.award': 'Owó Ẹ̀kọ́',

    /* Marketplace section translations */
    'mkt.title': 'Ọjà Ọnà, Ìrìn-Àjò & Àtòjọ Oníṣẹ́',
    'mkt.subtitle': 'Ṣàwárí aṣọ Adire, ìlẹ̀kẹ̀, fọ̀ọ̀mù ìrìn-àjò mímọ́, àti àwọn oníṣẹ́ ní Ilẹ̀ Ifẹ̀.',
    'mkt.tab.products': 'Aṣọ & Ọnà',
    'mkt.tab.tours': 'Ìrìn-Àjò Mímọ́',
    'mkt.tab.directory': 'Àtòjọ Oníṣẹ́ Àgbègbè',
    'mkt.tab.landmarks': 'Àwọn Ibi Mímọ́ & Àwòrán',
    'mkt.tab.vendor': 'Kọ́ Ọjà Rẹ',

    'mkt.cart.title': 'Àpò Ọjà Rẹ',
    'mkt.cart.empty': 'Àpò ọjà rẹ ṣófo.',
    'mkt.cart.checkout': 'San Owó Ọjà',
    'mkt.products.addCart': 'Fi sí Àpò Ọjà',
    'mkt.products.stock': 'Ó Wà Ní Ọjà',
    'mkt.products.outOfStock': 'Tán Ní Ọjà',

    'mkt.tours.bookBtn': 'Ṣàtẹ́jú Ìrìn-Àjò',
    'mkt.tours.guide': 'Aṣojú Ìrìn-Àjò',
    'mkt.tours.duration': 'Àkókò',
    'mkt.tours.meeting': 'Ibi Ìpàdé',
    'mkt.tours.slots': 'Àyè Tí Ó Kù',

    'mkt.directory.search': 'Wá iṣẹ́ nípa orúkọ, ẹ̀ka, tàbí àdúgbò...',
    'mkt.landmarks.title': 'Àwọn Ibi Mímọ́ & Àwòrán Ìtàn',
  },
} as const;
