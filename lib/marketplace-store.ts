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
    businessName: { en: 'Ikorodu Royal Crafts Atelier', yo: 'Ilé Aṣọ & Ọnà ti Ikorodu' },
    ownerName: 'Mama Olamide',
    email: 'adire@ikorodu.ng',
    phone: '+234 803 111 2222',
    quarter: { en: 'Aga Quarter', yo: 'Àdúgbò Aga' },
    category: 'textiles',
    approved: true,
    rating: 4.9,
    image: 'https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    createdAt: '2026-01-10T10:00:00.000Z',
  },
  {
    id: 'vnd-02',
    businessName: { en: 'Ayangburen Sacred Bronze & Bead Crafters', yo: 'Àwọn Oníṣẹ́ Idẹ & Ìlẹ̀kẹ̀ Ayangburen' },
    ownerName: 'Master Artisan Adebayo',
    email: 'bronze@ikorodu.ng',
    phone: '+234 802 333 4444',
    quarter: { en: 'Ebute Quarter', yo: 'Àdúgbò Ebute' },
    category: 'crafts',
    approved: true,
    rating: 4.8,
    image: 'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    createdAt: '2026-01-15T10:00:00.000Z',
  },
  {
    id: 'vnd-03',
    businessName: { en: 'Ikorodu Heritage Wood Carvers', yo: 'Àwọn Agbẹ́gi Ikorodu' },
    ownerName: 'Chief Gbenga Fagbenle',
    email: 'carvers@ikorodu.ng',
    phone: '+234 805 555 6666',
    quarter: { en: 'Isele Quarter', yo: 'Àdúgbò Isele' },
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

export const initialOrders: Order[] = [
  {
    id: 'ord-101',
    buyerName: 'Oluwaseun Adebayo',
    buyerEmail: 'member@ikorodu.ng',
    buyerPhone: '+234 803 123 4567',
    items: [
      {
        productId: 'prd-01',
        productTitle: 'Hand-Dyed Premium Woven Adire Fabric (5 Yards)',
        vendorId: 'vnd-01',
        vendorName: 'Ikorodu Royal Crafts Atelier',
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

export const initialTourBookings: TourBooking[] = [
  {
    id: 'tbk-201',
    tourId: 'tour-01',
    tourTitle: 'Ayangburen Palace Royal Heritage & Cultural Guided Walking Tour',
    customerName: 'Oluwaseun Adebayo',
    customerEmail: 'member@ikorodu.ng',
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
  {
    id: 'biz-03',
    name: 'Aga Agro-Tech & Farm Direct Center',
    category: { en: 'Agriculture & Produce', yo: 'Iṣẹ́ Àgbẹ̀ & Onjẹ' },
    quarter: { en: 'Aga Quarter', yo: 'Àdúgbò Aga' },
    address: { en: '1 Aga Market Road, Ikorodu', yo: '1 Ọjà Aga, Ikorodu' },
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
];

export const initialLevyConfig: LevyConfig = {
  enabled: true,
  percentage: 5, // 5% community levy
};
