'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type UserRole =
  | 'visitor'
  | 'member'
  | 'chief'
  | 'content_editor'
  | 'union_officer'
  | 'palace_admin'
  | 'vendor'
  | 'super_admin';

export type User = {
  id: string;
  name: string;
  emailOrPhone: string;
  role: UserRole;
  status: 'pending' | 'verified' | 'approved' | 'rejected';
  verificationCode?: string;
  vendorApproved?: boolean;
  registeredAt: string;
};

export type AuditEntry = {
  id: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  timestamp: string;
};

export type MembershipApplication = {
  id: string;
  userId: string;
  name: string;
  emailOrPhone: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  submittedAt: string;
};

export type Announcement = {
  id: string;
  title: string;
  content: string;
  author: string;
  status: 'draft' | 'pending_review' | 'published' | 'rejected';
  reviewerComment?: string;
  publishedAt?: string;
  urgent?: boolean;
};

export type UrgentNotice = {
  id: string;
  title: string;
  message: string;
  active: boolean;
  broadcastCount?: number;
  publishedAt: string;
};

export type AudienceRequest = {
  id: string;
  reference: string;
  name: string;
  contact: string;
  purpose: string;
  preferredDate: string;
  message?: string;
  status: 'pending' | 'reviewed' | 'scheduled';
  submittedAt: string;
};

export type HeritageSubmission = {
  id: string;
  title: string;
  description: string;
  type: string;
  mediaUrl?: string;
  consentGivenBy: string;
  consentForm: string;
  contributor: string;
  contributorId: string;
  status: 'pending_review' | 'approved' | 'rejected';
  visibility?: 'public' | 'members' | 'restricted';
  rejectionReason?: string;
  submittedAt: string;
};

export type Campaign = {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  currency: string;
  deadline: string;
  status: 'draft' | 'published' | 'closed';
  description: string;
  linkedProjectId?: string;
};

export type Payment = {
  id: string;
  memberId: string;
  memberName: string;
  campaignId: string;
  campaignTitle: string;
  amount: number;
  currency: string;
  date: string;
  status: 'successful' | 'pending' | 'failed';
  transactionRef: string;
  paymentMethod: 'online' | 'offline';
};

export type UnpaidLevy = {
  id: string;
  title: string;
  amount: number;
  currency: string;
  dueDate: string;
};

export type OfflinePaymentRecord = {
  id: string;
  payerName: string;
  amount: number;
  date: string;
  proofUrl: string;
  recordedByUserId: string;
  recordedByUserName: string;
  status: 'pending_approval' | 'approved' | 'rejected';
  approvedByUserId?: string;
  approvedByUserName?: string;
  campaignId: string;
};

export type ProjectUpdate = {
  id: string;
  date: string;
  description: string;
  amountSpent: number;
  note?: string;
  photoUrl?: string;
};

export type CommunityProject = {
  id: string;
  name: string;
  budget: number;
  spentToDate: number;
  percentComplete: number;
  photos: string[];
  updates: ProjectUpdate[];
  linkedCampaignId?: string;
};

export type VendorProduct = {
  id: string;
  vendorId: string;
  vendorName: string;
  title: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  status: 'live' | 'pending_review';
};

export type CartItem = {
  product: VendorProduct;
  quantity: number;
};

export type Order = {
  id: string;
  buyerName: string;
  items: CartItem[];
  totalAmount: number;
  status: 'paid' | 'pending';
  createdAt: string;
};

export type Tour = {
  id: string;
  title: string;
  description: string;
  pricePerPerson: number;
  currency: string;
  maxCapacity: number;
  meetingPoint: string;
  availableDates: string[];
};

export type TourBooking = {
  id: string;
  tourId: string;
  tourName: string;
  date: string;
  groupSize: number;
  totalPrice: number;
  meetingPoint: string;
  status: 'confirmed';
  bookedAt: string;
};

export type BusinessListing = {
  id: string;
  name: string;
  category: string;
  address: string;
  phone: string;
  hours: string;
  approved: boolean;
};

