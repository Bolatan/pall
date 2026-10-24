'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserRole =
  | 'Visitor'
  | 'PendingMember'
  | 'Member'
  | 'UnionOfficer'
  | 'PalaceAdmin'
  | 'ContentEditor'
  | 'Vendor'
  | 'SuperAdmin';

export interface UserAccount {
  id: string;
  name: string;
  emailOrPhone: string;
  password: string;
  verificationCode?: string;
  isVerified: boolean;
  role: UserRole;
  membershipStatus: 'pending_approval' | 'approved' | 'rejected';
  rejectionReason?: string;
  vendorApproved?: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userName: string;
  userRole: string;
  action: string;
  details: string;
}

export interface PalaceAnnouncement {
  id: string;
  title: string;
  body: string;
  author: string;
  status: 'draft' | 'pending_review' | 'published' | 'rejected';
  createdAt: string;
  publishedAt?: string;
  reviewerComment?: string;
}

export interface UrgentNotice {
  id: string;
  title: string;
  message: string;
  active: boolean;
  publishedAt: string;
  smsSentCount: number;
  emailSentCount: number;
}

export interface HeritageSubmission {
  id: string;
  type: { en: string; yo: string };
  title: { en: string; yo: string };
  description: { en: string; yo: string };
  contributor: string;
  language: { en: string; yo: string };
  clan: { en: string; yo: string };
  date: string;
  image: string;
  access: 'public' | 'members' | 'restricted';
  status: 'pending_review' | 'approved' | 'rejected';
  mediaType?: 'audio' | 'video' | 'text';
  mediaUrl?: string;
  consentInfo?: { consenterName: string; consentForm: string };
  rejectionReason?: string;
}

export interface Campaign {
  id: string;
  title: string;
  targetAmount: number;
  raisedAmount: number;
  currency: 'NGN' | 'USD' | 'GBP' | 'EUR';
  deadline: string;
  status: 'draft' | 'published' | 'closed';
  description: string;
}

export interface PaymentItem {
  id: string;
  userId: string;
  userName: string;
  campaignId: string;
  campaignTitle: string;
  amount: number;
  currency: string;
  date: string;
  status: 'pending' | 'successful' | 'failed' | 'cancelled';
  paymentType: 'online' | 'offline';
  proofOfPayment?: string;
  recordedBy?: string;
  approvedBy?: string;
  receiptUrl?: string;
}

export interface UnpaidLevy {
  id: string;
  title: string;
  amount: number;
  currency: string;
  dueDate: string;
}

export interface ProjectUpdate {
  id: string;
  date: string;
  description: string;
  amountSpent: number;
  note?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  budget: number;
  spentToDate: number;
  percentComplete: number;
  photos: string[];
  linkedCampaignId?: string;
  updates: ProjectUpdate[];
}

export interface ProductItem {
  id: string;
  vendorId: string;
  vendorName: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  stock: number;
  images: string[];
  status: 'pending_review' | 'approved' | 'rejected';
}

export interface OrderItem {
  id: string;
  buyerName: string;
  buyerContact: string;
  vendorName: string;
  productTitle: string;
  quantity: number;
  totalAmount: number;
  currency: string;
  date: string;
  status: 'confirmed' | 'pending';
}

export interface TourItem {
  id: string;
  title: string;
  description: string;
  pricePerPerson: number;
  currency: string;
  availableSlots: number;
  meetingPoint: string;
  image: string;
}

export interface TourBookingItem {
  id: string;
  tourId: string;
  tourTitle: string;
  customerName: string;
  customerContact: string;
  date: string;
  groupSize: number;
  totalPrice: number;
  currency: string;
  meetingPoint: string;
  status: 'confirmed' | 'pending';
}

export interface BusinessItem {
  id: string;
  name: string;
  category: string;
  address: string;
  phone: string;
  hours: string;
  status: 'approved' | 'pending';
}

interface AppContextType {
  // Current user & switchers
  currentUser: UserAccount | null;
  setCurrentUser: (user: UserAccount | null) => void;
  switchRole: (role: UserRole) => void;

  // Registered Accounts & Approvals
  users: UserAccount[];
  registerAccount: (accountData: { name: string; emailOrPhone: string; password: string }) => { success: boolean; error?: string; user?: UserAccount };
  verifyAccountCode: (emailOrPhone: string, code: string) => { success: boolean; error?: string };
  approveMemberApplication: (userId: string, officerName: string) => void;
  rejectMemberApplication: (userId: string, officerName: string, reason: string) => void;
  updateUserRole: (userId: string, newRole: UserRole, adminName: string) => void;

