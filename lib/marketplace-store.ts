import { ifeImages } from './ife-theme';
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
export const initialVendors: Vendor[] = [{
  id: 'vnd-01',
  businessName: { en: 'Demo: Ife Crafts Studio', yo: 'Àpẹẹrẹ: Ilé Ọnà Ifẹ̀' },
  ownerName: 'Sample vendor',
  email: 'vendor@ile-ife.example',
  phone: '',
  quarter: { en: 'Iremo Quarter', yo: 'Àdúgbò Iremo' },
  category: 'crafts',
  approved: true,
  rating: 0,
  image: ifeImages.bronze,
  createdAt: '2026-12-26T00:00:00Z',
}];

export const initialProducts: Product[] = [{
  id: 'prd-01',
  vendorId: 'vnd-01',
  vendorName: 'Demo: Ife Crafts Studio',
  title: { en: 'Demo: Ife-inspired bronze replica', yo: 'Àpẹẹrẹ: Àwòrán idẹ Ifẹ̀' },
  description: { en: 'Sample product for testing checkout. The image shows historical art for inspiration, not an actual item for sale.', yo: 'Ọjà àpẹẹrẹ fún ìdánwò. Fọ́tò jẹ́ àwòrán ìtàn, kì í ṣe ọjà gidi.' },
  price: 35000,
  currency: 'NGN',
  category: 'bronze',
  image: ifeImages.bronze,
  stock: 10,
  featured: true,
}];

export const initialOrders: Order[] = [];

export const initialTours: Tour[] = [{
  id: 'tour-01',
  title: { en: 'Demo: Enuwa heritage walking tour', yo: 'Àpẹẹrẹ: Ìrìn-àjò àṣà Enuwa' },
  description: { en: 'Illustrative tour booking workflow; not an actual tour or access permission. Confirm access separately with the relevant institution.', yo: 'Àpẹẹrẹ ìdánwò ìforúkọsílẹ̀ ìrìn-àjò; kì í ṣe ìrìn-àjò gidi.' },
  guideName: 'Sample guide',
  duration: { en: '2 hours', yo: 'Wákàtí 2' },
  pricePerPerson: 10000,
  currency: 'NGN',
  capacityPerSlot: 15,
  bookedCount: 0,
  meetingPoint: { en: 'Enuwa Square, Ile-Ife (illustrative)', yo: 'Enuwa, Ilé-Ifẹ̀ (àpẹẹrẹ)' },
  image: ifeImages.palace,
  availableDates: ['2027-01-16', '2027-01-23'],
}];

export const initialTourBookings: TourBooking[] = [];

export const initialLocalBusinesses: LocalBusiness[] = [];

export const initialSacredLandmarks: Landmark[] = [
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
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Front_Gate_of_the_Ooni_of_Ife_Palace%2C_Ile_Ife.jpg/1280px-Front_Gate_of_the_Ooni_of_Ife_Palace%2C_Ile_Ife.jpg",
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
    "image": "https://upload.wikimedia.org/wikipedia/commons/c/cb/Ife_bronze_head.jpg",
    "coordinates": {
      "lat": 7.482654,
      "lng": 4.559859
    },
    "mapQuery": "National+Museum+Ile-Ife"
  }
];

export const initialLevyConfig: LevyConfig = {
  enabled: true,
  percentage: 5, // 5% community levy
};
