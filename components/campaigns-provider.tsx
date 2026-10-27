'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  campaigns as initialCampaigns,
  sampleUserPayments as initialUserPayments,
  sampleUnpaidLevies as initialUnpaidLevies,
  Campaign,
  UserPayment,
  UnpaidLevy,
} from '@/lib/data';

const STORAGE_KEY = 'ikorodu_campaigns_store_v1';

type AddCampaignParams = {
  titleEn: string;
  titleYo: string;
  descEn: string;
  descYo: string;
  targetAmount: number;
  currency: 'NGN' | 'USD' | 'GBP' | 'EUR';
  deadline: string;
  category: 'annual_dues' | 'infrastructure' | 'education' | 'health' | 'culture';
  createdBy?: string;
  status?: 'draft' | 'active';
};

type RecordPaymentParams = {
  payerName: string;
  payerEmail: string;
  amount: number;
  currency: string;
  campaignTitle: string;
  campaignId?: string;
  method: 'PAYSTACK' | 'FLUTTERWAVE' | 'BANK_TRANSFER' | 'CASH';
  status: 'SUCCESSFUL' | 'PENDING' | 'FAILED';
  isAnonymous?: boolean;
  recordedBy?: string;
  recordedByEmail?: string;
  proofRef?: string;
  failureReason?: string;
};

type CampaignsContextType = {
  campaigns: Campaign[];
  userPayments: UserPayment[];
  unpaidLevies: UnpaidLevy[];
  activeCampaigns: Campaign[];
  draftCampaigns: Campaign[];
  pendingOfflinePayments: UserPayment[];
  addCampaign: (params: AddCampaignParams) => Campaign;
  publishCampaign: (campaignId: string) => void;
  closeCampaign: (campaignId: string) => void;
  recordPayment: (params: RecordPaymentParams) => UserPayment;
  approveOfflinePayment: (paymentId: string, officerName: string, officerEmail?: string) => { success: boolean; message: string };
  rejectOfflinePayment: (paymentId: string, officerName: string, reason?: string) => void;
  payLevy: (levyId: string, paymentMethod: 'PAYSTACK' | 'FLUTTERWAVE') => void;
};

const CampaignsContext = createContext<CampaignsContextType | undefined>(undefined);

