import { Bilingual } from './data';

export type VendorCategory = 'crafts' | 'textiles' | 'sculpture' | 'tours' | 'services';

export type Vendor = {
  id: string;
  businessName: Bilingual;
  ownerName: string;
  email: string;
  phone: string;
  quarter: Bilingual;
  category: VendorCategory;
  approved: boolean;
  rating: number;
  image: string;
  createdAt: string;
};

export type ProductCategory = 'adire' | 'beadwork' | 'carving' | 'bronze' | 'souvenir';

export type Product = {
  id: string;
  vendorId: string;
  vendorName: string;
  title: Bilingual;
  description: Bilingual;
  price: number;
  currency: 'NGN' | 'USD';
  category: ProductCategory;
  image: string;
  stock: number;
  featured?: boolean;
  createdAt?: string;
};

export type OrderItem = {
  productId: string;
  productTitle: string;
  vendorId: string;
  vendorName: string;
  price: number;
  quantity: number;
};

export type OrderStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export type Order = {
  id: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  items: OrderItem[];
  subtotal: number;
  communityLevyAmount: number;
  totalAmount: number;
  status: OrderStatus;
  paymentRef: string;
  createdAt: string;
};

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
  createdAt?: string;
};

export type TourBooking = {
  id: string;
  tourId: string;
  tourTitle: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  date: string;
  guestsCount: number;
  totalPrice: number;
  status: 'CONFIRMED' | 'CANCELLED';
  createdAt: string;
};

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
  createdAt?: string;
};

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

export type LevyConfig = {
  enabled: boolean;
  percentage: number; // e.g., 5 for 5%
};

// Initial Seed Data
export const initialVendors: Vendor[] = [
  {
    id: 'vnd-01',
    businessName: { en: 'Ife Royal Adire & Batik Atelier', yo: 'Ilé Aṣọ Adire & Batik ti Ifẹ̀' },
    ownerName: 'Mama Moremi Oladipo',
    email: 'adire@ileife.ng',
    phone: '+234 803 111 2222',
    quarter: { en: 'Ilode Quarter', yo: 'Àdúgbò Ilode' },
    category: 'textiles',
    approved: true,
    rating: 4.9,
    image: 'https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    createdAt: '2026-01-10T10:00:00.000Z',
  },
  {
    id: 'vnd-02',
    businessName: { en: 'Oduduwa Sacred Bronze & Bead Crafters', yo: 'Àwọn Oníṣẹ́ Idẹ & Ìlẹ̀kẹ̀ Odùduwà' },
    ownerName: 'Master Artisan Adebayo',
    email: 'bronze@ileife.ng',
    phone: '+234 802 333 4444',
    quarter: { en: 'Iremo Quarter', yo: 'Àdúgbò Iremo' },
    category: 'crafts',
    approved: true,
    rating: 4.8,
    image: 'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    createdAt: '2026-01-15T10:00:00.000Z',
  },
  {
    id: 'vnd-03',
    businessName: { en: 'Obalufe Heritage Wood Carvers', yo: 'Àwọn Agbẹ́gi Obalufe' },
    ownerName: 'Chief Gbenga Fagbenle',
    email: 'carvers@ileife.ng',
    phone: '+234 805 555 6666',
    quarter: { en: 'Iremo Quarter', yo: 'Àdúgbò Iremo' },
    category: 'sculpture',
    approved: false,
    rating: 4.5,
    image: 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    createdAt: '2026-10-20T14:30:00.000Z',
  },
];

export const initialProducts: Product[] = [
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

export const initialOrders: Order[] = [
  {
    id: 'ord-101',
    buyerName: 'Oluwaseun Adebayo',
    buyerEmail: 'member@ileife.ng',
    buyerPhone: '+234 803 123 4567',
    items: [
      {
        productId: 'prd-01',
        productTitle: 'Hand-Dyed Premium Indigo Adire Eleko Fabric (5 Yards)',
        vendorId: 'vnd-01',
        vendorName: 'Ife Royal Adire Atelier',
        price: 35000,
        quantity: 1,
      },
    ],
    subtotal: 35000,
    communityLevyAmount: 1750, // 5%
    totalAmount: 36750,
    status: 'PROCESSING',
    paymentRef: 'PAYSTACK-ORD-99182',
    createdAt: '2026-10-22T11:20:00.000Z',
  },
];

export const initialTours: Tour[] = [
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

export const initialTourBookings: TourBooking[] = [
  {
    id: 'tbk-201',
    tourId: 'tour-01',
    tourTitle: 'Palace Royal Heritage & Ancient Sacred Groves Guided Walking Tour',
    customerName: 'Oluwaseun Adebayo',
    customerEmail: 'member@ileife.ng',
    customerPhone: '+234 803 123 4567',
    date: '2026-11-05',
    guestsCount: 2,
    totalPrice: 30000,
    status: 'CONFIRMED',
    createdAt: '2026-10-21T09:00:00.000Z',
  },
];

export const initialLocalBusinesses: LocalBusiness[] = [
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
  {
    id: 'biz-03',
    name: 'Enuwa Agro-Tech & Farm Direct Center',
    category: { en: 'Agriculture & Produce', yo: 'Iṣẹ́ Àgbẹ̀ & Onjẹ' },
    quarter: { en: 'Enuwa Quarter', yo: 'Àdúgbò Enuwa' },
    address: { en: '1 Enuwa Market Road, Ile-Ife', yo: '1 Ọjà Enuwa, Ilẹ̀ Ifẹ̀' },
    phone: '+234 805 777 8888',
    hours: { en: '7:00 AM – 6:00 PM Daily', yo: '7:00 AM – 6:00 PM Lójojúmọ́' },
    approved: false,
    description: {
      en: 'Direct farm produce distribution center offering cocoa, cassava flour, palm oil, and organic yam tubers.',
      yo: 'Sẹ́ńtà orísun ọjà àgbẹ̀ fún koko, gàrí, epo pupa, àti iṣu.',
    },
    image: 'https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
];

export const initialSacredLandmarks: Landmark[] = [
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

export const initialLevyConfig: LevyConfig = {
  enabled: true,
  percentage: 5, // 5% community levy
};