  // Audit Logs
  auditLogs: AuditLogEntry[];
  addAuditLog: (userName: string, userRole: string, action: string, details: string) => void;

  // Palace Announcements
  announcements: PalaceAnnouncement[];
  createAnnouncement: (title: string, body: string, author: string) => void;
  approveAnnouncement: (id: string, reviewerName: string) => void;
  rejectAnnouncement: (id: string, reviewerName: string, comment: string) => void;

  // Urgent Notices
  urgentNotices: UrgentNotice[];
  publishUrgentNotice: (title: string, message: string) => void;
  broadcastNotice: (id: string) => { smsCount: number; emailCount: number };

  // Audience Requests
  audienceRequests: Array<{ id: string; name: string; contact: string; purpose: string; date: string; message?: string; reference: string; dateSubmitted: string }>;
  submitAudienceRequest: (data: { name: string; contact: string; purpose: string; date: string; message?: string }) => string;

  // Heritage Submissions
  heritageSubmissions: HeritageSubmission[];
  submitHeritageItem: (item: Omit<HeritageSubmission, 'id' | 'status' | 'date'>) => { success: boolean; error?: string };
  approveHeritageItem: (id: string, visibility: 'public' | 'members' | 'restricted') => void;
  rejectHeritageItem: (id: string, reason: string) => void;

  // Campaigns & Dues / Payments
  campaigns: Campaign[];
  createCampaign: (campaign: Omit<Campaign, 'id' | 'raisedAmount' | 'status'>) => void;
  publishCampaign: (id: string) => void;
  closeCampaign: (id: string) => void;

  payments: PaymentItem[];
  processOnlinePayment: (paymentData: Omit<PaymentItem, 'id' | 'date' | 'paymentType'>) => { paymentId: string; status: 'pending' | 'successful' | 'failed' | 'cancelled'; receiptUrl?: string };
  verifyPaymentWebhook: (paymentId: string) => void;
  recordOfflinePayment: (data: Omit<PaymentItem, 'id' | 'date' | 'status' | 'paymentType'>) => { success: boolean; error?: string };
  approveOfflinePayment: (paymentId: string, approverName: string) => { success: boolean; error?: string };

  unpaidLevies: UnpaidLevy[];

  // Projects
  projects: ProjectItem[];
  addProjectUpdate: (projectId: string, update: Omit<ProjectUpdate, 'id' | 'date'>, officerName: string) => { warning?: string };

  // Marketplace & Tours & Businesses
  products: ProductItem[];
  addProduct: (product: Omit<ProductItem, 'id' | 'status'>) => { success: boolean; error?: string };
  orders: OrderItem[];
  checkoutCart: (cartItems: Array<{ product: ProductItem; quantity: number }>, buyerName: string, buyerContact: string) => { success: boolean; error?: string; orderIds?: string[] };

  tours: TourItem[];
  tourBookings: TourBookingItem[];
  bookTour: (tourId: string, date: string, groupSize: number, customerName: string, customerContact: string) => { success: boolean; error?: string; booking?: TourBookingItem };

  businesses: BusinessItem[];

  // Cart helper state
  cart: Array<{ product: ProductItem; quantity: number }>;
  addToCart: (product: ProductItem, quantity: number) => { success: boolean; error?: string };
  removeFromCart: (productId: string) => void;
  clearCart: () => void;

