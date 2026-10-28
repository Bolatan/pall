import mongoose, { Schema, Document, Model } from 'mongoose';

// Bilingual Sub-schema helper
const BilingualSchema = new Schema(
  {
    en: { type: String, required: true },
    yo: { type: String, required: true },
  },
  { _id: false }
);

export interface IBilingual {
  en: string;
  yo: string;
}

// 1. User
export interface IUser extends Document {
  email?: string;
  phone?: string;
  name: string;
  quarter?: string;
  passwordHash: string;
  passwordSalt: string;
  role: 'USER' | 'MEMBER' | 'CHIEF' | 'CONTENT_EDITOR' | 'UNION_OFFICER' | 'PALACE_ADMIN' | 'VENDOR' | 'SUPER_ADMIN';
  isActive: boolean;
  membershipStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  membershipApprovedBy?: string;
  membershipApprovedAt?: Date;
  otpCode?: string;
  otpExpiresAt?: Date;
  resetToken?: string;
  resetTokenExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, unique: true, sparse: true, trim: true, lowercase: true, index: true },
    phone: { type: String, unique: true, sparse: true, trim: true, index: true },
    name: { type: String, required: true },
    quarter: { type: String },
    passwordHash: { type: String, required: true },
    passwordSalt: { type: String, required: true },
    role: {
      type: String,
      enum: ['USER', 'MEMBER', 'CHIEF', 'CONTENT_EDITOR', 'UNION_OFFICER', 'PALACE_ADMIN', 'VENDOR', 'SUPER_ADMIN'],
      default: 'USER',
    },
    isActive: { type: Boolean, default: false },
    membershipStatus: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'PENDING',
    },
    membershipApprovedBy: { type: String },
    membershipApprovedAt: { type: Date },
    otpCode: { type: String },
    otpExpiresAt: { type: Date },
    resetToken: { type: String },
    resetTokenExpiresAt: { type: Date },
  },
  { timestamps: true }
);

UserSchema.index({ email: 1 }, { unique: true, sparse: true });
UserSchema.index({ phone: 1 }, { unique: true, sparse: true });

// 2. Chief
export interface IChief extends Document {
  slug: string;
  name: IBilingual;
  title: IBilingual;
  quarter: IBilingual;
  order: number;
  image: string;
  bio: IBilingual;
  responsibilities: IBilingual;
  status: 'draft' | 'review' | 'published' | 'archived';
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ChiefSchema = new Schema<IChief>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    name: { type: BilingualSchema, required: true },
    title: { type: BilingualSchema, required: true },
    quarter: { type: BilingualSchema, required: true },
    order: { type: Number, required: true, default: 0 },
    image: { type: String, required: true },
    bio: { type: BilingualSchema, required: true },
    responsibilities: { type: BilingualSchema, required: true },
    status: {
      type: String,
      enum: ['draft', 'review', 'published', 'archived'],
      default: 'published',
    },
    createdBy: { type: String },
  },
  { timestamps: true }
);

ChiefSchema.index({ slug: 1 }, { unique: true });