type AppContextType = {
  // Current user & auth
  currentUser: User | null;
  setCurrentUserRole: (role: UserRole) => void;
  registerAccount: (name: string, emailOrPhone: string, pass: string) => { success: boolean; message?: string; code?: string };
  verifyAccount: (emailOrPhone: string, code: string) => boolean;

  // Member approvals
  applications: MembershipApplication[];
  approveApplication: (appId: string) => void;
  rejectApplication: (appId: string, reason: string) => void;

  // Announcements & urgent notice
  announcements: Announcement[];
  createAnnouncement: (title: string, content: string, urgent?: boolean) => void;
  submitAnnouncementForReview: (id: string) => void;
  approveAnnouncement: (id: string) => void;
  rejectAnnouncement: (id: string, comment: string) => void;
  urgentNotice: UrgentNotice | null;
  broadcastUrgentNotice: (noticeId: string) => void;

  // Audience Requests
  audienceRequests: AudienceRequest[];
  submitAudienceRequest: (name: string, contact: string, purpose: string, preferredDate: string, message?: string) => string;

  // Heritage
  heritageSubmissions: HeritageSubmission[];
  submitHeritageRecording: (data: { title: string; description: string; type: string; mediaUrl?: string; consentGivenBy: string; consentForm: string }) => { success: boolean; message?: string };
  approveHeritageSubmission: (id: string, visibility: 'public' | 'members' | 'restricted') => void;
  rejectHeritageSubmission: (id: string, reason: string) => void;

  // Payments & Campaigns
  campaigns: Campaign[];
  payments: Payment[];
  unpaidLevies: UnpaidLevy[];
  createCampaign: (title: string, targetAmount: number, currency: string, deadline: string, description: string, linkedProjectId?: string) => void;
  publishCampaign: (id: string) => void;
  processOnlinePayment: (campaignId: string, amount: number, currency: string) => { success: boolean; ref: string; pendingWebhook?: boolean };
  verifyWebhookPayment: (ref: string) => void;

  // Offline payments
  offlinePayments: OfflinePaymentRecord[];
  recordOfflinePayment: (payerName: string, amount: number, date: string, proofUrl: string, campaignId: string) => { success: boolean; message?: string };
  approveOfflinePayment: (id: string) => { success: boolean; message?: string };

  // Projects
  projects: CommunityProject[];
  addProjectUpdate: (projectId: string, description: string, amountSpent: number, photoUrl?: string, note?: string) => { warning?: string };

  // Marketplace & Tours
  products: VendorProduct[];
  addProduct: (title: string, description: string, price: number, stock: number, imageUrl: string) => { success: boolean; message?: string };
  orders: Order[];
  placeOrder: (cart: CartItem[], buyerName: string) => { success: boolean; orderId?: string; message?: string };
  tours: Tour[];
  bookings: TourBooking[];
  bookTour: (tourId: string, date: string, groupSize: number) => { success: boolean; booking?: TourBooking; message?: string };
  businesses: BusinessListing[];

  // Audit Logs
  auditLogs: AuditEntry[];
  addAuditLog: (action: string, details: string) => void;
};

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_PREFIX = 'ileife_app_';

// Initial Mock Datasets
const INITIAL_USERS: User[] = [
  { id: 'u1', name: 'Super Administrator', emailOrPhone: 'admin@ileife.ng', role: 'super_admin', status: 'approved', registeredAt: '2025-01-01' },
  { id: 'u2', name: 'Adewale Olayinka', emailOrPhone: 'adewale@gmail.com', role: 'member', status: 'approved', registeredAt: '2025-02-10' },
  { id: 'u3', name: 'Ooni Media Secretary', emailOrPhone: 'media@palace.ng', role: 'content_editor', status: 'approved', registeredAt: '2025-01-15' },
  { id: 'u4', name: 'Chief Financial Officer', emailOrPhone: 'treasurer@union.ng', role: 'union_officer', status: 'approved', registeredAt: '2025-01-05' },
  { id: 'u5', name: 'Palace Principal Secretary', emailOrPhone: 'secretary@palace.ng', role: 'palace_admin', status: 'approved', registeredAt: '2025-01-02' },
  { id: 'u6', name: 'Ife Craft Artisan', emailOrPhone: 'vendor@ifeart.ng', role: 'vendor', status: 'approved', vendorApproved: true, registeredAt: '2025-03-01' },
];

const INITIAL_APPLICATIONS: MembershipApplication[] = [
  { id: 'app1', userId: 'u_pending1', name: 'Bisi Ogundipe', emailOrPhone: 'bisi@example.com', status: 'pending', submittedAt: '2026-10-18' },
  { id: 'app2', userId: 'u_pending2', name: 'Kunle Adeleke', emailOrPhone: 'kunle@example.com', status: 'pending', submittedAt: '2026-10-19' },
];

