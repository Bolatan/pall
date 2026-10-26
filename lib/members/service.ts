import crypto from 'crypto';
import { authService } from '@/lib/auth/service';
import { UserPublic } from '@/lib/auth/types';
import {
  MemberProfile,
  Campaign,
  PaymentRecord,
  DonorRecord,
  DigitalReceipt,
  OutstandingDue,
  DuesReminderLog,
  SupportedCurrency,
  PaymentProvider,
  PaymentStatus,
  LocationType,
  MemberPrivacySettings,
} from './types';

class MemberService {
  private profiles: Map<string, MemberProfile> = new Map();
  private campaigns: Map<string, Campaign> = new Map();
  private payments: Map<string, PaymentRecord> = new Map();
  private outstandingDues: Map<string, OutstandingDue> = new Map();
  private reminderLogs: DuesReminderLog[] = [];

  constructor() {
    this.seedDefaultData();
  }

  // Profile Management (FR-MEM-01, FR-MEM-10)
  public getProfile(userId: string): MemberProfile {
    let profile = this.profiles.get(userId);
    if (!profile) {
      const user = authService.getUserById(userId);
      profile = {
        userId,
        name: user?.name || 'Member',
        email: user?.email,
        phone: user?.phone,
        quarter: user?.quarter || 'Iremo',
        family: user?.quarter ? `${user.quarter} Household` : 'Ife Indigene',
        location: 'home',
        contactDetails: user?.phone || user?.email || '',
        privacy: {
          isPublicInDirectory: true,
          showEmail: true,
          showPhone: true,
          showLocation: true,
          showQuarter: true,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.profiles.set(userId, profile);
    }
    return profile;
  }

  public updateProfile(
    userId: string,
    updates: Partial<{
      quarter: string;
      family: string;
      location: LocationType;
      contactDetails: string;
      privacy: Partial<MemberPrivacySettings>;
    }>
  ): MemberProfile {
    const profile = this.getProfile(userId);
    if (updates.quarter !== undefined) profile.quarter = updates.quarter;
    if (updates.family !== undefined) profile.family = updates.family;
    if (updates.location !== undefined) profile.location = updates.location;
    if (updates.contactDetails !== undefined) profile.contactDetails = updates.contactDetails;
    if (updates.privacy) {
      profile.privacy = { ...profile.privacy, ...updates.privacy };
    }
    profile.updatedAt = new Date().toISOString();
    this.profiles.set(userId, profile);
    return profile;
  }

  // Member Directory (FR-MEM-10)
  public getMemberDirectory(search?: string, quarter?: string, location?: LocationType) {
    const allUsers = authService.getAllUsers();
    return allUsers
      .filter((u) => u.membershipStatus === 'APPROVED')
      .map((u) => {
        const prof = this.getProfile(u.id);
        return { user: u, profile: prof };
      })
      .filter(({ profile }) => profile.privacy.isPublicInDirectory)
      .filter(({ user, profile }) => {
        if (quarter && profile.quarter?.toLowerCase() !== quarter.toLowerCase()) return false;
        if (location && profile.location !== location) return false;
        if (search) {
          const q = search.toLowerCase();
          const matchName = user.name.toLowerCase().includes(q);
          const matchQuarter = profile.quarter?.toLowerCase().includes(q);
          const matchFamily = profile.family?.toLowerCase().includes(q);
          return matchName || matchQuarter || matchFamily;
        }
        return true;
      })
      .map(({ user, profile }) => ({
        id: user.id,
        name: user.name,
        role: user.role,
        quarter: profile.privacy.showQuarter ? profile.quarter : undefined,
        family: profile.privacy.showQuarter ? profile.family : undefined,
        location: profile.privacy.showLocation ? profile.location : undefined,
        email: profile.privacy.showEmail ? user.email : undefined,
        phone: profile.privacy.showPhone ? user.phone : undefined,
        contactDetails: profile.privacy.showPhone || profile.privacy.showEmail ? profile.contactDetails : undefined,
      }));
  }

  // Campaigns & Levies (FR-MEM-02, FR-MEM-07)
  public createCampaign(
    actor: UserPublic,
    data: {
      title: string;
      description: string;
      targetAmount: number;
      currency: SupportedCurrency;
      deadline: string;
      isLevy?: boolean;
      allowAnonymous?: boolean;
    }
  ): Campaign {
    if (actor.role !== 'UNION_OFFICER' && actor.role !== 'PALACE_ADMIN') {
      throw new Error('FORBIDDEN: Only Union Officers and Palace Admins can create levies and campaigns.');
    }

    const campaignId = `cmp_${crypto.randomBytes(8).toString('hex')}`;
    const campaign: Campaign = {
      id: campaignId,
      title: data.title.trim(),
      description: data.description.trim(),
      targetAmount: Number(data.targetAmount),
      currentAmount: 0,
      currency: data.currency,
      deadline: data.deadline,
      createdBy: actor.id,
      createdAt: new Date().toISOString(),
      isLevy: !!data.isLevy,
      allowAnonymous: data.allowAnonymous !== undefined ? data.allowAnonymous : true,
      isActive: true,
    };

    this.campaigns.set(campaign.id, campaign);

    authService.recordAuditLog(
      { id: actor.id, name: actor.name, role: actor.role },
      'FINANCIAL',
      'CAMPAIGN_CREATED',
      campaign.id,
      { title: campaign.title, targetAmount: campaign.targetAmount, currency: campaign.currency, isLevy: campaign.isLevy }
    );

    return campaign;
  }

  public getCampaigns(): Campaign[] {
    return Array.from(this.campaigns.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  public getCampaignById(id: string): Campaign | undefined {
    return this.campaigns.get(id);
  }

  public getCampaignDonors(campaignId: string): DonorRecord[] {
    const donors: DonorRecord[] = [];
    for (const payment of Array.from(this.payments.values())) {
      if (
        payment.campaignId === campaignId &&
        payment.status === 'CONFIRMED'
      ) {
        donors.push({
          id: payment.id,
          campaignId: payment.campaignId,
          donorName: payment.isAnonymous ? 'Anonymous Donor' : payment.userName,
          isAnonymous: !!payment.isAnonymous,
          amount: payment.amount,
          currency: payment.currency,
          paidAt: payment.receipt?.issuedAt || payment.updatedAt,
        });
      }
    }
    return donors.sort((a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime());
  }

  // Payments & Dues (FR-MEM-03, FR-MEM-04, FR-MEM-05, FR-MEM-06, FR-MEM-08)
  public initiateOnlinePayment(params: {
    userId: string;
    userName: string;
    userEmail?: string;
    campaignId?: string;
    title: string;
    amount: number;
    currency: SupportedCurrency;
    provider: 'paystack' | 'flutterwave';
    isAnonymous?: boolean;
  }): PaymentRecord {
    const paymentId = `pay_${crypto.randomBytes(8).toString('hex')}`;
    const transactionRef = `${params.provider.toUpperCase()}_TX_${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

    const payment: PaymentRecord = {
      id: paymentId,
      userId: params.userId,
      userName: params.userName,
      userEmail: params.userEmail,
      campaignId: params.campaignId,
      type: params.campaignId ? 'CAMPAIGN_DONATION' : 'MEMBERSHIP_DUE',
      title: params.title,
      amount: Number(params.amount),
      currency: params.currency,
      provider: params.provider,
      transactionRef,
      status: 'PENDING',
      isAnonymous: params.isAnonymous,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.payments.set(payment.id, payment);
    return payment;
  }

  public recordOfflinePayment(params: {
    userId: string;
    userName: string;
    userEmail?: string;
    campaignId?: string;
    title: string;
    amount: number;
    currency: SupportedCurrency;
    provider: 'bank_transfer' | 'cash_offline';
    proofNote: string;
    isAnonymous?: boolean;
  }): PaymentRecord {
    const paymentId = `pay_${crypto.randomBytes(8).toString('hex')}`;
    const transactionRef = `OFFLINE_${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

    const payment: PaymentRecord = {
      id: paymentId,
      userId: params.userId,
      userName: params.userName,
      userEmail: params.userEmail,
      campaignId: params.campaignId,
      type: params.campaignId ? 'CAMPAIGN_DONATION' : 'MEMBERSHIP_DUE',
      title: params.title,
      amount: Number(params.amount),
      currency: params.currency,
      provider: params.provider,
      transactionRef,
      status: 'APPROVAL_REQUIRED',
      proofNote: params.proofNote,
      isAnonymous: params.isAnonymous,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.payments.set(payment.id, payment);

    const user = authService.getUserById(params.userId);
    authService.recordAuditLog(
      { id: params.userId, name: params.userName, role: user?.role || 'USER' },
      'FINANCIAL',
      'OFFLINE_PAYMENT_SUBMITTED',
      payment.id,
      { title: payment.title, amount: payment.amount, currency: payment.currency, provider: payment.provider, proofNote: payment.proofNote }
    );

    return payment;
  }

  // Server-side Webhook Confirmation (FR-MEM-04, FR-MEM-05)
  public confirmPaymentWebhook(transactionRef: string, provider: PaymentProvider): PaymentRecord {
    let targetPayment: PaymentRecord | undefined;
    for (const p of Array.from(this.payments.values())) {
      if (p.transactionRef === transactionRef) {
        targetPayment = p;
        break;
      }
    }

    if (!targetPayment) {
      throw new Error(`Payment not found for transaction reference: ${transactionRef}`);
    }

    if (targetPayment.status === 'CONFIRMED') {
      return targetPayment;
    }

    targetPayment.status = 'CONFIRMED';
    targetPayment.updatedAt = new Date().toISOString();

    // Issue Digital Receipt (FR-MEM-05)
    const receiptNumber = `RCT-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const receipt: DigitalReceipt = {
      receiptNumber,
      paymentId: targetPayment.id,
      userName: targetPayment.userName,
      userEmail: targetPayment.userEmail || `${targetPayment.userId}@ileife.ng`,
      title: targetPayment.title,
      amount: targetPayment.amount,
      currency: targetPayment.currency,
      provider,
      transactionRef,
      issuedAt: new Date().toISOString(),
    };

    targetPayment.receipt = receipt;

    // Update Campaign Progress if applicable
    if (targetPayment.campaignId) {
      const campaign = this.campaigns.get(targetPayment.campaignId);
      if (campaign) {
        campaign.currentAmount += targetPayment.amount;
        this.campaigns.set(campaign.id, campaign);
      }
    }

    // Mark outstanding due as paid if matching
    this.markOutstandingDuePaid(targetPayment.userId, targetPayment.title);

    authService.recordAuditLog(
      { id: 'system_webhook', name: 'Server Webhook Handler', role: 'PALACE_ADMIN' },
      'FINANCIAL',
      'PAYMENT_CONFIRMED_WEBHOOK',
      targetPayment.id,
      { receiptNumber, transactionRef, amount: targetPayment.amount, currency: targetPayment.currency, provider }
    );

    return targetPayment;
  }

  // Offline Payment Approval by Union Officer (FR-MEM-08)
  public approveOfflinePayment(
    actor: UserPublic,
    paymentId: string,
    status: 'CONFIRMED' | 'FAILED'
  ): PaymentRecord {
    if (actor.role !== 'UNION_OFFICER' && actor.role !== 'PALACE_ADMIN') {
      throw new Error('FORBIDDEN: Only Union Officers and Palace Admins can approve offline payments.');
    }

    const payment = this.payments.get(paymentId);
    if (!payment) {
      throw new Error('Payment record not found.');
    }

    payment.status = status;
    payment.approvedBy = actor.id;
    payment.approvedAt = new Date().toISOString();
    payment.updatedAt = new Date().toISOString();

    if (status === 'CONFIRMED') {
      const receiptNumber = `RCT-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      payment.receipt = {
        receiptNumber,
        paymentId: payment.id,
        userName: payment.userName,
        userEmail: payment.userEmail || `${payment.userId}@ileife.ng`,
        title: payment.title,
        amount: payment.amount,
        currency: payment.currency,
        provider: payment.provider,
        transactionRef: payment.transactionRef,
        issuedAt: new Date().toISOString(),
      };

      if (payment.campaignId) {
        const campaign = this.campaigns.get(payment.campaignId);
        if (campaign) {
          campaign.currentAmount += payment.amount;
          this.campaigns.set(campaign.id, campaign);
        }
      }

      this.markOutstandingDuePaid(payment.userId, payment.title);
    }

    authService.recordAuditLog(
      { id: actor.id, name: actor.name, role: actor.role },
      'FINANCIAL',
      `OFFLINE_PAYMENT_${status}`,
      payment.id,
      { approvedBy: actor.name, title: payment.title, amount: payment.amount }
    );

    return payment;
  }

  public getPendingOfflinePayments(actor: UserPublic): PaymentRecord[] {
    if (actor.role !== 'UNION_OFFICER' && actor.role !== 'PALACE_ADMIN') {
      throw new Error('FORBIDDEN: Only Union Officers and Palace Admins can view pending offline approvals.');
    }

    return Array.from(this.payments.values())
      .filter((p) => p.status === 'APPROVAL_REQUIRED')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Member Payment History & Outstanding Dues (FR-MEM-06)
  public getUserPayments(userId: string): PaymentRecord[] {
    return Array.from(this.payments.values())
      .filter((p) => p.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public getOutstandingDues(userId: string): OutstandingDue[] {
    return Array.from(this.outstandingDues.values())
      .filter((d) => d.userId === userId && !d.isPaid)
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  }

  private markOutstandingDuePaid(userId: string, title: string) {
    for (const due of Array.from(this.outstandingDues.values())) {
      if (
        due.userId === userId &&
        !due.isPaid &&
        due.title.toLowerCase().trim() === title.toLowerCase().trim()
      ) {
        due.isPaid = true;
        this.outstandingDues.set(due.id, due);
      }
    }
  }

  // Reminders for Unpaid Dues (FR-MEM-09)
  public sendDuesReminder(
    actor: UserPublic,
    params: {
      userId: string;
      dueTitle: string;
      channel: 'email' | 'sms';
    }
  ): DuesReminderLog {
    if (actor.role !== 'UNION_OFFICER' && actor.role !== 'PALACE_ADMIN') {
      throw new Error('FORBIDDEN: Only Union Officers and Palace Admins can send dues reminders.');
    }

    const user = authService.getUserById(params.userId);
    if (!user) {
      throw new Error('Target member not found.');
    }

    const dues = this.getOutstandingDues(params.userId);
    const targetDue = dues.find((d) => d.title.toLowerCase() === params.dueTitle.toLowerCase()) || dues[0];

    const contact = params.channel === 'email' ? user.email || 'member@ileife.ng' : user.phone || '+2348000000000';

    const reminder: DuesReminderLog = {
      id: `rem_${crypto.randomBytes(8).toString('hex')}`,
      userId: user.id,
      userName: user.name,
      userContact: contact,
      dueTitle: targetDue ? targetDue.title : params.dueTitle,
      amount: targetDue ? targetDue.amount : 5000,
      currency: targetDue ? targetDue.currency : 'NGN',
      channel: params.channel,
      sentAt: new Date().toISOString(),
      sentBy: actor.name,
      status: 'SENT',
    };

    this.reminderLogs.push(reminder);

    authService.recordAuditLog(
      { id: actor.id, name: actor.name, role: actor.role },
      'FINANCIAL',
      'DUES_REMINDER_SENT',
      user.id,
      { channel: params.channel, dueTitle: reminder.dueTitle, amount: reminder.amount, contact }
    );

    return reminder;
  }

  public getReminderLogs(actor: UserPublic): DuesReminderLog[] {
    if (actor.role !== 'UNION_OFFICER' && actor.role !== 'PALACE_ADMIN') {
      throw new Error('FORBIDDEN: Only Union Officers can view reminder logs.');
    }
    return [...this.reminderLogs].sort(
      (a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime()
    );
  }

  // Default Seed Data
  private seedDefaultData(): void {
    const c1: Campaign = {
      id: 'cmp_01',
      title: '2026 Annual Union Levy & Heritage Preservation Fund',
      description: 'Mandatory annual development levy supporting community infrastructure, school renovations, and palace heritage archiving.',
      targetAmount: 50000000,
      currentAmount: 32500000,
      currency: 'NGN',
      deadline: '2026-12-31',
      createdBy: 'usr_officer_01',
      createdAt: new Date().toISOString(),
      isLevy: true,
      allowAnonymous: true,
      isActive: true,
    };

    const c2: Campaign = {
      id: 'cmp_02',
      title: 'Diaspora Health Centre & Borehole Project',
      description: 'Special campaign funded by diaspora and home members to outfit the Iremo Community Health Centre.',
      targetAmount: 100000,
      currentAmount: 65000,
      currency: 'USD',
      deadline: '2026-11-30',
      createdBy: 'usr_officer_01',
      createdAt: new Date().toISOString(),
      isLevy: false,
      allowAnonymous: true,
      isActive: true,
    };

    this.campaigns.set(c1.id, c1);
    this.campaigns.set(c2.id, c2);

    // Seed outstanding dues for demo member
    const due1: OutstandingDue = {
      id: 'due_01',
      userId: 'usr_member_01',
      title: '2026 Annual Union Levy & Heritage Preservation Fund',
      amount: 25000,
      currency: 'NGN',
      dueDate: '2026-11-15',
      category: 'Annual Union Levy',
      isPaid: false,
    };

    const due2: OutstandingDue = {
      id: 'due_02',
      userId: 'usr_member_01',
      title: 'Quarter Security & Sanitation Assessment',
      amount: 10000,
      currency: 'NGN',
      dueDate: '2026-12-01',
      category: 'Quarter Dues',
      isPaid: false,
    };

    this.outstandingDues.set(due1.id, due1);
    this.outstandingDues.set(due2.id, due2);

    // Seed confirmed payment and receipt
    const p1: PaymentRecord = {
      id: 'pay_seed_01',
      userId: 'usr_member_01',
      userName: 'Oluwaseun Adebayo',
      userEmail: 'member@ileife.ng',
      campaignId: 'cmp_02',
      type: 'CAMPAIGN_DONATION',
      title: 'Diaspora Health Centre & Borehole Project',
      amount: 250,
      currency: 'USD',
      provider: 'paystack',
      transactionRef: 'PAYSTACK_TX_SEED_01',
      status: 'CONFIRMED',
      isAnonymous: false,
      receipt: {
        receiptNumber: 'RCT-2026-SEED01',
        paymentId: 'pay_seed_01',
        userName: 'Oluwaseun Adebayo',
        userEmail: 'member@ileife.ng',
        title: 'Diaspora Health Centre & Borehole Project',
        amount: 250,
        currency: 'USD',
        provider: 'paystack',
        transactionRef: 'PAYSTACK_TX_SEED_01',
        issuedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      },
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    };

    this.payments.set(p1.id, p1);
  }
}

const globalForMembers = globalThis as unknown as { memberService?: MemberService };
export const memberService = globalForMembers.memberService ?? new MemberService();
if (process.env.NODE_ENV !== 'production') {
  globalForMembers.memberService = memberService;
}