// 3. Post (news, announcements, events)
export interface IPost extends Document {
  slug: string;
  postType: 'news' | 'announcement' | 'event';
  category: 'announcement' | 'event' | 'festival' | 'community' | 'development' | 'security' | 'emergency';
  title: IBilingual;
  excerpt: IBilingual;
  body: IBilingual;
  author: string;
  date: Date;
  image: string;
  urgent?: boolean;
  status: 'draft' | 'review' | 'published' | 'archived';
  createdBy?: string;
  // Event-specific fields
  time?: IBilingual;
  location?: IBilingual;
  eventCategoryKey?: 'festival' | 'meeting' | 'funeral' | 'ceremony' | 'community';
  attending?: number;
  capacity?: number;
  free?: boolean;
  rsvpEnabled?: boolean;
  rsvps?: Map<string, { userId: string; userName: string; status: string; rsvpAt: Date }>;
  // Emergency broadcast logs
  broadcastSms?: boolean;
  broadcastEmail?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema = new Schema<IPost>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    postType: { type: String, enum: ['news', 'announcement', 'event'], required: true },
    category: {
      type: String,
      enum: ['announcement', 'event', 'festival', 'community', 'development', 'security', 'emergency'],
      required: true,
    },
    title: { type: BilingualSchema, required: true },
    excerpt: { type: BilingualSchema, required: true },
    body: { type: BilingualSchema, required: true },
    author: { type: String, required: true },
    date: { type: Date, required: true, default: Date.now },
    image: { type: String, required: true },
    urgent: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['draft', 'review', 'published', 'archived'],
      default: 'published',
    },
    createdBy: { type: String },
    time: { type: BilingualSchema },
    location: { type: BilingualSchema },
    eventCategoryKey: { type: String, enum: ['festival', 'meeting', 'funeral', 'ceremony', 'community'] },
    attending: { type: Number, default: 0 },
    capacity: { type: Number },
    free: { type: Boolean, default: true },
    rsvpEnabled: { type: Boolean, default: false },
    rsvps: {
      type: Map,
      of: new Schema(
        {
          userId: { type: String, required: true },
          userName: { type: String, required: true },
          status: { type: String, enum: ['attending', 'not_attending', 'maybe'], required: true },
          rsvpAt: { type: Date, default: Date.now },
        },
        { _id: false }
      ),
    },
    broadcastSms: { type: Boolean, default: false },
    broadcastEmail: { type: Boolean, default: false },
  },
  { timestamps: true }
);

PostSchema.index({ slug: 1 }, { unique: true });

// 4. HeritageItem
export interface IHeritageItem extends Document {
  slug: string;
  type: IBilingual;
  categoryKey: 'oriki' | 'proverb' | 'story' | 'festival';
  mediaType: 'text' | 'image' | 'audio' | 'video';
  title: IBilingual;
  description: IBilingual;
  textContent?: IBilingual;
  audioUrl?: string;
  videoUrl?: string;
  contributor: string;
  contributorId?: string;
  language: IBilingual;
  clan: IBilingual;
  date: Date;
  image: string;
  access: 'public' | 'members' | 'restricted';
  consentStatus: 'contributor_approved' | 'family_approved' | 'palace_approved';
  consentGiver?: string;
  consentForm?: string;
  rejectionReason?: string;
  tags: string[];
  status: 'published' | 'pending_review' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

const HeritageItemSchema = new Schema<IHeritageItem>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    type: { type: BilingualSchema, required: true },
    categoryKey: { type: String, enum: ['oriki', 'proverb', 'story', 'festival'], required: true },
    mediaType: { type: String, enum: ['text', 'image', 'audio', 'video'], required: true },
    title: { type: BilingualSchema, required: true },
    description: { type: BilingualSchema, required: true },
    textContent: { type: BilingualSchema },
    audioUrl: { type: String },
    videoUrl: { type: String },
    contributor: { type: String, required: true },
    contributorId: { type: String },
    language: { type: BilingualSchema, required: true },
    clan: { type: BilingualSchema, required: true },
    date: { type: Date, default: Date.now },
    image: { type: String, required: true },
    access: { type: String, enum: ['public', 'members', 'restricted'], default: 'public' },
    consentStatus: {
      type: String,
      enum: ['contributor_approved', 'family_approved', 'palace_approved'],
      default: 'contributor_approved',
    },
    consentGiver: { type: String },
    consentForm: { type: String },
    rejectionReason: { type: String },
    tags: [{ type: String }],
    status: { type: String, enum: ['published', 'pending_review', 'rejected'], default: 'published' },
  },
  { timestamps: true }
);

HeritageItemSchema.index({ slug: 1 }, { unique: true });