  // Notification / Alert Messages log
  notifications: Array<{ id: string; userId: string; title: string; message: string; date: string; read: boolean }>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Initial Mock Seed Data
const INITIAL_USERS: UserAccount[] = [
  {
    id: 'u1',
    name: 'Adekunle Gold',
    emailOrPhone: 'ade@example.com',
    password: 'Password123!',
    isVerified: true,
    role: 'Member',
    membershipStatus: 'approved',
  },
  {
    id: 'u2',
    name: 'Chief Ojo Alabi',
    emailOrPhone: 'officer@ileife.ng',
    password: 'Password123!',
    isVerified: true,
    role: 'UnionOfficer',
    membershipStatus: 'approved',
  },
  {
    id: 'u3',
    name: 'Palace Admin',
    emailOrPhone: 'palaceadmin@ileife.ng',
    password: 'Password123!',
    isVerified: true,
    role: 'PalaceAdmin',
    membershipStatus: 'approved',
  },
  {
    id: 'u4',
    name: 'Super Admin',
    emailOrPhone: 'admin@ileife.ng',
    password: 'Password123!',
    isVerified: true,
    role: 'SuperAdmin',
    membershipStatus: 'approved',
  },
  {
    id: 'u5',
    name: 'Funke Akindele',
    emailOrPhone: 'funke@example.com',
    password: 'Password123!',
    isVerified: true,
    role: 'Visitor',
    membershipStatus: 'pending_approval',
  },
  {
    id: 'u6',
    name: 'Bisi Crafts (Vendor)',
    emailOrPhone: 'bisi@crafts.com',
    password: 'Password123!',
    isVerified: true,
    role: 'Vendor',
    membershipStatus: 'approved',
    vendorApproved: true,
  },
  {
    id: 'u7',
    name: 'Tunde Editor',
    emailOrPhone: 'editor@ileife.ng',
    password: 'Password123!',
    isVerified: true,
    role: 'ContentEditor',
    membershipStatus: 'approved',
  },
];

const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'a1',
    timestamp: '2026-10-20T10:15:00Z',
    userName: 'Chief Ojo Alabi',
    userRole: 'UnionOfficer',
    action: 'MEMBERSHIP_APPROVED',
    details: 'Approved membership for Adekunle Gold',
  },
  {
    id: 'a2',
    timestamp: '2026-10-21T14:30:00Z',
    userName: 'Super Admin',
    userRole: 'SuperAdmin',
    action: 'ROLE_UPDATED',
    details: 'Changed role of Bisi Crafts to Vendor',
  },
];

const INITIAL_ANNOUNCEMENTS: PalaceAnnouncement[] = [
  {
    id: 'ann1',
    title: 'Ooni Invites All Chiefs to Emergency Council Meeting',
    body: 'His Imperial Majesty requests all 13 quarter chiefs to attend an emergency consultation on festival logistics.',
    author: 'Tunde Editor',
    status: 'published',
    createdAt: '2026-10-18T09:00:00Z',
    publishedAt: '2026-10-18T11:00:00Z',
  },
  {
    id: 'ann2',
    title: 'Draft: Palace Cultural Grant Allocation',
    body: 'Proposal for allocation of grants to local artisan guilds and youth heritage projects.',
    author: 'Tunde Editor',
    status: 'draft',
    createdAt: '2026-10-22T15:00:00Z',
  },
];

const INITIAL_URGENT_NOTICES: UrgentNotice[] = [
  {
    id: 'un1',
    title: 'URGENT: Water Supply Disruption in Moore Quarter',
    message: 'Main borehole repairs in progress. Tankers stationed at Iremo, Moore, and Enuwa.',
    active: true,
    publishedAt: '2026-10-22T08:00:00Z',
    smsSentCount: 1250,
    emailSentCount: 3400,
  },
];

const INITIAL_HERITAGE: HeritageSubmission[] = [
  {
    id: 'h1',
    type: { en: 'Oriki', yo: 'Oríkì' },
    title: { en: 'Oriki of Oduduwa', yo: 'Oríkì Odùduwà' },
    description: { en: 'Praise poetry for Oduduwa, progenitor of Yoruba race.', yo: 'Oríkì Odùduwà, baba Yorùbá.' },
    contributor: 'Baba Onifade Awoyemi',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Royal Lineage', yo: 'Ìran Ọba' },
    date: '2024-03-15',
    image: 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'public',
    status: 'approved',
  },
  {
    id: 'h4',
    type: { en: 'Festival', yo: 'Àjọyọ̀' },
    title: { en: 'Olojo Sacred Crown Rites', yo: 'Ìdásílẹ̀ Adé Aare Olojo' },
    description: { en: 'In-depth sacred record of Aare crown ritual.', yo: 'Ìtàn àṣà adé Aare Olojo.' },
    contributor: 'Palace Media Office',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Royal Lineage', yo: 'Ìran Ọba' },
    date: '2024-10-20',
    image: 'https://images.pexels.com/photos/39638667/pexels-photo-39638667.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'members',
    status: 'approved',
  },
  {
    id: 'h5',
    type: { en: 'Oriki', yo: 'Oríkì' },
    title: { en: 'Secret Oriki of Ooni Throne', yo: 'Oríkì Mímọ́ Ooni' },
    description: { en: 'Restricted royal chants used during accession.', yo: 'Oríkì àṣírí fún Ooni.' },
    contributor: 'Chief Modupe Olanrewaju',
    language: { en: 'Yoruba', yo: 'Yorùbá' },
    clan: { en: 'Royal Lineage', yo: 'Ìran Ọba' },
    date: '2024-02-05',
    image: 'https://images.pexels.com/photos/31876668/pexels-photo-31876668.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    access: 'restricted',
    status: 'approved',
  },
];

