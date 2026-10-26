export type LocationType = 'home' | 'abroad';

export type SupportedCurrency = 'NGN' | 'USD' | 'GBP' | 'EUR';

export type PaymentProvider = 'paystack' | 'flutterwave' | 'bank_transfer' | 'cash_offline';

export type PaymentStatus = 'PENDING' | 'CONFIRMED' | 'FAILED' | 'APPROVAL_REQUIRED';

export type PaymentType = 'LEVY' | 'CAMPAIGN_DONATION' | 'MEMBERSHIP_DUE';

export interface MemberPrivacySettings {
  isPublicInDirectory: boolean;
  showEmail: boolean;
  showPhone: boolean;
  showLocation: boolean;
  showQuarter: boolean;
}

export interface MemberProfile {
  userId: string;
  name: string;
  email?: string;
  phone?: string;
  quarter?: string;
  family?: string;
  location: LocationType;
  contactDetails?: string;
  privacy: MemberPrivacySettings;
  createdAt: string;
  updatedAt: string;
}

export interface Campaign {
  id: string;
  title: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  currency: SupportedCurrency;
  deadline: string;
  createdBy: string;
  createdAt: string;
  isLevy: boolean;
  allowAnonymous: boolean;
  isActive: boolean;
}

export interface DonorRecord {
  id: string;
  campaignId: string;
  donorName: string;
  isAnonymous: boolean;
  amount: number;
  currency: SupportedCurrency;
  paidAt: string;
}

export interface DigitalReceipt {
  receiptNumber: string;
  paymentId: string;
  userName: string;
  userEmail: string;
  title: string;
  amount: number;
  currency: SupportedCurrency;
  provider: PaymentProvider;
  transactionRef: string;
  issuedAt: string;
}

export interface PaymentRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail?: string;
  campaignId?: string;
  type: PaymentType;
  title: string;
  amount: number;
  currency: SupportedCurrency;
  provider: PaymentProvider;
  transactionRef: string;
  status: PaymentStatus;
  isAnonymous?: boolean;
  proofNote?: string;
  approvedBy?: string;
  approvedAt?: string;
  receipt?: DigitalReceipt;
  createdAt: string;
  updatedAt: string;
}

export interface OutstandingDue {
  id: string;
  userId: string;
  title: string;
  amount: number;
  currency: SupportedCurrency;
  dueDate: string;
  category: string;
  isPaid: boolean;
}

export interface DuesReminderLog {
  id: string;
  userId: string;
  userName: string;
  userContact: string;
  dueTitle: string;
  amount: number;
  currency: SupportedCurrency;
  channel: 'email' | 'sms';
  sentAt: string;
  sentBy: string;
  status: 'SENT';
}