// 5. Levy (Levies / Campaigns)
export interface ILevy extends Document {
  slug: string;
  title: IBilingual;
  description: IBilingual;
  targetAmount: number;
  raisedAmount: number;
  currency: 'NGN' | 'USD' | 'GBP' | 'EUR';
  deadline: Date;
  category: 'annual_dues' | 'infrastructure' | 'education' | 'health' | 'culture';
  status: 'active' | 'completed' | 'closed';
  donorsCount: number;
  linkedProjectId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const LevySchema = new Schema<ILevy>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    title: { type: BilingualSchema, required: true },
    description: { type: BilingualSchema, required: true },
    targetAmount: { type: Number, required: true, min: 0 },
    raisedAmount: { type: Number, default: 0, min: 0 },
    currency: { type: String, enum: ['NGN', 'USD', 'GBP', 'EUR'], default: 'NGN' },
    deadline: { type: Date, required: true },
    category: {
      type: String,
      enum: ['annual_dues', 'infrastructure', 'education', 'health', 'culture'],
      required: true,
    },
    status: { type: String, enum: ['active', 'completed', 'closed'], default: 'active' },
    donorsCount: { type: Number, default: 0, min: 0 },
    linkedProjectId: { type: Schema.Types.ObjectId, ref: 'Project' },
  },
  { timestamps: true }
);

LevySchema.index({ slug: 1 }, { unique: true });

// 6. Payment
export interface IPayment extends Document {
  paymentRef: string;
  payerName: string;
  payerEmail: string;
  amount: number;
  currency: string;
  campaignTitle: string;
  levyId?: Schema.Types.ObjectId;
  date: Date;
  status: 'SUCCESSFUL' | 'PENDING' | 'FAILED';
  method: 'PAYSTACK' | 'FLUTTERWAVE' | 'BANK_TRANSFER' | 'CASH';
  receiptRef: string;
  isAnonymous?: boolean;
  approvedByOfficer1?: string;
  approvedByOfficer2?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    paymentRef: { type: String, required: true, unique: true, trim: true, index: true },
    payerName: { type: String, required: true },
    payerEmail: { type: String, required: true, trim: true, lowercase: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: 'NGN' },
    campaignTitle: { type: String, required: true },
    levyId: { type: Schema.Types.ObjectId, ref: 'Levy' },
    date: { type: Date, default: Date.now },
    status: { type: String, enum: ['SUCCESSFUL', 'PENDING', 'FAILED'], default: 'PENDING' },
    method: { type: String, enum: ['PAYSTACK', 'FLUTTERWAVE', 'BANK_TRANSFER', 'CASH'], required: true },
    receiptRef: { type: String, required: true },
    isAnonymous: { type: Boolean, default: false },
    approvedByOfficer1: { type: String },
    approvedByOfficer2: { type: String },
  },
  { timestamps: true }
);

PaymentSchema.index({ paymentRef: 1 }, { unique: true });
PaymentSchema.index({ payerEmail: 1 });

// 7. ProjectUpdate (embedded or standalone model)
export interface IProjectUpdate extends Document {
  projectId: Schema.Types.ObjectId;
  date: Date;
  title: IBilingual;
  description: IBilingual;
  amountSpent: number;
  milestone: IBilingual;
  image?: string;
  overrunNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const ProjectUpdateSchema = new Schema<IProjectUpdate>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    date: { type: Date, default: Date.now },
    title: { type: BilingualSchema, required: true },
    description: { type: BilingualSchema, required: true },
    amountSpent: { type: Number, required: true, min: 0 },
    milestone: { type: BilingualSchema, required: true },
    image: { type: String },
    overrunNote: { type: String },
  },
  { timestamps: true }
);

// 8. Project
export interface IProject extends Document {
  slug: string;
  title: IBilingual;
  description: IBilingual;
  budget: number;
  spentToDate: number;
  location: IBilingual;
  startDate: Date;
  status: 'in_progress' | 'completed' | 'planned';
  image: string;
  linkedCampaignId?: Schema.Types.ObjectId;
  updates: IProjectUpdate[];
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    title: { type: BilingualSchema, required: true },
    description: { type: BilingualSchema, required: true },
    budget: { type: Number, required: true, min: 0 },
    spentToDate: { type: Number, default: 0, min: 0 },
    location: { type: BilingualSchema, required: true },
    startDate: { type: Date, required: true },
    status: { type: String, enum: ['in_progress', 'completed', 'planned'], default: 'planned' },
    image: { type: String, required: true },
    linkedCampaignId: { type: Schema.Types.ObjectId, ref: 'Levy' },
    updates: [ProjectUpdateSchema],
  },
  { timestamps: true }
);