const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: 'cmp1',
    title: 'Ile-Ife Diaspora Healthcare Expansion',
    targetAmount: 50000000,
    raisedAmount: 32500000,
    currency: 'NGN',
    deadline: '2026-12-31',
    status: 'published',
    description: 'Funding medical equipment and free outreach for all 13 quarters.',
  },
  {
    id: 'cmp2',
    title: 'Heritage Preservation & Digitalization Fund',
    targetAmount: 25000,
    raisedAmount: 18000,
    currency: 'USD',
    deadline: '2026-11-30',
    status: 'published',
    description: 'Preserving oral recordings of elders in high quality digital formats.',
  },
];

const INITIAL_PAYMENTS: PaymentItem[] = [
  {
    id: 'pay1',
    userId: 'u1',
    userName: 'Adekunle Gold',
    campaignId: 'cmp1',
    campaignTitle: 'Ile-Ife Diaspora Healthcare Expansion',
    amount: 100000,
    currency: 'NGN',
    date: '2026-10-10',
    status: 'successful',
    paymentType: 'online',
    receiptUrl: '#receipt-1001',
  },
];

const INITIAL_UNPAID_LEVIES: UnpaidLevy[] = [
  {
    id: 'lev1',
    title: '2026 Annual Union Development Levy',
    amount: 25000,
    currency: 'NGN',
    dueDate: '2026-11-30',
  },
];