export function CampaignsProvider({ children }: { children: React.ReactNode }) {
  const [campaignsList, setCampaignsList] = useState<Campaign[]>(initialCampaigns);
  const [paymentsList, setPaymentsList] = useState<UserPayment[]>(initialUserPayments);
  const [leviesList, setLeviesList] = useState<UnpaidLevy[]>(initialUnpaidLevies);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from LocalStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.campaignsList) setCampaignsList(parsed.campaignsList);
        if (parsed.paymentsList) setPaymentsList(parsed.paymentsList);
        if (parsed.leviesList) setLeviesList(parsed.leviesList);
      }
    } catch (e) {
      console.error('Failed to parse campaigns state from storage:', e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save to LocalStorage
  const saveState = useCallback(
    (newCampaigns: Campaign[], newPayments: UserPayment[], newLevies: UnpaidLevy[]) => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            campaignsList: newCampaigns,
            paymentsList: newPayments,
            leviesList: newLevies,
          })
        );
      } catch (e) {
        console.error('Failed to save campaigns state to storage:', e);
      }
    },
    []
  );

  // Derived filters
  const activeCampaigns = useMemo(
    () => campaignsList.filter((c) => c.status === 'active'),
    [campaignsList]
  );

  const draftCampaigns = useMemo(
    () => campaignsList.filter((c) => c.status === 'draft'),
    [campaignsList]
  );

  const pendingOfflinePayments = useMemo(
    () => paymentsList.filter((p) => p.status === 'PENDING'),
    [paymentsList]
  );

  // US-15: Create campaign in Draft state
  const addCampaign = useCallback(
    (params: AddCampaignParams) => {
      const newCampaign: Campaign = {
        id: `cmp-${Date.now()}`,
        title: {
          en: params.titleEn,
          yo: params.titleYo || params.titleEn,
        },
        description: {
          en: params.descEn,
          yo: params.descYo || params.descEn,
        },
        targetAmount: Number(params.targetAmount),
        raisedAmount: 0,
        currency: params.currency,
        deadline: params.deadline,
        category: params.category,
        status: params.status || 'draft',
        donorsCount: 0,
        createdBy: params.createdBy || 'Union Officer',
      };

      const updated = [newCampaign, ...campaignsList];
      setCampaignsList(updated);
      saveState(updated, paymentsList, leviesList);
      return newCampaign;
    },
    [campaignsList, paymentsList, leviesList, saveState]
  );

  // US-15: Publish campaign
  const publishCampaign = useCallback(
    (campaignId: string) => {
      const updated = campaignsList.map((c) =>
        c.id === campaignId ? { ...c, status: 'active' as const } : c
      );
      setCampaignsList(updated);
      saveState(updated, paymentsList, leviesList);
    },
    [campaignsList, paymentsList, leviesList, saveState]
  );

  // US-15: Close campaign
  const closeCampaign = useCallback(
    (campaignId: string) => {
      const updated = campaignsList.map((c) =>
        c.id === campaignId ? { ...c, status: 'closed' as const } : c
      );
      setCampaignsList(updated);
      saveState(updated, paymentsList, leviesList);
    },
    [campaignsList, paymentsList, leviesList, saveState]
  );

  // Record payment (Online or Offline pending)
  const recordPayment = useCallback(
    (params: RecordPaymentParams) => {
      const receiptRef = `RCP-2026-${Math.floor(10000 + Math.random() * 90000)}`;
      const newPay: UserPayment = {
        id: `pay-${Date.now()}`,
        payerName: params.isAnonymous ? 'Anonymous Donor' : params.payerName,
        payerEmail: params.payerEmail,
        amount: Number(params.amount),
        currency: params.currency,
        campaignTitle: params.campaignTitle,
        campaignId: params.campaignId,
        date: new Date().toISOString().split('T')[0],
        status: params.status,
        method: params.method,
        receiptRef,
        isAnonymous: params.isAnonymous,
        recordedBy: params.recordedBy,
        recordedByEmail: params.recordedByEmail,
        proofRef: params.proofRef,
        failureReason: params.failureReason,
      };

      let updatedCampaigns = campaignsList;
      // If payment is SUCCESSFUL immediately, update campaign raised amount & donor count
      if (params.status === 'SUCCESSFUL' && params.campaignId) {
        updatedCampaigns = campaignsList.map((c) =>
          c.id === params.campaignId
            ? {
                ...c,
                raisedAmount: c.raisedAmount + Number(params.amount),
                donorsCount: c.donorsCount + 1,
              }
            : c
        );
        setCampaignsList(updatedCampaigns);
      }

      const updatedPayments = [newPay, ...paymentsList];
      setPaymentsList(updatedPayments);
      saveState(updatedCampaigns, updatedPayments, leviesList);
      return newPay;
    },
    [campaignsList, paymentsList, leviesList, saveState]
  );

  // US-16: Dual-Officer approval for offline payment
  const approveOfflinePayment = useCallback(
    (paymentId: string, officerName: string, officerEmail?: string) => {
      const targetPayment = paymentsList.find((p) => p.id === paymentId);
      if (!targetPayment) {
        return { success: false, message: 'Payment record not found.' };
      }

      // Check self-approval constraint: recordedBy cannot equal approving officer
      if (
        (targetPayment.recordedBy && targetPayment.recordedBy.toLowerCase() === officerName.toLowerCase()) ||
        (targetPayment.recordedByEmail && officerEmail && targetPayment.recordedByEmail.toLowerCase() === officerEmail.toLowerCase())
      ) {
        return {
          success: false,
          message: 'Conflict of Interest: The officer who recorded an offline payment cannot approve it. A second officer must verify and approve.',
        };
      }

      // Approve payment
      let updatedCampaigns = campaignsList;
      if (targetPayment.campaignId) {
        updatedCampaigns = campaignsList.map((c) =>
          c.id === targetPayment.campaignId
            ? {
                ...c,
                raisedAmount: c.raisedAmount + targetPayment.amount,
                donorsCount: c.donorsCount + 1,
              }
            : c
        );
      } else if (targetPayment.campaignTitle) {
        updatedCampaigns = campaignsList.map((c) =>
          c.title.en === targetPayment.campaignTitle || c.title.yo === targetPayment.campaignTitle
            ? {
                ...c,
                raisedAmount: c.raisedAmount + targetPayment.amount,
                donorsCount: c.donorsCount + 1,
              }
            : c
        );
      }

      const updatedPayments = paymentsList.map((p) =>
        p.id === paymentId
          ? {
              ...p,
              status: 'SUCCESSFUL' as const,
              approvedBy: officerName,
            }
          : p
      );

      setCampaignsList(updatedCampaigns);
      setPaymentsList(updatedPayments);
      saveState(updatedCampaigns, updatedPayments, leviesList);

      return {
        success: true,
        message: `Offline payment of ${targetPayment.currency} ${targetPayment.amount.toLocaleString()} for ${targetPayment.payerName} approved successfully by ${officerName}.`,
      };
    },
    [campaignsList, paymentsList, leviesList, saveState]
  );

  // US-16: Reject offline payment
  const rejectOfflinePayment = useCallback(
    (paymentId: string, officerName: string, reason?: string) => {
      const updatedPayments = paymentsList.map((p) =>
        p.id === paymentId
          ? {
              ...p,
              status: 'FAILED' as const,
              approvedBy: officerName,
              failureReason: reason || 'Rejected by reviewing officer.',
            }
          : p
      );
      setPaymentsList(updatedPayments);
      saveState(campaignsList, updatedPayments, leviesList);
    },
    [campaignsList, paymentsList, leviesList, saveState]
  );

  // US-14: Pay unpaid levy
  const payLevy = useCallback(
    (levyId: string, paymentMethod: 'PAYSTACK' | 'FLUTTERWAVE') => {
      const levy = leviesList.find((l) => l.id === levyId);
      if (!levy) return;

      const receiptRef = `RCP-2026-${Math.floor(10000 + Math.random() * 90000)}`;
      const newPay: UserPayment = {
        id: `pay-${Date.now()}`,
        payerName: 'Oluwaseun Adebayo',
        payerEmail: 'member@ikorodu.ng',
        amount: levy.amount,
        currency: levy.currency,
        campaignTitle: levy.title.en,
        campaignId: levy.campaignId,
        date: new Date().toISOString().split('T')[0],
        status: 'SUCCESSFUL',
        method: paymentMethod,
        receiptRef,
      };

      const updatedLevies = leviesList.filter((l) => l.id !== levyId);
      const updatedPayments = [newPay, ...paymentsList];

      // Update linked campaign if present
      const updatedCampaigns = campaignsList.map((c) =>
        c.id === levy.campaignId
          ? {
              ...c,
              raisedAmount: c.raisedAmount + levy.amount,
              donorsCount: c.donorsCount + 1,
            }
          : c
      );

      setLeviesList(updatedLevies);
      setPaymentsList(updatedPayments);
      setCampaignsList(updatedCampaigns);
      saveState(updatedCampaigns, updatedPayments, updatedLevies);
    },
    [campaignsList, leviesList, paymentsList, saveState]
  );

  const value = useMemo(
    () => ({
      campaigns: campaignsList,
      userPayments: paymentsList,
      unpaidLevies: leviesList,
      activeCampaigns,
      draftCampaigns,
      pendingOfflinePayments,
      addCampaign,
      publishCampaign,
      closeCampaign,
      recordPayment,
      approveOfflinePayment,
      rejectOfflinePayment,
      payLevy,
    }),
    [
      campaignsList,
      paymentsList,
      leviesList,
      activeCampaigns,
      draftCampaigns,
      pendingOfflinePayments,
      addCampaign,
      publishCampaign,
      closeCampaign,
      recordPayment,
      approveOfflinePayment,
      rejectOfflinePayment,
      payLevy,
    ]
  );

  return <CampaignsContext.Provider value={value}>{children}</CampaignsContext.Provider>;
}

export function useCampaigns() {
  const context = useContext(CampaignsContext);
  if (!context) {
    throw new Error('useCampaigns must be used within a CampaignsProvider');
  }
  return context;
}