ProjectSchema.index({ slug: 1 }, { unique: true });

// 9. Product
export interface IProduct extends Document {
  slug: string;
  vendorId: string;
  vendorName: string;
  title: IBilingual;
  description: IBilingual;
  price: number;
  currency: 'NGN' | 'USD';
  category: 'adire' | 'beadwork' | 'carving' | 'bronze' | 'souvenir';
  image: string;
  stock: number;
  featured?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    vendorId: { type: String, required: true },
    vendorName: { type: String, required: true },
    title: { type: BilingualSchema, required: true },
    description: { type: BilingualSchema, required: true },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ['NGN', 'USD'], default: 'NGN' },
    category: { type: String, enum: ['adire', 'beadwork', 'carving', 'bronze', 'souvenir'], required: true },
    image: { type: String, required: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ProductSchema.index({ slug: 1 }, { unique: true });

// 10. Order
export interface IOrderItem {
  productId: string;
  productTitle: string;
  vendorId: string;
  vendorName: string;
  price: number;
  quantity: number;
}

export interface IOrder extends Document {
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  items: IOrderItem[];
  subtotal: number;
  communityLevyAmount: number;
  totalAmount: number;
  status: 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  paymentRef: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: String, required: true },
    productTitle: { type: String, required: true },
    vendorId: { type: String, required: true },
    vendorName: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    buyerName: { type: String, required: true },
    buyerEmail: { type: String, required: true, trim: true, lowercase: true, index: true },
    buyerPhone: { type: String, required: true, trim: true, index: true },
    items: [OrderItemSchema],
    subtotal: { type: Number, required: true, min: 0 },
    communityLevyAmount: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'],
      default: 'PENDING',
    },
    paymentRef: { type: String, required: true, unique: true, trim: true, index: true },
  },
  { timestamps: true }
);

OrderSchema.index({ paymentRef: 1 }, { unique: true });
OrderSchema.index({ buyerEmail: 1 });
OrderSchema.index({ buyerPhone: 1 });

// 11. Tour
export interface ITour extends Document {
  slug: string;
  title: IBilingual;
  description: IBilingual;
  guideName: string;
  duration: IBilingual;
  pricePerPerson: number;
  currency: 'NGN' | 'USD';
  capacityPerSlot: number;
  bookedCount: number;
  meetingPoint: IBilingual;
  image: string;
  availableDates: Date[];
  createdAt: Date;
  updatedAt: Date;
}

const TourSchema = new Schema<ITour>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    title: { type: BilingualSchema, required: true },
    description: { type: BilingualSchema, required: true },
    guideName: { type: String, required: true },
    duration: { type: BilingualSchema, required: true },
    pricePerPerson: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ['NGN', 'USD'], default: 'NGN' },
    capacityPerSlot: { type: Number, required: true, min: 1 },
    bookedCount: { type: Number, default: 0, min: 0 },
    meetingPoint: { type: BilingualSchema, required: true },
    image: { type: String, required: true },
    availableDates: [{ type: Date }],
  },
  { timestamps: true }
);

TourSchema.index({ slug: 1 }, { unique: true });

// 12. Booking (Tour Bookings)
export interface IBooking extends Document {
  tourId: Schema.Types.ObjectId;
  tourTitle: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  date: Date;
  guestsCount: number;
  totalPrice: number;
  status: 'CONFIRMED' | 'CANCELLED';
  paymentRef?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    tourId: { type: Schema.Types.ObjectId, ref: 'Tour', required: true },
    tourTitle: { type: String, required: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true, trim: true, lowercase: true, index: true },
    customerPhone: { type: String, required: true, trim: true, index: true },
    date: { type: Date, required: true },
    guestsCount: { type: Number, required: true, min: 1 },
    totalPrice: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['CONFIRMED', 'CANCELLED'], default: 'CONFIRMED' },
    paymentRef: { type: String, sparse: true, trim: true, index: true },
  },
  { timestamps: true }
);