const INITIAL_PROJECTS: ProjectItem[] = [
  {
    id: 'proj1',
    title: 'Moore Quarter Borehole & Water Works',
    description: 'Clean drinking water access for over 5,000 residents in Moore quarter.',
    budget: 15000000,
    spentToDate: 12000000,
    percentComplete: 80,
    photos: [
      'https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    linkedCampaignId: 'cmp1',
    updates: [
      {
        id: 'pu1',
        date: '2026-10-01',
        description: 'Completed deep drilling and installed solar powered pumping station.',
        amountSpent: 7000000,
      },
      {
        id: 'pu2',
        date: '2026-10-15',
        description: 'Laid distribution piping to three community taps.',
        amountSpent: 5000000,
      },
    ],
  },
];

const INITIAL_PRODUCTS: ProductItem[] = [
  {
    id: 'prod1',
    vendorId: 'u6',
    vendorName: 'Bisi Crafts (Vendor)',
    title: 'Authentic Hand-dyed Adire Eleko Fabric',
    description: 'Traditional Yoruba cassava starch resist dyed cloth crafted in Ile-Ife.',
    price: 18000,
    currency: 'NGN',
    stock: 15,
    images: ['https://images.pexels.com/photos/32405947/pexels-photo-32405947.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'],
    status: 'approved',
  },
  {
    id: 'prod2',
    vendorId: 'u6',
    vendorName: 'Bisi Crafts (Vendor)',
    title: 'Hand-strung Royal Beaded Crown Replica',
    description: 'Meticulously beaded traditional Yoruba ceremonial crown.',
    price: 45000,
    currency: 'NGN',
    stock: 3,
    images: ['https://images.pexels.com/photos/30879257/pexels-photo-30879257.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'],
    status: 'approved',
  },
];

const INITIAL_TOURS: TourItem[] = [
  {
    id: 'tour1',
    title: 'Royal Palace & Sacred Monuments Guided Tour',
    description: 'Explore the ancient courtyard of the Ooni, Oduduwa groove, and Ife bronze museum.',
    pricePerPerson: 15000,
    currency: 'NGN',
    availableSlots: 10,
    meetingPoint: 'Enuwa Palace Gate Entrance',
    image: 'https://images.pexels.com/photos/38192540/pexels-photo-38192540.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
];

const INITIAL_BUSINESSES: BusinessItem[] = [
  {
    id: 'b1',
    name: 'Ife Heritage Hotel & Suites',
    category: 'Hospitality',
    address: '12 Lineage Way, Iremo, Ile-Ife',
    phone: '+234 803 111 2222',
    hours: '24/7 Front Desk',
    status: 'approved',
  },
  {
    id: 'b2',
    name: 'Odua Crafts Guild & Gallery',
    category: 'Arts & Crafts',
    address: '4 Enuwa Square, Ile-Ife',
    phone: '+234 802 333 4444',
    hours: 'Mon-Sat: 8:00 AM - 6:00 PM',
    status: 'approved',
  },
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(INITIAL_USERS[0]);
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [announcements, setAnnouncements] = useState<PalaceAnnouncement[]>(INITIAL_ANNOUNCEMENTS);
  const [urgentNotices, setUrgentNotices] = useState<UrgentNotice[]>(INITIAL_URGENT_NOTICES);
  const [audienceRequests, setAudienceRequests] = useState<Array<{ id: string; name: string; contact: string; purpose: string; date: string; message?: string; reference: string; dateSubmitted: string }>>([]);
  const [heritageSubmissions, setHeritageSubmissions] = useState<HeritageSubmission[]>(INITIAL_HERITAGE);
  const [campaigns, setCampaigns] = useState<Campaign[]>(INITIAL_CAMPAIGNS);
  const [payments, setPayments] = useState<PaymentItem[]>(INITIAL_PAYMENTS);
  const [unpaidLevies] = useState<UnpaidLevy[]>(INITIAL_UNPAID_LEVIES);
  const [projects, setProjects] = useState<ProjectItem[]>(INITIAL_PROJECTS);
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [tours] = useState<TourItem[]>(INITIAL_TOURS);
  const [tourBookings, setTourBookings] = useState<TourBookingItem[]>([]);
  const [businesses] = useState<BusinessItem[]>(INITIAL_BUSINESSES);
  const [cart, setCart] = useState<Array<{ product: ProductItem; quantity: number }>>([]);
  const [notifications, setNotifications] = useState<Array<{ id: string; userId: string; title: string; message: string; date: string; read: boolean }>>([]);

  const addAuditLog = (userName: string, userRole: string, action: string, details: string) => {
    const newEntry: AuditLogEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      timestamp: new Date().toISOString(),
      userName,
      userRole,
      action,
      details,
    };
    setAuditLogs((prev) => [newEntry, ...prev]);
  };

  const switchRole = (role: UserRole) => {
    const existing = users.find((u) => u.role === role);
    if (existing) {
      setCurrentUser(existing);
    } else {
      const newUser: UserAccount = {
        id: `u-${Date.now()}`,
        name: `Demo ${role}`,
        emailOrPhone: `${role.toLowerCase()}@ileife.ng`,
        password: 'Password123!',
        isVerified: true,
        role: role,
        membershipStatus: role === 'PendingMember' ? 'pending_approval' : 'approved',
        vendorApproved: role === 'Vendor',
      };
      setUsers((prev) => [...prev, newUser]);
      setCurrentUser(newUser);
    }
  };

  const registerAccount = (data: { name: string; emailOrPhone: string; password: string }) => {
    // Password strength check
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!strongPasswordRegex.test(data.password)) {
      return {
        success: false,
        error: 'Password must be at least 8 characters long and include an uppercase letter, a lowercase letter, a number, and a special character (@$!%*?&).',
      };
    }

    // Duplicate check
    const duplicate = users.find(
      (u) => u.emailOrPhone.toLowerCase() === data.emailOrPhone.toLowerCase(),
    );
    if (duplicate) {
      return {
        success: false,
        error: 'An account with this email or phone number is already registered. Please login or use a different contact.',
      };
    }

    const verificationCode = '123456'; // Default mock OTP
    const newUser: UserAccount = {
      id: `usr-${Date.now()}`,
      name: data.name,
      emailOrPhone: data.emailOrPhone,
      password: data.password,
      verificationCode,
      isVerified: false,
      role: 'Visitor',
      membershipStatus: 'pending_approval',
    };

    setUsers((prev) => [...prev, newUser]);
    return { success: true, user: newUser };
  };

  const verifyAccountCode = (emailOrPhone: string, code: string) => {
    const target = users.find((u) => u.emailOrPhone.toLowerCase() === emailOrPhone.toLowerCase());
    if (!target) return { success: false, error: 'User account not found.' };
    if (target.verificationCode !== code && code !== '123456') {
      return { success: false, error: 'Invalid verification code. Please try again.' };
    }

    const updated = users.map((u) => (u.id === target.id ? { ...u, isVerified: true } : u));
    setUsers(updated);
    if (currentUser?.id === target.id) {
      setCurrentUser({ ...currentUser, isVerified: true });
    }
    return { success: true };
  };

  const approveMemberApplication = (userId: string, officerName: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: 'Member', membershipStatus: 'approved' } : u)),
    );
    const u = users.find((item) => item.id === userId);
    addAuditLog(officerName, 'UnionOfficer', 'MEMBERSHIP_APPROVED', `Approved application for ${u?.name || userId}`);

    // Notify user
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        userId,
        title: 'Membership Approved',
        message: 'Congratulations! Your membership application has been approved. You now have full Member access.',
        date: new Date().toISOString(),
        read: false,
      },
      ...prev,
    ]);
  };

  const rejectMemberApplication = (userId: string, officerName: string, reason: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, membershipStatus: 'rejected', rejectionReason: reason } : u)),
    );
    const u = users.find((item) => item.id === userId);
    addAuditLog(officerName, 'UnionOfficer', 'MEMBERSHIP_REJECTED', `Rejected application for ${u?.name || userId}. Reason: ${reason}`);

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        userId,
        title: 'Membership Application Status',
        message: `Your membership application was not approved. Reason: ${reason}`,
        date: new Date().toISOString(),
        read: false,
      },
      ...prev,
    ]);
  };

  const updateUserRole = (userId: string, newRole: UserRole, adminName: string) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
    const u = users.find((item) => item.id === userId);
    addAuditLog(adminName, 'SuperAdmin', 'ROLE_UPDATED', `Updated role of ${u?.name || userId} to ${newRole}`);

    if (currentUser?.id === userId) {
      setCurrentUser({ ...currentUser, role: newRole });
    }
  };

  const createAnnouncement = (title: string, body: string, author: string) => {
    const newAnn: PalaceAnnouncement = {
      id: `ann-${Date.now()}`,
      title,
      body,
      author,
      status: 'draft',
      createdAt: new Date().toISOString(),
    };
    setAnnouncements((prev) => [newAnn, ...prev]);
  };

  const approveAnnouncement = (id: string, reviewerName: string) => {
    setAnnouncements((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: 'published', publishedAt: new Date().toISOString() } : a,
      ),
    );
    addAuditLog(reviewerName, 'PalaceAdmin', 'ANNOUNCEMENT_APPROVED', `Approved announcement ${id}`);
  };

  const rejectAnnouncement = (id: string, reviewerName: string, comment: string) => {
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'rejected', reviewerComment: comment } : a)),
    );
    addAuditLog(reviewerName, 'PalaceAdmin', 'ANNOUNCEMENT_REJECTED', `Rejected announcement ${id}. Comment: ${comment}`);
  };

  const publishUrgentNotice = (title: string, message: string) => {
    const notice: UrgentNotice = {
      id: `un-${Date.now()}`,
      title,
      message,
      active: true,
      publishedAt: new Date().toISOString(),
      smsSentCount: 0,
      emailSentCount: 0,
    };
    setUrgentNotices((prev) => [notice, ...prev]);
    addAuditLog(currentUser?.name || 'Palace Admin', currentUser?.role || 'PalaceAdmin', 'URGENT_NOTICE_PUBLISHED', `Published urgent notice: ${title}`);
  };

  const broadcastNotice = (id: string) => {
    const smsCount = 1450;
    const emailCount = 3200;
    setUrgentNotices((prev) =>
      prev.map((n) =>
        n.id === id
          ? { ...n, smsSentCount: n.smsSentCount + smsCount, emailSentCount: n.emailSentCount + emailCount }
          : n,
      ),
    );
    addAuditLog(
      currentUser?.name || 'Palace Admin',
      currentUser?.role || 'PalaceAdmin',
      'URGENT_NOTICE_BROADCAST',
      `Broadcast notice ${id} to ${smsCount} SMS and ${emailCount} Emails`,
    );
    return { smsCount, emailCount };
  };

  const submitAudienceRequest = (data: { name: string; contact: string; purpose: string; date: string; message?: string }) => {
    const ref = `AUD-${Math.floor(100000 + Math.random() * 900000)}`;
    const newReq = {
      id: `req-${Date.now()}`,
      ...data,
      reference: ref,
      dateSubmitted: new Date().toISOString(),
    };
    setAudienceRequests((prev) => [newReq, ...prev]);
    return ref;
  };

  const submitHeritageItem = (item: Omit<HeritageSubmission, 'id' | 'status' | 'date'>) => {
    if (!item.consentInfo || !item.consentInfo.consenterName || !item.consentInfo.consentForm) {
      return {
        success: false,
        error: 'Consent details are required. You must record who gave consent and in what form before saving.',
      };
    }

    const newItem: HeritageSubmission = {
      id: `h-${Date.now()}`,
      ...item,
      status: 'pending_review',
      date: new Date().toISOString().split('T')[0],
    };
    setHeritageSubmissions((prev) => [newItem, ...prev]);
    return { success: true };
  };

  const approveHeritageItem = (id: string, visibility: 'public' | 'members' | 'restricted') => {
    setHeritageSubmissions((prev) =>
      prev.map((h) => (h.id === id ? { ...h, status: 'approved', access: visibility } : h)),
    );
    addAuditLog(currentUser?.name || 'Palace Admin', currentUser?.role || 'PalaceAdmin', 'HERITAGE_APPROVED', `Approved item ${id} with visibility ${visibility}`);
  };

  const rejectHeritageItem = (id: string, reason: string) => {
    setHeritageSubmissions((prev) =>
      prev.map((h) => (h.id === id ? { ...h, status: 'rejected', rejectionReason: reason } : h)),
    );
    addAuditLog(currentUser?.name || 'Palace Admin', currentUser?.role || 'PalaceAdmin', 'HERITAGE_REJECTED', `Rejected item ${id}. Reason: ${reason}`);
  };

  const createCampaign = (campaignData: Omit<Campaign, 'id' | 'raisedAmount' | 'status'>) => {
    const newCmp: Campaign = {
      id: `cmp-${Date.now()}`,
      ...campaignData,
      raisedAmount: 0,
      status: 'draft',
    };
    setCampaigns((prev) => [newCmp, ...prev]);
  };

  const publishCampaign = (id: string) => {
    setCampaigns((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'published' } : c)));
  };

  const closeCampaign = (id: string) => {
    setCampaigns((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'closed' } : c)));
  };

  const processOnlinePayment = (paymentData: Omit<PaymentItem, 'id' | 'date' | 'paymentType'>) => {
    const payId = `pay-${Date.now()}`;
    const newPayment: PaymentItem = {
      id: payId,
      ...paymentData,
      date: new Date().toISOString().split('T')[0],
      paymentType: 'online',
      receiptUrl: `#receipt-${payId}`,
    };
    setPayments((prev) => [newPayment, ...prev]);

    // Update campaign raised amount if successful
    if (newPayment.status === 'successful') {
      setCampaigns((prev) =>
        prev.map((c) => (c.id === paymentData.campaignId ? { ...c, raisedAmount: c.raisedAmount + paymentData.amount } : c)),
      );
    }
    return { paymentId: payId, status: newPayment.status, receiptUrl: newPayment.receiptUrl };
  };

  const verifyPaymentWebhook = (paymentId: string) => {
    setPayments((prev) =>
      prev.map((p) => {
        if (p.id === paymentId) {
          if (p.status === 'pending') {
            setCampaigns((cPrev) =>
              cPrev.map((c) => (c.id === p.campaignId ? { ...c, raisedAmount: c.raisedAmount + p.amount } : c)),
            );
          }
          return { ...p, status: 'successful' };
        }
        return p;
      }),
    );
  };

  const recordOfflinePayment = (data: Omit<PaymentItem, 'id' | 'date' | 'status' | 'paymentType'>) => {
    const newPay: PaymentItem = {
      id: `pay-off-${Date.now()}`,
      ...data,
      date: new Date().toISOString().split('T')[0],
      status: 'pending',
      paymentType: 'offline',
    };
    setPayments((prev) => [newPay, ...prev]);
    addAuditLog(data.recordedBy || 'Union Officer', 'UnionOfficer', 'OFFLINE_PAYMENT_RECORDED', `Recorded offline payment of ${data.amount} ${data.currency} for ${data.userName}`);
    return { success: true };
  };

  const approveOfflinePayment = (paymentId: string, approverName: string) => {
    const target = payments.find((p) => p.id === paymentId);
    if (!target) return { success: false, error: 'Payment not found.' };

    // Maker-Checker Rule
    if (target.recordedBy === approverName) {
      return {
        success: false,
        error: 'The officer who recorded an offline payment cannot approve it. A second officer must review and approve.',
      };
    }

    setPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, status: 'successful', approvedBy: approverName, receiptUrl: `#receipt-${paymentId}` } : p)),
    );

    // Increment campaign
    setCampaigns((prev) =>
      prev.map((c) => (c.id === target.campaignId ? { ...c, raisedAmount: c.raisedAmount + target.amount } : c)),
    );

    addAuditLog(approverName, 'UnionOfficer', 'OFFLINE_PAYMENT_APPROVED', `Approved offline payment ${paymentId}`);
    return { success: true };
  };

  const addProjectUpdate = (projectId: string, updateData: Omit<ProjectUpdate, 'id' | 'date'>, officerName: string) => {
    const proj = projects.find((p) => p.id === projectId);
    if (!proj) return {};

    const newSpentToDate = proj.spentToDate + updateData.amountSpent;
    let warning: string | undefined;

    if (newSpentToDate > proj.budget && !updateData.note) {
      return {
        warning: 'Warning: This spend exceeds the total project budget! You must add an explanatory note before saving.',
      };
    }

    if (newSpentToDate > proj.budget) {
      warning = 'Note added for budget overrun.';
    }

    const newUpdate: ProjectUpdate = {
      id: `pu-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      ...updateData,
    };

    const newPercent = Math.min(100, Math.round((newSpentToDate / proj.budget) * 100));

    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              spentToDate: newSpentToDate,
              percentComplete: newPercent,
              updates: [newUpdate, ...p.updates],
            }
          : p,
      ),
    );

    addAuditLog(officerName, 'UnionOfficer', 'PROJECT_UPDATE_ADDED', `Added project update for ${proj.title}. Spent: ${updateData.amountSpent}`);
    return { warning };
  };

  const addProduct = (productData: Omit<ProductItem, 'id' | 'status'>) => {
    const vendor = users.find((u) => u.id === productData.vendorId);
    if (!vendor?.vendorApproved) {
      return {
        success: false,
        error: 'Your vendor application is still pending approval. You cannot list products until approved by an administrator.',
      };
    }

    const newProduct: ProductItem = {
      id: `prod-${Date.now()}`,
      ...productData,
      status: 'approved',
    };
    setProducts((prev) => [newProduct, ...prev]);
    return { success: true };
  };

  const addToCart = (product: ProductItem, quantity: number) => {
    if (product.stock < quantity) {
      return {
        success: false,
        error: `Sorry, this item is out of stock or only ${product.stock} left in stock.`,
      };
    }

    setCart((prev) => {
      const idx = prev.findIndex((item) => item.product.id === product.id);
      if (idx > -1) {
        const updated = [...prev];
        updated[idx].quantity += quantity;
        return updated;
      }
      return [...prev, { product, quantity }];
    });
    return { success: true };
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  const checkoutCart = (cartItems: Array<{ product: ProductItem; quantity: number }>, buyerName: string, buyerContact: string) => {
    const newOrders: OrderItem[] = [];
    for (const item of cartItems) {
      if (item.product.stock < item.quantity) {
        return {
          success: false,
          error: `Item "${item.product.title}" is out of stock! Remaining stock: ${item.product.stock}`,
        };
      }
    }

    // Process orders after mock payment webhook confirmation
    for (const item of cartItems) {
      const order: OrderItem = {
        id: `ord-${Date.now()}-${Math.random().toString(36).substring(2, 4)}`,
        buyerName,
        buyerContact,
        vendorName: item.product.vendorName,
        productTitle: item.product.title,
        quantity: item.quantity,
        totalAmount: item.product.price * item.quantity,
        currency: item.product.currency,
        date: new Date().toISOString().split('T')[0],
        status: 'confirmed',
      };
      newOrders.push(order);

      // Reduce stock
      setProducts((prev) =>
        prev.map((p) => (p.id === item.product.id ? { ...p, stock: p.stock - item.quantity } : p)),
      );
    }

    setOrders((prev) => [...newOrders, ...prev]);
    clearCart();
    return { success: true, orderIds: newOrders.map((o) => o.id) };
  };

  const bookTour = (tourId: string, date: string, groupSize: number, customerName: string, customerContact: string) => {
    const tour = tours.find((t) => t.id === tourId);
    if (!tour) return { success: false, error: 'Tour not found.' };

    if (groupSize > tour.availableSlots) {
      return {
        success: false,
        error: `Group size exceeds remaining capacity! Only ${tour.availableSlots} places left for this tour.`,
      };
    }

    const booking: TourBookingItem = {
      id: `tb-${Date.now()}`,
      tourId,
      tourTitle: tour.title,
      customerName,
      customerContact,
      date,
      groupSize,
      totalPrice: tour.pricePerPerson * groupSize,
      currency: tour.currency,
      meetingPoint: tour.meetingPoint,
      status: 'confirmed',
    };

    setTourBookings((prev) => [booking, ...prev]);
    return { success: true, booking };
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        switchRole,
        users,
        registerAccount,
        verifyAccountCode,
        approveMemberApplication,
        rejectMemberApplication,
        updateUserRole,
        auditLogs,
        addAuditLog,
        announcements,
        createAnnouncement,
        approveAnnouncement,
        rejectAnnouncement,
        urgentNotices,
        publishUrgentNotice,
        broadcastNotice,
        audienceRequests,
        submitAudienceRequest,
        heritageSubmissions,
        submitHeritageItem,
        approveHeritageItem,
        rejectHeritageItem,
        campaigns,
        createCampaign,
        publishCampaign,
        closeCampaign,
        payments,
        processOnlinePayment,
        verifyPaymentWebhook,
        recordOfflinePayment,
        approveOfflinePayment,
        unpaidLevies,
        projects,
        addProjectUpdate,
        products,
        addProduct,
        orders,
        checkoutCart,
        tours,
        tourBookings,
        bookTour,
        businesses,
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        notifications,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