const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann1',
    title: 'Preparation Guidelines for Olojo Festival 2026',
    content: 'All residents and visitors are requested to follow ceremonial routes during the Olojo procession.',
    author: 'Ooni Media Secretary',
    status: 'published',
    publishedAt: '2026-10-20',
  },
  {
    id: 'ann2',
    title: 'Palace Courtyard Maintenance Schedule',
    content: 'Draft announcement regarding public visits during maintenance.',
    author: 'Ooni Media Secretary',
    status: 'draft',
  },
];

const INITIAL_URGENT_NOTICE: UrgentNotice = {
  id: 'un1',
  title: 'URGENT: Water Supply Disruption in Moore Quarter',
  message: 'Main borehole repairs underway. Water tankers stationed at Iremo junction and Moore square.',
  active: true,
  broadcastCount: 1420,
  publishedAt: '2026-10-22 08:00',
};

const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: 'c1',
    title: 'Diaspora Education & Civic Centre Fund',
    targetAmount: 50000000,
    currentAmount: 38500000,
    currency: 'NGN',
    deadline: '2026-12-31',
    status: 'published',
    description: 'Constructing modern digital workstations and cultural archive library for youth in Ile-Ife.',
    linkedProjectId: 'p1',
  },
  {
    id: 'c2',
    title: 'Heritage Preservation & Digitalization Levy',
    targetAmount: 20000000,
    currentAmount: 12400000,
    currency: 'NGN',
    deadline: '2026-11-30',
    status: 'published',
    description: 'Recording oral elders histories and digitizing physical ancient Ife artifacts.',
    linkedProjectId: 'p2',
  },
];

const INITIAL_PAYMENTS: Payment[] = [
  { id: 'pay1', memberId: 'u2', memberName: 'Adewale Olayinka', campaignId: 'c1', campaignTitle: 'Diaspora Education Fund', amount: 250000, currency: 'NGN', date: '2026-10-15', status: 'successful', transactionRef: 'TXN-984123', paymentMethod: 'online' },
  { id: 'pay2', memberId: 'u2', memberName: 'Adewale Olayinka', campaignId: 'c2', campaignTitle: 'Heritage Preservation Levy', amount: 50000, currency: 'NGN', date: '2026-10-01', status: 'successful', transactionRef: 'TXN-771239', paymentMethod: 'online' },
];

const INITIAL_UNPAID_LEVIES: UnpaidLevy[] = [
  { id: 'levy1', title: 'Annual Community Development Levy 2026', amount: 25000, currency: 'NGN', dueDate: '2026-11-15' },
  { id: 'levy2', title: 'Olojo Festival Civic Contribution', amount: 10000, currency: 'NGN', dueDate: '2026-10-31' },
];