BookingSchema.index({ customerEmail: 1 });
BookingSchema.index({ customerPhone: 1 });
BookingSchema.index({ paymentRef: 1 }, { sparse: true });

// 13. Business (Local Business Directory & Vendors)
export interface IBusiness extends Document {
  slug: string;
  name: string;
  email?: string;
  phone?: string;
  category: IBilingual;
  quarter: IBilingual;
  address: IBilingual;
  hours?: IBilingual;
  approved: boolean;
  description: IBilingual;
  image: string;
  createdAt: Date;
  updatedAt: Date;
}

const BusinessSchema = new Schema<IBusiness>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    name: { type: String, required: true },
    email: { type: String, sparse: true, trim: true, lowercase: true, index: true },
    phone: { type: String, sparse: true, trim: true, index: true },
    category: { type: BilingualSchema, required: true },
    quarter: { type: BilingualSchema, required: true },
    address: { type: BilingualSchema, required: true },
    hours: { type: BilingualSchema },
    approved: { type: Boolean, default: false },
    description: { type: BilingualSchema, required: true },
    image: { type: String, required: true },
  },
  { timestamps: true }
);

BusinessSchema.index({ slug: 1 }, { unique: true });
BusinessSchema.index({ email: 1 }, { sparse: true });
BusinessSchema.index({ phone: 1 }, { sparse: true });

// 14. AuditLog
export interface IAuditLog extends Document {
  timestamp: Date;
  actorId: string;
  actorName: string;
  actorRole: string;
  actorEmail?: string;
  action: string;
  category: 'ADMIN' | 'FINANCIAL' | 'AUTH' | 'MEMBERSHIP';
  targetId?: string;
  details: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    timestamp: { type: Date, default: Date.now },
    actorId: { type: String, required: true },
    actorName: { type: String, required: true },
    actorRole: { type: String, required: true },
    actorEmail: { type: String, trim: true, lowercase: true, index: true },
    action: { type: String, required: true },
    category: {
      type: String,
      enum: ['ADMIN', 'FINANCIAL', 'AUTH', 'MEMBERSHIP'],
      required: true,
    },
    targetId: { type: String },
    details: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

AuditLogSchema.index({ actorEmail: 1 });

// Helper function to compile or retrieve existing models in Next.js hot-reloading environment
function getOrCreateModel<T extends Document>(modelName: string, schema: Schema<T>): Model<T> {
  return (mongoose.models[modelName] as Model<T>) || mongoose.model<T>(modelName, schema);
}

// Export Models
export const User: Model<IUser> = getOrCreateModel<IUser>('User', UserSchema);
export const Chief: Model<IChief> = getOrCreateModel<IChief>('Chief', ChiefSchema);
export const Post: Model<IPost> = getOrCreateModel<IPost>('Post', PostSchema);
export const HeritageItem: Model<IHeritageItem> = getOrCreateModel<IHeritageItem>('HeritageItem', HeritageItemSchema);
export const Levy: Model<ILevy> = getOrCreateModel<ILevy>('Levy', LevySchema);
export const Payment: Model<IPayment> = getOrCreateModel<IPayment>('Payment', PaymentSchema);
export const ProjectUpdate: Model<IProjectUpdate> = getOrCreateModel<IProjectUpdate>('ProjectUpdate', ProjectUpdateSchema);
export const Project: Model<IProject> = getOrCreateModel<IProject>('Project', ProjectSchema);
export const Product: Model<IProduct> = getOrCreateModel<IProduct>('Product', ProductSchema);
export const Order: Model<IOrder> = getOrCreateModel<IOrder>('Order', OrderSchema);
export const Tour: Model<ITour> = getOrCreateModel<ITour>('Tour', TourSchema);
export const Booking: Model<IBooking> = getOrCreateModel<IBooking>('Booking', BookingSchema);
export const Business: Model<IBusiness> = getOrCreateModel<IBusiness>('Business', BusinessSchema);
export const AuditLog: Model<IAuditLog> = getOrCreateModel<IAuditLog>('AuditLog', AuditLogSchema);