const INITIAL_PROJECTS: CommunityProject[] = [
  {
    id: 'p1',
    name: 'Iremo Digital Learning & Cultural Hub',
    budget: 50000000,
    spentToDate: 32000000,
    percentComplete: 65,
    photos: ['https://images.pexels.com/photos/31890403/pexels-photo-31890403.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'],
    linkedCampaignId: 'c1',
    updates: [
      { id: 'pu1', date: '2026-09-15', description: 'Roofing structure completed and electrical wiring installed.', amountSpent: 12000000, photoUrl: 'https://images.pexels.com/photos/31890403/pexels-photo-31890403.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
      { id: 'pu2', date: '2026-10-10', description: 'Procurement of 30 computers and high-speed satellite dish.', amountSpent: 20000000 },
    ],
  },
  {
    id: 'p2',
    name: 'Moore Quarter Clean Water Borehole System',
    budget: 15000000,
    spentToDate: 14200000,
    percentComplete: 90,
    photos: ['https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'],
    linkedCampaignId: 'c2',
    updates: [
      { id: 'pu3', date: '2026-10-05', description: 'Geological survey completed and deep drilling finished.', amountSpent: 14200000 },
    ],
  },
];

const INITIAL_PRODUCTS: VendorProduct[] = [
  {
    id: 'vp1',
    vendorId: 'u6',
    vendorName: 'Ife Craft Guild',
    title: 'Handcrafted Sacred Ife Bronze Replica',
    description: 'Authentic lost-wax bronze casting head replica crafted by master Ife artisans.',
    price: 85000,
    stock: 5,
    imageUrl: 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    status: 'live',
  },
  {
    id: 'vp2',
    vendorId: 'u6',
    vendorName: 'Royal Adire Weavers',
    title: 'Traditional Royal Indigo Adire Eleko Fabric (5 Yards)',
    description: 'Pure cotton hand-dyed indigo cassava paste resist design from Enuwa weavers.',
    price: 35000,
    stock: 12,
    imageUrl: 'https://images.pexels.com/photos/30879264/pexels-photo-30879264.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    status: 'live',
  },
];

const INITIAL_TOURS: Tour[] = [
  {
    id: 't1',
    title: 'Ooni Palace & Sacred Enuwa Grounds Tour',
    description: 'Guided tour of the royal courtyard, ancient Oduduwa shrine, and royal lineage gallery.',
    pricePerPerson: 15000,
    currency: 'NGN',
    maxCapacity: 20,
    meetingPoint: 'Enuwa Palace Gate, Ile-Ife',
    availableDates: ['2026-10-28', '2026-11-02', '2026-11-10'],
  },
  {
    id: 't2',
    title: 'Ife Bronzes & Cultural Heritage Trail',
    description: 'Explore Ife Museum, Opa Oranmiyan, and artisan quarter workshops.',
    pricePerPerson: 20000,
    currency: 'NGN',
    maxCapacity: 15,
    meetingPoint: 'Ife Museum Courtyard, Enuwa',
    availableDates: ['2026-10-30', '2026-11-05'],
  },
];

const INITIAL_BUSINESSES: BusinessListing[] = [
  { id: 'b1', name: 'Ooni Heritage Hotel & Suites', category: 'Hospitality', address: '12 Palace Road, Enuwa, Ile-Ife', phone: '+234 803 111 2233', hours: '24/7', approved: true },
  { id: 'b2', name: 'Oduduwa Traditional Adire Workshop', category: 'Crafts & Textiles', address: '4 Iremo Street, Ile-Ife', phone: '+234 805 222 3344', hours: 'Mon-Sat 8:00 AM - 6:00 PM', approved: true },
  { id: 'b3', name: 'Source Spice Yoruba Kitchen', category: 'Restaurants', address: '18 Moore Market Road, Ile-Ife', phone: '+234 802 333 4455', hours: 'Daily 9:00 AM - 10:00 PM', approved: true },
];

const INITIAL_AUDIT: AuditEntry[] = [
  { id: 'aud1', userId: 'u1', userName: 'Super Administrator', action: 'SYSTEM_BOOT', details: 'System initialized with active RBAC and security policies.', timestamp: '2026-10-20 09:00:00' },
  { id: 'aud2', userId: 'u5', userName: 'Palace Principal Secretary', action: 'ANNOUNCEMENT_APPROVED', details: 'Approved Olojo Festival 2026 announcement.', timestamp: '2026-10-20 10:15:00' },
];

export function AppContextProvider({ children }: { children: React.ReactNode }) {
  // Current user defaults to Super Admin for easy feature navigation & access
  const [currentUser, setCurrentUser] = useState<User>(INITIAL_USERS[0]);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [applications, setApplications] = useState<MembershipApplication[]>(INITIAL_APPLICATIONS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [urgentNotice, setUrgentNotice] = useState<UrgentNotice | null>(INITIAL_URGENT_NOTICE);
  const [audienceRequests, setAudienceRequests] = useState<AudienceRequest[]>([]);
  const [heritageSubmissions, setHeritageSubmissions] = useState<HeritageSubmission[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>(INITIAL_CAMPAIGNS);
  const [payments, setPayments] = useState<Payment[]>(INITIAL_PAYMENTS);
  const [unpaidLevies] = useState<UnpaidLevy[]>(INITIAL_UNPAID_LEVIES);
  const [offlinePayments, setOfflinePayments] = useState<OfflinePaymentRecord[]>([]);
  const [projects, setProjects] = useState<CommunityProject[]>(INITIAL_PROJECTS);
  const [products, setProducts] = useState<VendorProduct[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tours] = useState<Tour[]>(INITIAL_TOURS);
  const [bookings, setBookings] = useState<TourBooking[]>([]);
  const [businesses] = useState<BusinessListing[]>(INITIAL_BUSINESSES);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(INITIAL_AUDIT);

  const addAuditLog = useCallback((action: string, details: string) => {
    const entry: AuditEntry = {
      id: `aud_${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      action,
      details,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };
    setAuditLogs((prev) => [entry, ...prev]);
  }, [currentUser]);

  const setCurrentUserRole = useCallback((role: UserRole) => {
    const found = users.find((u) => u.role === role);
    if (found) {
      setCurrentUser(found);
    } else {
      const newUser: User = {
        id: `u_${role}`,
        name: `Role Demo (${role.toUpperCase()})`,
        emailOrPhone: `${role}@ileife.ng`,
        role,
        status: 'approved',
        registeredAt: new Date().toISOString().split('T')[0],
      };
      setCurrentUser(newUser);
    }
  }, [users]);

  // Auth & Registration
  const registerAccount = useCallback((name: string, emailOrPhone: string, pass: string) => {
    if (!name || !emailOrPhone || !pass) {
      return { success: false, message: 'All fields are required.' };
    }
    // Password strength requirement
    if (pass.length < 8 || !/\d/.test(pass) || !/[a-zA-Z]/.test(pass)) {
      return { success: false, message: 'Password must be at least 8 characters long and contain both letters and numbers.' };
    }
    // Duplicate check
    const duplicate = users.some((u) => u.emailOrPhone.toLowerCase() === emailOrPhone.toLowerCase());
    if (duplicate) {
      return { success: false, message: 'An account with this email or phone number is already registered.' };
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const newUser: User = {
      id: `u_${Date.now()}`,
      name,
      emailOrPhone,
      role: 'visitor',
      status: 'pending',
      verificationCode: code,
      registeredAt: new Date().toISOString().split('T')[0],
    };
    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    addAuditLog('USER_REGISTERED', `User registered pending verification: ${emailOrPhone}`);
    return { success: true, code };
  }, [users, addAuditLog]);

  const verifyAccount = useCallback((emailOrPhone: string, code: string) => {
    const target = users.find((u) => u.emailOrPhone.toLowerCase() === emailOrPhone.toLowerCase());
    if (target && target.verificationCode === code) {
      setUsers((prev) =>
        prev.map((u) => (u.id === target.id ? { ...u, status: 'verified' } : u)),
      );
      if (currentUser?.id === target.id) {
        setCurrentUser({ ...currentUser, status: 'verified' });
      }
      // Submit membership application automatically upon verification
      const app: MembershipApplication = {
        id: `app_${Date.now()}`,
        userId: target.id,
        name: target.name,
        emailOrPhone: target.emailOrPhone,
        status: 'pending',
        submittedAt: new Date().toISOString().split('T')[0],
      };
      setApplications((prev) => [app, ...prev]);
      addAuditLog('USER_VERIFIED', `User email/phone verified: ${emailOrPhone}`);
      return true;
    }
    return false;
  }, [users, currentUser, addAuditLog]);

  // Membership Applications
  const approveApplication = useCallback((appId: string) => {
    const app = applications.find((a) => a.id === appId);
    if (!app) return;
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: 'approved' } : a)),
    );
    setUsers((prev) =>
      prev.map((u) => (u.id === app.userId ? { ...u, role: 'member', status: 'approved' } : u)),
    );
    addAuditLog('MEMBERSHIP_APPROVED', `Approved membership application for ${app.name} (${app.emailOrPhone})`);
  }, [applications, addAuditLog]);

  const rejectApplication = useCallback((appId: string, reason: string) => {
    const app = applications.find((a) => a.id === appId);
    if (!app) return;
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: 'rejected', rejectionReason: reason } : a)),
    );
    setUsers((prev) =>
      prev.map((u) => (u.id === app.userId ? { ...u, status: 'rejected' } : u)),
    );
    addAuditLog('MEMBERSHIP_REJECTED', `Rejected application for ${app.name}. Reason: ${reason}`);
  }, [applications, addAuditLog]);

  // Announcements
  const createAnnouncement = useCallback((title: string, content: string, urgent?: boolean) => {
    const newAnn: Announcement = {
      id: `ann_${Date.now()}`,
      title,
      content,
      author: currentUser.name,
      status: 'draft',
      urgent,
    };
    setAnnouncements((prev) => [newAnn, ...prev]);
    addAuditLog('ANNOUNCEMENT_CREATED', `Created draft announcement: "${title}"`);
  }, [currentUser, addAuditLog]);

  const submitAnnouncementForReview = useCallback((id: string) => {
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'pending_review' } : a)),
    );
    addAuditLog('ANNOUNCEMENT_SUBMITTED', `Submitted announcement ID ${id} for Palace Admin review`);
  }, [addAuditLog]);

  const approveAnnouncement = useCallback((id: string) => {
    setAnnouncements((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, status: 'published', publishedAt: new Date().toISOString().replace('T', ' ').substring(0, 16) }
          : a,
      ),
    );
    addAuditLog('ANNOUNCEMENT_APPROVED', `Approved and published announcement ID ${id}`);
  }, [addAuditLog]);

  const rejectAnnouncement = useCallback((id: string, comment: string) => {
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'rejected', reviewerComment: comment } : a)),
    );
    addAuditLog('ANNOUNCEMENT_REJECTED', `Rejected announcement ID ${id}. Comment: ${comment}`);
  }, [addAuditLog]);

  const broadcastUrgentNotice = useCallback((noticeId: string) => {
    const count = Math.floor(1000 + Math.random() * 2000);
    setUrgentNotice((prev) => prev ? { ...prev, broadcastCount: (prev.broadcastCount || 0) + count } : null);
    addAuditLog('URGENT_NOTICE_BROADCAST', `Broadcast urgent notice to ${count} opted-in members via SMS/Email`);
  }, [addAuditLog]);

  // Audience Requests
  const submitAudienceRequest = useCallback((name: string, contact: string, purpose: string, preferredDate: string, message?: string) => {
    const ref = `IFE-AUD-${Math.floor(100000 + Math.random() * 900000)}`;
    const req: AudienceRequest = {
      id: `req_${Date.now()}`,
      reference: ref,
      name,
      contact,
      purpose,
      preferredDate,
      message,
      status: 'pending',
      submittedAt: new Date().toISOString().split('T')[0],
    };
    setAudienceRequests((prev) => [req, ...prev]);
    addAuditLog('AUDIENCE_REQUEST_SUBMITTED', `Audience request created with reference ${ref} by ${name}`);
    return ref;
  }, [addAuditLog]);

  // Heritage
  const submitHeritageRecording = useCallback((data: { title: string; description: string; type: string; mediaUrl?: string; consentGivenBy: string; consentForm: string }) => {
    if (!data.consentGivenBy || !data.consentForm) {
      return { success: false, message: 'Consent details (who gave consent and form of consent) are strictly required for oral heritage preservation.' };
    }
    const item: HeritageSubmission = {
      id: `hs_${Date.now()}`,
      title: data.title,
      description: data.description,
      type: data.type,
      mediaUrl: data.mediaUrl,
      consentGivenBy: data.consentGivenBy,
      consentForm: data.consentForm,
      contributor: currentUser.name,
      contributorId: currentUser.id,
      status: 'pending_review',
      submittedAt: new Date().toISOString().split('T')[0],
    };
    setHeritageSubmissions((prev) => [item, ...prev]);
    addAuditLog('HERITAGE_SUBMITTED', `Oral heritage recording submitted: "${data.title}" with consent from ${data.consentGivenBy}`);
    return { success: true };
  }, [currentUser, addAuditLog]);

  const approveHeritageSubmission = useCallback((id: string, visibility: 'public' | 'members' | 'restricted') => {
    setHeritageSubmissions((prev) =>
      prev.map((h) => (h.id === id ? { ...h, status: 'approved', visibility } : h)),
    );
    addAuditLog('HERITAGE_APPROVED', `Heritage submission ID ${id} approved with visibility "${visibility}"`);
  }, [addAuditLog]);

  const rejectHeritageSubmission = useCallback((id: string, reason: string) => {
    setHeritageSubmissions((prev) =>
      prev.map((h) => (h.id === id ? { ...h, status: 'rejected', rejectionReason: reason } : h)),
    );
    addAuditLog('HERITAGE_REJECTED', `Heritage submission ID ${id} rejected. Reason: ${reason}`);
  }, [addAuditLog]);

  // Campaigns & Online Payments
  const createCampaign = useCallback((title: string, targetAmount: number, currency: string, deadline: string, description: string, linkedProjectId?: string) => {
    const c: Campaign = {
      id: `c_${Date.now()}`,
      title,
      targetAmount,
      currentAmount: 0,
      currency,
      deadline,
      status: 'draft',
      description,
      linkedProjectId,
    };
    setCampaigns((prev) => [c, ...prev]);
    addAuditLog('CAMPAIGN_CREATED', `Created fundraising campaign in Draft: "${title}" (${currency} ${targetAmount.toLocaleString()})`);
  }, [addAuditLog]);

  const publishCampaign = useCallback((id: string) => {
    setCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'published' } : c)),
    );
    addAuditLog('CAMPAIGN_PUBLISHED', `Published campaign ID ${id}`);
  }, [addAuditLog]);

  const processOnlinePayment = useCallback((campaignId: string, amount: number, currency: string) => {
    const camp = campaigns.find((c) => c.id === campaignId);
    const ref = `PAY-WEB-${Math.floor(100000 + Math.random() * 900000)}`;

    // Check if campaign is closed
    if (camp && camp.status === 'closed') {
      return { success: false, ref: '', pendingWebhook: false };
    }

    const pay: Payment = {
      id: `pay_${Date.now()}`,
      memberId: currentUser.id,
      memberName: currentUser.name,
      campaignId,
      campaignTitle: camp?.title || 'General Development Dues',
      amount,
      currency,
      date: new Date().toISOString().split('T')[0],
      status: 'pending', // Webhook pending verification
      transactionRef: ref,
      paymentMethod: 'online',
    };
    setPayments((prev) => [pay, ...prev]);
    addAuditLog('PAYMENT_INITIATED', `Online payment initiated ${ref} for ${currency} ${amount}`);
    return { success: true, ref, pendingWebhook: true };
  }, [campaigns, currentUser, addAuditLog]);

  const verifyWebhookPayment = useCallback((ref: string) => {
    setPayments((prev) => {
      const target = prev.find((p) => p.transactionRef === ref);
      if (!target) return prev;

      // Update campaign current amount
      setCampaigns((cList) =>
        cList.map((c) =>
          c.id === target.campaignId ? { ...c, currentAmount: c.currentAmount + target.amount } : c,
        ),
      );

      return prev.map((p) => (p.transactionRef === ref ? { ...p, status: 'successful' } : p));
    });
    addAuditLog('PAYMENT_WEBHOOK_VERIFIED', `Payment webhook confirmed for transaction ${ref}`);
  }, [addAuditLog]);

  // Offline Payments with Maker-Checker Rule
  const recordOfflinePayment = useCallback((payerName: string, amount: number, date: string, proofUrl: string, campaignId: string) => {
    const record: OfflinePaymentRecord = {
      id: `off_${Date.now()}`,
      payerName,
      amount,
      date,
      proofUrl,
      recordedByUserId: currentUser.id,
      recordedByUserName: currentUser.name,
      status: 'pending_approval',
      campaignId,
    };
    setOfflinePayments((prev) => [record, ...prev]);
    addAuditLog('OFFLINE_PAYMENT_RECORDED', `Recorded offline payment of NGN ${amount} for ${payerName} (Pending approval by second officer)`);
    return { success: true };
  }, [currentUser, addAuditLog]);

  const approveOfflinePayment = useCallback((id: string) => {
    const record = offlinePayments.find((p) => p.id === id);
    if (!record) return { success: false, message: 'Record not found.' };

    // MAKER-CHECKER RULE: The person who recorded a payment cannot approve it!
    if (record.recordedByUserId === currentUser.id) {
      return {
        success: false,
        message: 'Maker-Checker Violation: You cannot approve an offline payment that you recorded yourself. A second officer must verify and approve it.',
      };
    }

    setOfflinePayments((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              status: 'approved',
              approvedByUserId: currentUser.id,
              approvedByUserName: currentUser.name,
            }
          : p,
      ),
    );

    // Add to ledger payments & campaign total
    const camp = campaigns.find((c) => c.id === record.campaignId);
    const ledgerPay: Payment = {
      id: `pay_off_${Date.now()}`,
      memberId: 'offline_payer',
      memberName: record.payerName,
      campaignId: record.campaignId,
      campaignTitle: camp?.title || 'Community Campaign',
      amount: record.amount,
      currency: 'NGN',
      date: record.date,
      status: 'successful',
      transactionRef: `OFF-${record.id}`,
      paymentMethod: 'offline',
    };
    setPayments((prev) => [ledgerPay, ...prev]);

    setCampaigns((cList) =>
      cList.map((c) => (c.id === record.campaignId ? { ...c, currentAmount: c.currentAmount + record.amount } : c)),
    );

    addAuditLog('OFFLINE_PAYMENT_APPROVED', `Approved offline payment ID ${id} of NGN ${record.amount} recorded by ${record.recordedByUserName}`);
    return { success: true };
  }, [offlinePayments, currentUser, campaigns, addAuditLog]);

  // Projects & Updates
  const addProjectUpdate = useCallback((projectId: string, description: string, amountSpent: number, photoUrl?: string, note?: string) => {
    let warning: string | undefined = undefined;

    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId) return proj;

        const newSpent = proj.spentToDate + amountSpent;
        const newPercent = Math.min(100, Math.round((newSpent / proj.budget) * 100));

        if (newSpent > proj.budget) {
          warning = `Budget Warning: Spend (NGN ${newSpent.toLocaleString()}) exceeds total project budget (NGN ${proj.budget.toLocaleString()}). Mandatory explanation note recorded.`;
        }

        const updateItem: ProjectUpdate = {
          id: `pu_${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          description,
          amountSpent,
          note,
          photoUrl,
        };

        return {
          ...proj,
          spentToDate: newSpent,
          percentComplete: newPercent,
          photos: photoUrl ? [photoUrl, ...proj.photos] : proj.photos,
          updates: [updateItem, ...proj.updates],
        };
      }),
    );

    addAuditLog('PROJECT_UPDATE_ADDED', `Project update posted for ${projectId}. Spend: NGN ${amountSpent.toLocaleString()}`);
    return { warning };
  }, [addAuditLog]);

  // Marketplace & Tours
  const addProduct = useCallback((title: string, description: string, price: number, stock: number, imageUrl: string) => {
    if (!currentUser.vendorApproved && currentUser.role !== 'vendor' && currentUser.role !== 'super_admin') {
      return { success: false, message: 'Vendor account is pending approval. You cannot list products until approved by an administrator.' };
    }
    const newProd: VendorProduct = {
      id: `vp_${Date.now()}`,
      vendorId: currentUser.id,
      vendorName: currentUser.name,
      title,
      description,
      price,
      stock,
      imageUrl: imageUrl || 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      status: 'live',
    };
    setProducts((prev) => [newProd, ...prev]);
    addAuditLog('PRODUCT_LISTED', `New craft product listed: "${title}" at NGN ${price}`);
    return { success: true };
  }, [currentUser, addAuditLog]);

  const placeOrder = useCallback((cart: CartItem[], buyerName: string) => {
    // Check stock
    for (const item of cart) {
      if (item.product.stock < item.quantity) {
        return { success: false, message: `Item "${item.product.title}" is out of stock or insufficient quantity remaining.` };
      }
    }
    const total = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

    // Deduct stock
    setProducts((prev) =>
      prev.map((p) => {
        const cartMatch = cart.find((c) => c.product.id === p.id);
        if (cartMatch) {
          return { ...p, stock: p.stock - cartMatch.quantity };
        }
        return p;
      }),
    );

    const ord: Order = {
      id: orderId,
      buyerName,
      items: cart,
      totalAmount: total,
      status: 'paid',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };
    setOrders((prev) => [ord, ...prev]);
    addAuditLog('ORDER_PLACED', `Order ${orderId} placed by ${buyerName} for NGN ${total}`);
    return { success: true, orderId };
  }, [addAuditLog]);

  const bookTour = useCallback((tourId: string, date: string, groupSize: number) => {
    const tour = tours.find((t) => t.id === tourId);
    if (!tour) return { success: false, message: 'Tour not found.' };

    const existingBookingsCount = bookings
      .filter((b) => b.tourId === tourId && b.date === date)
      .reduce((sum, b) => sum + b.groupSize, 0);

    const remaining = tour.maxCapacity - existingBookingsCount;
    if (groupSize > remaining) {
      return {
        success: false,
        message: `Group size exceeds remaining capacity. Only ${remaining} place(s) left on ${date}.`,
      };
    }

    const booking: TourBooking = {
      id: `TB-${Math.floor(100000 + Math.random() * 900000)}`,
      tourId,
      tourName: tour.title,
      date,
      groupSize,
      totalPrice: tour.pricePerPerson * groupSize,
      meetingPoint: tour.meetingPoint,
      status: 'confirmed',
      bookedAt: new Date().toISOString().split('T')[0],
    };

    setBookings((prev) => [booking, ...prev]);
    addAuditLog('TOUR_BOOKED', `Tour booked: "${tour.title}" for ${groupSize} people on ${date}`);
    return { success: true, booking };
  }, [tours, bookings, addAuditLog]);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUserRole,
        registerAccount,
        verifyAccount,
        applications,
        approveApplication,
        rejectApplication,
        announcements,
        createAnnouncement,
        submitAnnouncementForReview,
        approveAnnouncement,
        rejectAnnouncement,
        urgentNotice,
        broadcastUrgentNotice,
        audienceRequests,
        submitAudienceRequest,
        heritageSubmissions,
        submitHeritageRecording,
        approveHeritageSubmission,
        rejectHeritageSubmission,
        campaigns,
        payments,
        unpaidLevies,
        createCampaign,
        publishCampaign,
        processOnlinePayment,
        verifyWebhookPayment,
        offlinePayments,
        recordOfflinePayment,
        approveOfflinePayment,
        projects,
        addProjectUpdate,
        products,
        addProduct,
        orders,
        placeOrder,
        tours,
        bookings,
        bookTour,
        businesses,
        auditLogs,
        addAuditLog,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppContextProvider');
  }
  return ctx;
}
