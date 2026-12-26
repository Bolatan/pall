'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
import { useCommunity } from '@/components/community-provider';
import { useMarketplace } from '@/components/marketplace-provider';
import { UserPublic, AuditLog, UserRole } from '@/lib/auth/types';
import { campaigns, sampleUserPayments, developmentProjects, scholarshipRecords } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  FileText,
  RefreshCw,
  Lock,
  UserCheck,
  Users,
  DollarSign,
  TrendingUp,
  ShoppingBag,
  Activity,
  Download,
  Filter,
  Trash2,
  Edit,
  Eye,
  Building2,
  Globe,
  Layers,
  Sparkles,
  Search,
  Check,
  X,
  FileSpreadsheet,
  Printer,
} from 'lucide-react';

const AVAILABLE_ROLES: { id: UserRole; label: string }[] = [
  { id: 'USER', label: 'User / Visitor' },
  { id: 'MEMBER', label: 'Verified Member' },
  { id: 'CHIEF', label: 'Quarter Chief' },
  { id: 'CONTENT_EDITOR', label: 'Content Editor' },
  { id: 'UNION_OFFICER', label: 'Union Officer' },
  { id: 'PALACE_ADMIN', label: 'Palace Admin' },
  { id: 'VENDOR', label: 'Marketplace Vendor' },
  { id: 'SUPER_ADMIN', label: 'Super Admin' },
];

export default function SingleAdminPanelPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') || 'overview';

  const { user, getAuthHeader, isLoading } = useAuth();
  const community = useCommunity();
  const marketplace = useMarketplace();

  // Local state for backend API integration
  const [pendingApps, setPendingApps] = useState<UserPublic[]>([]);
  const [allUsers, setAllUsers] = useState<UserPublic[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);

  // Search & Filters state
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [auditUserFilter, setAuditUserFilter] = useState('');
  const [auditActionFilter, setAuditActionFilter] = useState('');
  const [auditCategoryFilter, setAuditCategoryFilter] = useState('ALL');
  const [auditStartDate, setAuditStartDate] = useState('');
  const [auditEndDate, setAuditEndDate] = useState('');

  // Financial Report Filters state (US-23)
  const [financialStartDate, setFinancialStartDate] = useState('');
  const [financialEndDate, setFinancialEndDate] = useState('');
  const [financialCampaignFilter, setFinancialCampaignFilter] = useState('ALL');
  const [financialStatusFilter, setFinancialStatusFilter] = useState('ALL');

  // Fetch data from backend API
  const fetchAdminData = useCallback(async () => {
    setLoadingData(true);
    setError(null);
    try {
      // Memberships
      const memRes = await fetch('/api/admin/memberships', { headers: getAuthHeader() });
      const memData = await memRes.json();
      if (memRes.ok) {
        setPendingApps(memData.pending || []);
        setAllUsers(memData.allUsers || []);
      }

      // Audit Logs
      const auditRes = await fetch('/api/admin/audit-logs', { headers: getAuthHeader() });
      const auditData = await auditRes.json();
      if (auditRes.ok) {
        setAuditLogs(auditData.auditLogs || []);
      }
    } catch (err: any) {
      setError(err.message || 'Error loading admin datasets');
    } finally {
      setLoadingData(false);
    }
  }, [getAuthHeader]);

  useEffect(() => {
    if (!isLoading && user) {
      const isAllowedRole =
        user.role === 'PALACE_ADMIN' ||
        user.role === 'UNION_OFFICER' ||
        user.role === 'SUPER_ADMIN' ||
        user.role === 'CONTENT_EDITOR';

      if (isAllowedRole) {
        fetchAdminData();
      }
    }
  }, [user, isLoading, fetchAdminData]);

  // Derived Financial Calculations (FR-ADM-03)
  const totalCampaignFunds = campaigns.reduce((acc, c) => acc + c.raisedAmount, 0);
  const totalMarketplaceRevenue = marketplace.orders.reduce((acc, o) => acc + o.totalAmount, 0);
  const totalLevyCollected = marketplace.orders.reduce((acc, o) => acc + o.communityLevyAmount, 0);
  const grandTotalFundsRaised = totalCampaignFunds + totalMarketplaceRevenue;

  // Filtered Users List
  const filteredUsers = useMemo(() => {
    return allUsers.filter((u) => {
      const q = userSearchQuery.toLowerCase().trim();
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        (u.email && u.email.toLowerCase().includes(q)) ||
        (u.phone && u.phone.toLowerCase().includes(q)) ||
        (u.quarter && u.quarter.toLowerCase().includes(q)) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [allUsers, userSearchQuery]);

  // Filtered Payments Ledger (US-23)
  const filteredPayments = useMemo(() => {
    return sampleUserPayments.filter((p) => {
      // Campaign filter
      if (financialCampaignFilter !== 'ALL' && financialCampaignFilter !== 'MARKETPLACE') {
        if (p.campaignTitle !== financialCampaignFilter) return false;
      }
      if (financialCampaignFilter === 'MARKETPLACE') {
        return false;
      }

      // Status filter
      if (financialStatusFilter !== 'ALL') {
        if (p.status !== financialStatusFilter) return false;
      }

      // Date range filter
      if (financialStartDate) {
        if (new Date(p.date).getTime() < new Date(financialStartDate).getTime()) return false;
      }
      if (financialEndDate) {
        const endTs = new Date(financialEndDate).getTime() + 86400000;
        if (new Date(p.date).getTime() > endTs) return false;
      }

      return true;
    });
  }, [financialCampaignFilter, financialStatusFilter, financialStartDate, financialEndDate]);

  // Filtered Marketplace Orders (US-23)
  const filteredOrders = useMemo(() => {
    if (financialCampaignFilter !== 'ALL' && financialCampaignFilter !== 'MARKETPLACE') {
      return [];
    }

    return marketplace.orders.filter((o) => {
      // Status filter
      if (financialStatusFilter !== 'ALL') {
        if (o.status.toUpperCase() !== financialStatusFilter) return false;
      }

      // Date range filter
      const orderDateStr = new Date(o.createdAt).toISOString().split('T')[0];
      if (financialStartDate) {
        if (new Date(orderDateStr).getTime() < new Date(financialStartDate).getTime()) return false;
      }
      if (financialEndDate) {
        const endTs = new Date(financialEndDate).getTime() + 86400000;
        if (new Date(orderDateStr).getTime() > endTs) return false;
      }

      return true;
    });
  }, [marketplace.orders, financialCampaignFilter, financialStatusFilter, financialStartDate, financialEndDate]);

  // Totals grouped by campaign, currency and status (US-23)
  const financialTotalsSummary = useMemo(() => {
    const summaryMap: Record<
      string,
      { campaign: string; currency: string; status: string; totalAmount: number; count: number }
    > = {};

    filteredPayments.forEach((p) => {
      const key = `${p.campaignTitle}|${p.currency}|${p.status}`;
      if (!summaryMap[key]) {
        summaryMap[key] = {
          campaign: p.campaignTitle,
          currency: p.currency,
          status: p.status,
          totalAmount: 0,
          count: 0,
        };
      }
      summaryMap[key].totalAmount += p.amount;
      summaryMap[key].count += 1;
    });

    filteredOrders.forEach((o) => {
      const key = `Marketplace Levies|NGN|${o.status.toUpperCase()}`;
      if (!summaryMap[key]) {
        summaryMap[key] = {
          campaign: 'Marketplace Levies',
          currency: 'NGN',
          status: o.status.toUpperCase(),
          totalAmount: 0,
          count: 0,
        };
      }
      summaryMap[key].totalAmount += o.totalAmount;
      summaryMap[key].count += 1;
    });

    return Object.values(summaryMap);
  }, [filteredPayments, filteredOrders]);

  // Filtered Audit Logs (FR-ADM-05, US-24)
  const filteredAuditLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      // User / Actor / Target filter
      if (auditUserFilter.trim()) {
        const uq = auditUserFilter.toLowerCase().trim();
        const matchesActor =
          log.actorName.toLowerCase().includes(uq) ||
          log.actorId.toLowerCase().includes(uq) ||
          (log.targetId && log.targetId.toLowerCase().includes(uq));
        if (!matchesActor) return false;
      }

      // Action filter
      if (auditActionFilter.trim()) {
        const aq = auditActionFilter.toLowerCase().trim();
        if (!log.action.toLowerCase().includes(aq)) return false;
      }

      // Category filter
      if (auditCategoryFilter !== 'ALL') {
        if (log.category !== auditCategoryFilter) {
          return false;
        }
      }

      // Date range filter
      if (auditStartDate) {
        const startTs = new Date(auditStartDate).getTime();
        const logTs = new Date(log.timestamp).getTime();
        if (logTs < startTs) return false;
      }
      if (auditEndDate) {
        const endTs = new Date(auditEndDate).getTime() + 86400000; // include full end day
        const logTs = new Date(log.timestamp).getTime();
        if (logTs > endTs) return false;
      }

      return true;
    });
  }, [auditLogs, auditUserFilter, auditActionFilter, auditCategoryFilter, auditStartDate, auditEndDate]);

  // Early returns AFTER all hooks have been declared
  if (isLoading) {
    return (
      <div className="container mx-auto flex min-h-[50vh] items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm font-medium text-muted-foreground">Authenticating admin credentials...</p>
        </div>
      </div>
    );
  }

  // Role-Based Access Control Guard (FR-ADM-01)
  const isAllowedAdmin =
    user &&
    (user.role === 'PALACE_ADMIN' ||
      user.role === 'UNION_OFFICER' ||
      user.role === 'SUPER_ADMIN' ||
      user.role === 'CONTENT_EDITOR');

  if (!user || !isAllowedAdmin) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-16">
        <Card className="border-destructive/40 shadow-xl">
          <CardHeader className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <Lock className="h-6 w-6" />
            </div>
            <CardTitle className="font-display text-2xl font-bold text-destructive">
              Access Denied (Admin Panel Restricted)
            </CardTitle>
            <CardDescription className="text-sm">
              Role-Based Access Control restricts this single admin panel to Palace Admins, Union Officers, Content Editors, and Super Admins.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-xs text-muted-foreground">
              Your account (<strong>{user?.name || 'Guest'}</strong>) holds role:{' '}
              <Badge variant="outline">{user?.role || 'UNAUTHENTICATED'}</Badge>.
            </p>
            <div className="flex justify-center gap-3">
              <Button variant="outline" onClick={() => router.push('/login')}>
                Switch Account
              </Button>
              <Button onClick={() => router.push('/dashboard')}>Return to Dashboard</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Handlers for Membership & Role Management
  const handleUpdateMembershipStatus = async (targetUserId: string, action: 'APPROVED' | 'REJECTED') => {
    setActionInProgress(targetUserId);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/admin/memberships', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({ targetUserId, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update membership status');

      setSuccessMsg(`Membership application for ${data.user.name} was ${action.toLowerCase()}.`);
      fetchAdminData();
    } catch (err: any) {
      setError(err.message || 'Action failed');
    } finally {
      setActionInProgress(null);
    }
  };

  const handleUpdateUserRole = async (targetUserId: string, newRole: UserRole) => {
    setActionInProgress(targetUserId);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/admin/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({ targetUserId, role: newRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update role');

      setSuccessMsg(`Role for ${data.user.name} successfully updated to ${newRole}.`);
      fetchAdminData();
    } catch (err: any) {
      setError(err.message || 'Role assignment failed');
    } finally {
      setActionInProgress(null);
    }
  };

  // Export Reports Functions (FR-ADM-04)
  const exportMembershipCsv = () => {
    const headers = ['User ID', 'Name', 'Email', 'Phone', 'Quarter', 'Role', 'Status', 'Joined Date'];
    const rows = allUsers.map((u) => [
      u.id,
      `"${u.name.replace(/"/g, '""')}"`,
      u.email || '',
      u.phone || '',
      `"${u.quarter || ''}"`,
      u.role,
      u.membershipStatus,
      new Date(u.createdAt).toISOString().split('T')[0],
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ile_ife_membership_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportFinancialsCsv = () => {
    const reportDate = new Date().toISOString().split('T')[0];
    const campaignFilterText = financialCampaignFilter === 'ALL' ? 'All Campaigns & Marketplace' : financialCampaignFilter;
    const dateRangeText = financialStartDate || financialEndDate ? `${financialStartDate || 'Start'} to ${financialEndDate || 'Today'}` : 'All Time';

    let csvContent = `Ile-Ife Community - Financial Treasury & Campaign Report\n`;
    csvContent += `Generated Date,${reportDate}\n`;
    csvContent += `Authorized Officer,${user.name} (${user.role})\n`;
    csvContent += `Selected Campaign,${campaignFilterText}\n`;
    csvContent += `Date Range,${dateRangeText}\n\n`;

    // Section 1: Summary Totals by Campaign, Currency, and Status (US-23)
    csvContent += `SUMMARY TOTALS BY CAMPAIGN CURRENCY AND STATUS\n`;
    csvContent += `Campaign / Purpose,Currency,Status,Transaction Count,Total Amount\n`;
    if (financialTotalsSummary.length === 0) {
      csvContent += `No transactions found for selected filters,,,,,0\n`;
    } else {
      financialTotalsSummary.forEach((s) => {
        csvContent += `"${s.campaign.replace(/"/g, '""')}",${s.currency},${s.status},${s.count},${s.totalAmount}\n`;
      });
    }

    // Section 2: Detailed Transaction Ledger
    csvContent += `\nCONFIRMED TRANSACTION LEDGER DETAILS\n`;
    csvContent += `Transaction ID,Payer/Buyer,Campaign / Purpose,Currency,Amount,Payment Ref,Date,Status\n`;

    filteredPayments.forEach((p) => {
      csvContent += `${p.id},"${p.payerName.replace(/"/g, '""')}","${p.campaignTitle.replace(/"/g, '""')}",${p.currency},${p.amount},${p.receiptRef},${p.date},${p.status}\n`;
    });

    filteredOrders.forEach((o) => {
      const orderDateStr = new Date(o.createdAt).toISOString().split('T')[0];
      csvContent += `${o.id},"${o.buyerName.replace(/"/g, '""')}","Marketplace Purchase & Levy",NGN,${o.totalAmount},${o.paymentRef},${orderDateStr},${o.status.toUpperCase()}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ile_ife_financial_report_${reportDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportMembershipPdf = () => {
    const win = window.open('', '_blank');
    if (!win) return;

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Ile-Ife Community - Membership Report</title>
          <style>
            body { font-family: system-ui, sans-serif; padding: 24px; color: #1e293b; }
            h1 { color: #9a3412; font-size: 24px; margin-bottom: 4px; }
            .header { border-bottom: 2px solid #ea580c; padding-bottom: 12px; margin-bottom: 20px; }
            .meta { font-size: 12px; color: #64748b; margin-bottom: 16px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
            th { background-color: #fff7ed; color: #9a3412; font-weight: bold; }
            .badge { padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold; background: #e2e8f0; }
            .summary { margin-bottom: 16px; padding: 12px; background: #f8fafc; border-radius: 6px; font-size: 13px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Ile-Ife Community - Membership Report</h1>
            <p style="margin:0; font-size: 14px; font-weight: bold;">Verified Official Membership Report</p>
          </div>
          <div class="meta">
            Generated on: ${new Date().toLocaleString()} | Requested by: ${user.name} (${user.role})
          </div>
          <div class="summary">
            <strong>Total Registered Members:</strong> ${allUsers.length} |
            <strong>Approved:</strong> ${allUsers.filter((u) => u.membershipStatus === 'APPROVED').length} |
            <strong>Pending:</strong> ${allUsers.filter((u) => u.membershipStatus === 'PENDING').length}
          </div>
          <table>
            <thead>
              <tr>
                <th>User ID</th>
                <th>Full Name</th>
                <th>Contact</th>
                <th>Quarter</th>
                <th>Role</th>
                <th>Status</th>
                <th>Date Joined</th>
              </tr>
            </thead>
            <tbody>
              ${allUsers
                .map(
                  (u) => `
                <tr>
                  <td>${u.id}</td>
                  <td><strong>${u.name}</strong></td>
                  <td>${u.email || u.phone || '-'}</td>
                  <td>${u.quarter || 'N/A'}</td>
                  <td><span class="badge">${u.role}</span></td>
                  <td>${u.membershipStatus}</td>
                  <td>${new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `;
    win.document.write(html);
    win.document.close();
  };

  const exportFinancialPdf = () => {
    const win = window.open('', '_blank');
    if (!win) return;

    const campaignFilterText = financialCampaignFilter === 'ALL' ? 'All Campaigns & Marketplace' : financialCampaignFilter;
    const dateRangeText = financialStartDate || financialEndDate ? `${financialStartDate || 'Start'} to ${financialEndDate || 'Today'}` : 'All Time';

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Ile-Ife Community - Financial & Campaign Report</title>
          <style>
            body { font-family: system-ui, sans-serif; padding: 24px; color: #1e293b; }
            h1 { color: #15803d; font-size: 24px; margin-bottom: 4px; }
            .header { border-bottom: 2px solid #16a34a; padding-bottom: 12px; margin-bottom: 20px; }
            .meta { font-size: 12px; color: #64748b; margin-bottom: 16px; line-height: 1.6; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 24px; }
            th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
            th { background-color: #f0fdf4; color: #166534; font-weight: bold; }
            .summary { margin-bottom: 16px; padding: 12px; background: #f8fafc; border-radius: 6px; font-size: 13px; }
            .badge { padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold; background: #e2e8f0; }
            .badge-success { background: #dcfce7; color: #15803d; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Ile-Ife Development Union & Treasury</h1>
            <p style="margin:0; font-size: 14px; font-weight: bold;">Official Financial & Campaign Accounts Report (US-23)</p>
          </div>
          <div class="meta">
            <strong>Generated on:</strong> ${new Date().toLocaleString()}<br/>
            <strong>Authorized Officer:</strong> ${user.name} (${user.role})<br/>
            <strong>Selected Campaign:</strong> ${campaignFilterText}<br/>
            <strong>Date Range:</strong> ${dateRangeText}
          </div>

          <h3>Summary Totals by Campaign, Currency & Status (US-23)</h3>
          <table>
            <thead>
              <tr>
                <th>Campaign / Purpose</th>
                <th>Currency</th>
                <th>Status</th>
                <th>Confirmed Count</th>
                <th>Total Amount</th>
              </tr>
            </thead>
            <tbody>
              ${
                financialTotalsSummary.length === 0
                  ? `<tr><td colspan="5" style="text-align:center; color:#64748b;">No transactions match the selected filters.</td></tr>`
                  : financialTotalsSummary
                      .map(
                        (s) => `
                <tr>
                  <td><strong>${s.campaign}</strong></td>
                  <td>${s.currency}</td>
                  <td><span class="badge badge-success">${s.status}</span></td>
                  <td>${s.count}</td>
                  <td><strong>${s.currency === 'NGN' ? '₦' : s.currency + ' '}${s.totalAmount.toLocaleString()}</strong></td>
                </tr>
              `
                      )
                      .join('')
              }
            </tbody>
          </table>

          <h3>Confirmed Dues & Campaign Payments Ledger</h3>
          <table>
            <thead>
              <tr>
                <th>Receipt Ref</th>
                <th>Payer Name</th>
                <th>Campaign</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${
                filteredPayments.length === 0
                  ? `<tr><td colspan="7" style="text-align:center; color:#64748b;">No campaign dues match selected filter.</td></tr>`
                  : filteredPayments
                      .map(
                        (p) => `
                <tr>
                  <td>${p.receiptRef}</td>
                  <td>${p.payerName}</td>
                  <td>${p.campaignTitle}</td>
                  <td>₦${p.amount.toLocaleString()}</td>
                  <td>${p.method}</td>
                  <td>${p.date}</td>
                  <td>${p.status}</td>
                </tr>
              `
                      )
                      .join('')
              }
            </tbody>
          </table>

          ${
            financialCampaignFilter === 'ALL' || financialCampaignFilter === 'MARKETPLACE'
              ? `
            <h3>Marketplace Orders & Civic Levies Ledger</h3>
            <table>
              <thead>
                <tr>
                  <th>Order Ref</th>
                  <th>Buyer Name</th>
                  <th>Subtotal</th>
                  <th>5% Levy</th>
                  <th>Total Paid</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${
                  filteredOrders.length === 0
                    ? `<tr><td colspan="7" style="text-align:center; color:#64748b;">No marketplace orders match selected filter.</td></tr>`
                    : filteredOrders
                        .map(
                          (o) => `
                  <tr>
                    <td>${o.paymentRef}</td>
                    <td>${o.buyerName}</td>
                    <td>₦${o.subtotal.toLocaleString()}</td>
                    <td>₦${o.communityLevyAmount.toLocaleString()}</td>
                    <td>₦${o.totalAmount.toLocaleString()}</td>
                    <td>${new Date(o.createdAt).toLocaleDateString()}</td>
                    <td>${o.status.toUpperCase()}</td>
                  </tr>
                `
                        )
                        .join('')
                }
              </tbody>
            </table>
          `
              : ''
          }
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `;
    win.document.write(html);
    win.document.close();
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8 space-y-8">
      <div className="rounded-lg border bg-muted/40 p-4 text-sm"><a href="/hub/review" className="font-bold text-primary underline">Open persistent moderation workspace</a> · Membership and account roles use the server. Legacy sample content and financial previews below are not live records. <a className="text-primary underline" href="/hub/payments">Verified payments</a> · <a className="text-primary underline" href="/hub/summary">Financial reporting</a></div>
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/95 via-primary to-gold/90 p-8 text-primary-foreground shadow-2xl">
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Badge className="bg-gold text-gold-foreground font-bold shadow-sm">{user.role}</Badge>
              <span className="text-xs font-semibold uppercase tracking-wider text-gold-200">
                Single Unified Administration Console (FR-ADM-01)
              </span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Platform Administration & Executive Control
            </h1>
            <p className="text-sm opacity-90 max-w-2xl">
              Centralized management for members, roles, content, financials, development projects, marketplace, and immutable audit compliance according to role.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchAdminData}
              className="bg-white/10 text-white hover:bg-white/20 border-white/30"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh All Data
            </Button>
          </div>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>Admin Notice</AlertTitle>
          <AlertDescription className="text-sm">{error}</AlertDescription>
        </Alert>
      )}

      {successMsg && (
        <Alert className="border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <AlertTitle>Operation Completed</AlertTitle>
          <AlertDescription className="text-sm">{successMsg}</AlertDescription>
        </Alert>
      )}

      {/* Main Tabs */}
      <Tabs defaultValue={initialTab} className="space-y-6">
        <div className="overflow-x-auto pb-2">
          <TabsList className="grid w-full grid-cols-7 min-w-[960px] bg-muted h-auto p-1">
            <TabsTrigger value="overview" className="flex items-center justify-center gap-1 text-xs font-semibold py-2 px-1">
              <Activity className="h-3.5 w-3.5 shrink-0" />
              <span>Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="members" className="flex items-center justify-center gap-1 text-xs font-semibold py-2 px-1">
              <Users className="h-3.5 w-3.5 shrink-0" />
              <span>Members & Roles</span>
            </TabsTrigger>
            <TabsTrigger value="financials" className="flex items-center justify-center gap-1 text-xs font-semibold py-2 px-1">
              <DollarSign className="h-3.5 w-3.5 shrink-0" />
              <span>Financials & Reports</span>
            </TabsTrigger>
            <TabsTrigger value="projects" className="flex items-center justify-center gap-1 text-xs font-semibold py-2 px-1">
              <TrendingUp className="h-3.5 w-3.5 shrink-0" />
              <span>Projects</span>
            </TabsTrigger>
            <TabsTrigger value="marketplace" className="flex items-center justify-center gap-1 text-xs font-semibold py-2 px-1">
              <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
              <span>Marketplace</span>
            </TabsTrigger>
            <TabsTrigger value="content" className="flex items-center justify-center gap-1 text-xs font-semibold py-2 px-1">
              <Layers className="h-3.5 w-3.5 shrink-0" />
              <span>Moderation</span>
            </TabsTrigger>
            <TabsTrigger value="audit" className="flex items-center justify-center gap-1 text-xs font-semibold py-2 px-1">
              <FileText className="h-3.5 w-3.5 shrink-0" />
              <span>Audit Log</span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* 1. DASHBOARD OVERVIEW TAB (FR-ADM-03) */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {/* Stat 1: Total Members */}
            <Card className="border-gold/20 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-xs font-bold uppercase text-muted-foreground">Total Members</CardTitle>
                <Users className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{allUsers.length}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  <span className="text-emerald-600 font-semibold">{allUsers.filter((u) => u.membershipStatus === 'APPROVED').length} approved</span> •{' '}
                  <span className="text-amber-600 font-semibold">{pendingApps.length} pending</span>
                </p>
              </CardContent>
            </Card>

            {/* Stat 2: Total Funds Raised */}
            <Card className="border-gold/20 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-xs font-bold uppercase text-muted-foreground">Funds Raised</CardTitle>
                <DollarSign className="h-4 w-4 text-emerald-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                  ₦{grandTotalFundsRaised.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground mt-1">Campaigns + Marketplace Orders</p>
              </CardContent>
            </Card>

            {/* Stat 3: Active Campaigns */}
            <Card className="border-gold/20 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-xs font-bold uppercase text-muted-foreground">Active Campaigns</CardTitle>
                <TrendingUp className="h-4 w-4 text-amber-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{campaigns.filter((c) => c.status === 'active').length}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Target: ₦{campaigns.reduce((acc, c) => acc + c.targetAmount, 0).toLocaleString()}
                </p>
              </CardContent>
            </Card>

            {/* Stat 4: Marketplace Orders */}
            <Card className="border-gold/20 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-xs font-bold uppercase text-muted-foreground">Orders & Levies</CardTitle>
                <ShoppingBag className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{marketplace.orders.length}</div>
                <p className="text-xs text-emerald-600 font-semibold mt-1">
                  +₦{totalLevyCollected.toLocaleString()} civic levy
                </p>
              </CardContent>
            </Card>

            {/* Stat 5: Traffic & Active Sessions */}
            <Card className="border-gold/20 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-xs font-bold uppercase text-muted-foreground">Platform Traffic</CardTitle>
                <Globe className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">14,280</div>
                <p className="text-xs text-muted-foreground mt-1">
                  <span className="text-emerald-600 font-semibold">1,840 daily active</span> • 99.9% uptime
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Progress & Campaign Cards */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-gold/20 shadow-md">
              <CardHeader>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Active Fundraising Campaigns Overview
                </CardTitle>
                <CardDescription>Track real-time contributions against targets.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {campaigns.map((c) => {
                  const pct = Math.min(100, Math.round((c.raisedAmount / c.targetAmount) * 100));
                  return (
                    <div key={c.id} className="space-y-1.5 border-b pb-3 last:border-0 last:pb-0">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="truncate max-w-[280px]">{c.title.en}</span>
                        <span className="text-primary">{pct}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-primary to-gold" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex justify-between text-[11px] text-muted-foreground">
                        <span>Raised: ₦{c.raisedAmount.toLocaleString()}</span>
                        <span>Target: ₦{c.targetAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <Card className="border-gold/20 shadow-md">
              <CardHeader>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  Recent Governance & System Activity
                </CardTitle>
                <CardDescription>Latest events captured in the audit stream.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {auditLogs.slice(0, 5).map((log) => (
                    <div key={log.id} className="flex items-start gap-3 text-xs border-b pb-2.5 last:border-0">
                      <Badge variant="outline" className="text-[10px] mt-0.5">
                        {log.category}
                      </Badge>
                      <div>
                        <p className="font-semibold text-foreground">
                          {log.action} <span className="font-normal text-muted-foreground">by {log.actorName}</span>
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {new Date(log.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 2. MEMBERS & ROLE MANAGEMENT TAB (FR-ADM-01, FR-ADM-02) */}
        <TabsContent value="members" className="space-y-6">
          {/* Pending Applications Section */}
          <Card className="border-gold/20 shadow-md">
            <CardHeader>
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-amber-600" />
                Pending Membership Applications (FR-AUTH-05)
              </CardTitle>
              <CardDescription>
                Membership applications require officer/admin verification before full platform rights are granted.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pendingApps.length === 0 ? (
                <div className="py-8 text-center border border-dashed rounded-lg">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600 mb-2" />
                  <p className="text-sm font-semibold">No Pending Membership Applications</p>
                  <p className="text-xs text-muted-foreground">All user applications have been processed.</p>
                </div>
              ) : (
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Applicant Name</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Quarter</TableHead>
                        <TableHead>Joined Date</TableHead>
                        <TableHead>OTP Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingApps.map((app) => (
                        <TableRow key={app.id}>
                          <TableCell className="font-semibold">{app.name}</TableCell>
                          <TableCell className="text-xs">{app.email || app.phone}</TableCell>
                          <TableCell>{app.quarter || 'N/A'}</TableCell>
                          <TableCell className="text-xs">{new Date(app.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell>
                            {app.isActive ? (
                              <Badge className="bg-emerald-600 text-[10px]">Verified OTP</Badge>
                            ) : (
                              <Badge variant="outline" className="border-amber-500 text-amber-700 bg-amber-50 text-[10px]">
                                Pending OTP
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right space-x-2">
                            <Button
                              size="sm"
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
                              disabled={actionInProgress === app.id}
                              onClick={() => handleUpdateMembershipStatus(app.id, 'APPROVED')}
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-destructive/50 text-destructive hover:bg-destructive/10 text-xs"
                              disabled={actionInProgress === app.id}
                              onClick={() => handleUpdateMembershipStatus(app.id, 'REJECTED')}
                            >
                              Reject
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* User Directory & Role Assignment (FR-ADM-02) */}
          <Card className="border-gold/20 shadow-md">
            <CardHeader>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="text-xl font-bold flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    User Directory & Role Assignment (FR-ADM-02)
                  </CardTitle>
                  <CardDescription>
                    Assign or revoke platform roles (`USER`, `MEMBER`, `CHIEF`, `CONTENT_EDITOR`, `UNION_OFFICER`, `PALACE_ADMIN`, `VENDOR`, `SUPER_ADMIN`).
                  </CardDescription>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search members or roles..."
                    value={userSearchQuery}
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                    className="pl-9 text-xs"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User Name</TableHead>
                      <TableHead>Contact Info</TableHead>
                      <TableHead>Quarter</TableHead>
                      <TableHead>Current Role</TableHead>
                      <TableHead>Membership Status</TableHead>
                      <TableHead className="text-right">Assign Role (FR-ADM-02)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-semibold">
                          {u.name}
                          {u.id === user.id && (
                            <span className="ml-1.5 text-[10px] text-primary font-bold">(You)</span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs">{u.email || u.phone}</TableCell>
                        <TableCell className="text-xs">{u.quarter || 'N/A'}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono text-[10px]">
                            {u.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              u.membershipStatus === 'APPROVED'
                                ? 'bg-emerald-600'
                                : u.membershipStatus === 'PENDING'
                                ? 'bg-amber-600'
                                : 'bg-red-600'
                            }
                          >
                            {u.membershipStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Select
                            value={u.role}
                            onValueChange={(val: UserRole) => handleUpdateUserRole(u.id, val)}
                            disabled={actionInProgress === u.id}
                          >
                            <SelectTrigger className="w-40 text-xs h-8 ml-auto border-gold/30">
                              <SelectValue placeholder="Change role" />
                            </SelectTrigger>
                            <SelectContent>
                              {AVAILABLE_ROLES.map((r) => (
                                <SelectItem key={r.id} value={r.id} className="text-xs">
                                  {r.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 3. FINANCIALS & REPORTS EXPORT TAB (FR-ADM-01, FR-ADM-04, US-23) */}
        <TabsContent value="financials" className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Financial Treasury & Reporting (US-23)</h2>
              <p className="text-sm text-muted-foreground">
                Filter payments by date range and campaign, then export reports as CSV or PDF with totals by campaign, currency, and status.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button onClick={exportMembershipCsv} variant="outline" size="sm" className="border-gold/30 text-xs">
                <FileSpreadsheet className="mr-1.5 h-4 w-4 text-emerald-600" />
                Export Membership (CSV)
              </Button>
              <Button onClick={exportMembershipPdf} variant="outline" size="sm" className="border-gold/30 text-xs">
                <Printer className="mr-1.5 h-4 w-4 text-primary" />
                Export Membership (PDF)
              </Button>
              <Button onClick={exportFinancialsCsv} variant="outline" size="sm" className="border-gold/30 text-xs">
                <FileSpreadsheet className="mr-1.5 h-4 w-4 text-emerald-600" />
                Export Financials (CSV)
              </Button>
              <Button onClick={exportFinancialPdf} variant="outline" size="sm" className="border-gold/30 text-xs">
                <Printer className="mr-1.5 h-4 w-4 text-primary" />
                Export Financials (PDF)
              </Button>
            </div>
          </div>

          {/* Interactive Filter Bar for Financial Reports (US-23) */}
          <div className="rounded-xl border p-4 bg-muted/30 space-y-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-primary" />
              <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                Financial Report Filters (Choose Date Range & Campaign)
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              {/* Filter 1: Campaign Selector */}
              <div>
                <Label className="text-xs font-semibold">Select Campaign</Label>
                <Select value={financialCampaignFilter} onValueChange={setFinancialCampaignFilter}>
                  <SelectTrigger className="text-xs mt-1 bg-background border-gold/30">
                    <SelectValue placeholder="All Campaigns" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL" className="text-xs">
                      All Campaigns & Marketplace
                    </SelectItem>
                    {campaigns.map((c) => (
                      <SelectItem key={c.id} value={c.title.en} className="text-xs">
                        {c.title.en}
                      </SelectItem>
                    ))}
                    <SelectItem value="MARKETPLACE" className="text-xs">
                      Marketplace Purchases & Levies
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Filter 2: Payment Status */}
              <div>
                <Label className="text-xs font-semibold">Transaction Status</Label>
                <Select value={financialStatusFilter} onValueChange={setFinancialStatusFilter}>
                  <SelectTrigger className="text-xs mt-1 bg-background border-gold/30">
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL" className="text-xs">
                      All Statuses
                    </SelectItem>
                    <SelectItem value="SUCCESSFUL" className="text-xs">
                      SUCCESSFUL
                    </SelectItem>
                    <SelectItem value="PENDING" className="text-xs">
                      PENDING
                    </SelectItem>
                    <SelectItem value="FAILED" className="text-xs">
                      FAILED
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Filter 3: Start Date */}
              <div>
                <Label className="text-xs font-semibold">Start Date</Label>
                <Input
                  type="date"
                  value={financialStartDate}
                  onChange={(e) => setFinancialStartDate(e.target.value)}
                  className="text-xs mt-1 bg-background"
                />
              </div>

              {/* Filter 4: End Date */}
              <div>
                <Label className="text-xs font-semibold">End Date</Label>
                <Input
                  type="date"
                  value={financialEndDate}
                  onChange={(e) => setFinancialEndDate(e.target.value)}
                  className="text-xs mt-1 bg-background"
                />
              </div>
            </div>

            {(financialCampaignFilter !== 'ALL' || financialStatusFilter !== 'ALL' || financialStartDate || financialEndDate) && (
              <div className="flex justify-end pt-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setFinancialCampaignFilter('ALL');
                    setFinancialStatusFilter('ALL');
                    setFinancialStartDate('');
                    setFinancialEndDate('');
                  }}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  Clear Financial Filters
                </Button>
              </div>
            )}
          </div>

          {/* Report Totals Summary Card (US-23) */}
          <Card className="border-gold/20 shadow-md bg-emerald-50/20 dark:bg-emerald-950/10">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-bold flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-emerald-600" />
                  Report Summary Totals (By Campaign, Currency & Status)
                </span>
                <Badge variant="outline" className="text-[10px] bg-background">
                  US-23 Verified Ledger Matches Provider
                </Badge>
              </CardTitle>
              <CardDescription>
                Calculated aggregate totals matching ledger records and payment provider confirmed transactions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {financialTotalsSummary.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4 text-center">
                  No transaction summary available for current filter selection.
                </p>
              ) : (
                <div className="rounded-md border bg-background overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead>Campaign / Purpose</TableHead>
                        <TableHead>Currency</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Transactions</TableHead>
                        <TableHead className="text-right">Total Aggregate Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {financialTotalsSummary.map((s, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="font-semibold text-xs">{s.campaign}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="font-mono text-[10px]">
                              {s.currency}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={
                                s.status === 'SUCCESSFUL'
                                  ? 'bg-emerald-600'
                                  : s.status === 'PENDING'
                                  ? 'bg-amber-600'
                                  : 'bg-red-600'
                              }
                            >
                              {s.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs">{s.count} confirmed</TableCell>
                          <TableCell className="text-right font-mono font-bold text-emerald-700 dark:text-emerald-400">
                            {s.currency === 'NGN' ? '₦' : s.currency + ' '}
                            {s.totalAmount.toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-gold/20 shadow-md">
            <CardHeader>
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-emerald-600" />
                Dues & Member Contribution Ledger ({filteredPayments.length})
              </CardTitle>
              <CardDescription>Verified Paystack & Flutterwave civic payment records.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Receipt Ref</TableHead>
                      <TableHead>Payer Name</TableHead>
                      <TableHead>Campaign / Purpose</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Payment Method</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPayments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-6 text-xs text-muted-foreground">
                          No dues or campaign payments match the selected date range and campaign filter.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredPayments.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell className="font-mono text-xs font-semibold">{p.receiptRef}</TableCell>
                          <TableCell className="font-medium text-xs">{p.payerName}</TableCell>
                          <TableCell className="text-xs">{p.campaignTitle}</TableCell>
                          <TableCell className="font-bold text-emerald-600">
                            {p.currency === 'NGN' ? '₦' : p.currency + ' '}
                            {p.amount.toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-[10px]">
                              {p.method}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs">{p.date}</TableCell>
                          <TableCell>
                            <Badge
                              className={
                                p.status === 'SUCCESSFUL'
                                  ? 'bg-emerald-600'
                                  : p.status === 'PENDING'
                                  ? 'bg-amber-600'
                                  : 'bg-red-600'
                              }
                            >
                              {p.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {(financialCampaignFilter === 'ALL' || financialCampaignFilter === 'MARKETPLACE') && (
            <Card className="border-gold/20 shadow-md">
              <CardHeader>
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5 text-primary" />
                  Marketplace Orders & Civic Levies Ledger ({filteredOrders.length})
                </CardTitle>
                <CardDescription>Track orders and 5% community development levies.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order Ref</TableHead>
                        <TableHead>Buyer</TableHead>
                        <TableHead>Subtotal</TableHead>
                        <TableHead>Civic Levy (5%)</TableHead>
                        <TableHead>Total Paid</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredOrders.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-6 text-xs text-muted-foreground">
                            No marketplace orders match the selected date range and filter.
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredOrders.map((o) => (
                          <TableRow key={o.id}>
                            <TableCell className="font-mono text-xs font-semibold">{o.paymentRef}</TableCell>
                            <TableCell className="text-xs">{o.buyerName}</TableCell>
                            <TableCell className="text-xs">₦{o.subtotal.toLocaleString()}</TableCell>
                            <TableCell className="text-xs text-emerald-600 font-semibold">
                              ₦{o.communityLevyAmount.toLocaleString()}
                            </TableCell>
                            <TableCell className="font-bold text-xs">₦{o.totalAmount.toLocaleString()}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-[10px]">
                                {o.status.toUpperCase()}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* 4. PROJECTS & CAMPAIGNS TAB (FR-ADM-01) */}
        <TabsContent value="projects" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Active Projects */}
            <Card className="border-gold/20 shadow-md">
              <CardHeader>
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  Civic Infrastructure Projects
                </CardTitle>
                <CardDescription>Monitor project execution and expenditure.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {developmentProjects.map((prj) => (
                  <div key={prj.id} className="rounded-lg border p-4 space-y-2 bg-card">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-sm">{prj.title.en}</h4>
                        <p className="text-xs text-muted-foreground">{prj.location.en}</p>
                      </div>
                      <Badge className="bg-emerald-600 text-[10px]">{prj.status}</Badge>
                    </div>
                    <div className="text-xs space-y-1">
                      <div className="flex justify-between text-muted-foreground">
                        <span>Spent: ₦{prj.spentToDate.toLocaleString()}</span>
                        <span>Budget: ₦{prj.budget.toLocaleString()}</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full bg-emerald-600"
                          style={{ width: `${Math.min(100, Math.round((prj.spentToDate / prj.budget) * 100))}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Scholarships Management */}
            <Card className="border-gold/20 shadow-md">
              <CardHeader>
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-gold" />
                  Scholarship Applications
                </CardTitle>
                <CardDescription>Review student applications and awards.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {scholarshipRecords.map((sch) => (
                  <div key={sch.id} className="rounded-lg border p-4 space-y-2 bg-card">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-sm">{sch.title.en}</h4>
                        <p className="text-xs text-muted-foreground">Award: ₦{sch.amountPerAward.toLocaleString()} per student</p>
                      </div>
                      <Badge variant="outline" className="text-[10px]">
                        {sch.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 5. MARKETPLACE MANAGEMENT TAB (FR-ADM-01, FR-ADM-06) */}
        <TabsContent value="marketplace" className="space-y-6">
          <Card className="border-gold/20 shadow-md">
            <CardHeader>
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-primary" />
                Vendor & Product Moderation (FR-ADM-06)
              </CardTitle>
              <CardDescription>Approve artisans, manage product listings, or remove content.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Vendors List */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">Artisan Vendors</h3>
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Business Name</TableHead>
                        <TableHead>Owner</TableHead>
                        <TableHead>Quarter</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {marketplace.vendors.map((v) => (
                        <TableRow key={v.id}>
                          <TableCell className="font-semibold text-xs">{v.businessName.en}</TableCell>
                          <TableCell className="text-xs">{v.ownerName}</TableCell>
                          <TableCell className="text-xs">{v.quarter.en}</TableCell>
                          <TableCell>
                            {v.approved ? (
                              <Badge className="bg-emerald-600 text-[10px]">Approved</Badge>
                            ) : (
                              <Badge variant="outline" className="border-amber-500 text-amber-700 bg-amber-50 text-[10px]">
                                Pending Approval
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right space-x-2">
                            {v.approved ? (
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-amber-600 border-amber-300 text-xs"
                                onClick={() => marketplace.approveVendor(v.id, false)}
                              >
                                Revoke Approval
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                className="bg-emerald-600 text-white text-xs"
                                onClick={() => marketplace.approveVendor(v.id, true)}
                              >
                                Approve
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="destructive"
                              className="text-xs"
                              onClick={() => marketplace.deleteVendor(v.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* Product Listings */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">Product Listings</h3>
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product Title</TableHead>
                        <TableHead>Vendor</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Stock</TableHead>
                        <TableHead className="text-right">Moderate / Remove</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {marketplace.products.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell className="font-semibold text-xs">{p.title.en}</TableCell>
                          <TableCell className="text-xs">{p.vendorName}</TableCell>
                          <TableCell className="text-xs font-bold">₦{p.price.toLocaleString()}</TableCell>
                          <TableCell className="text-xs">{p.stock} in stock</TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="destructive"
                              className="text-xs"
                              onClick={() => marketplace.deleteProduct(p.id)}
                            >
                              <Trash2 className="mr-1 h-3.5 w-3.5" />
                              Remove Listing
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 6. CONTENT & MODERATION TAB (FR-ADM-06) */}
        <TabsContent value="content" className="space-y-6">
          <Card className="border-gold/20 shadow-md">
            <CardHeader>
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <Layers className="h-5 w-5 text-primary" />
                Content Moderation Panel (FR-ADM-06)
              </CardTitle>
              <CardDescription>
                Admins can moderate, edit status, or remove any news post, community event, or chief profile.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Heritage Archive Submissions Moderation (US-12) */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                    Heritage Archive Moderation (US-12)
                    {community.pendingHeritage.length > 0 && (
                      <Badge className="bg-amber-500 text-white font-bold text-[10px]">
                        {community.pendingHeritage.length} Pending Review
                      </Badge>
                    )}
                  </h3>
                </div>
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Type & Format</TableHead>
                        <TableHead>Contributor</TableHead>
                        <TableHead>Consent Details</TableHead>
                        <TableHead>Access Level</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {community.heritageItems.map((h) => (
                        <TableRow key={h.id}>
                          <TableCell className="font-semibold text-xs max-w-xs truncate">
                            {h.title.en}
                          </TableCell>
                          <TableCell className="text-xs">
                            <Badge variant="outline" className="text-[10px]">
                              {h.categoryKey} • {h.mediaType}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs">{h.contributor}</TableCell>
                          <TableCell className="text-[11px] text-muted-foreground max-w-[150px] truncate">
                            {h.consentGiver ? `${h.consentGiver} (${h.consentForm || "Recorded"})` : h.consentStatus}
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={
                                h.access === "public"
                                  ? "bg-emerald-600"
                                  : h.access === "members"
                                  ? "bg-blue-600"
                                  : "bg-rose-600"
                              }
                            >
                              {h.access}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={
                                h.status === "published"
                                  ? "bg-emerald-600"
                                  : h.status === "pending_review"
                                  ? "bg-amber-600"
                                  : "bg-red-600"
                              }
                            >
                              {h.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right space-x-2">
                            {h.status === "pending_review" && (
                              <>
                                <Button
                                  size="sm"
                                  className="bg-emerald-600 text-white text-xs"
                                  onClick={() => community.approveHeritageItem(h.id, "public")}
                                >
                                  Approve Public
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-primary/40 text-primary text-xs"
                                  onClick={() => community.approveHeritageItem(h.id, "members")}
                                >
                                  Approve Members
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-destructive/40 text-destructive text-xs"
                                  onClick={() => community.rejectHeritageItem(h.id, "Requires verification by Palace Admin")}
                                >
                                  Reject
                                </Button>
                              </>
                            )}
                            {h.status === "published" && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-amber-600 border-amber-300 text-xs"
                                onClick={() => community.rejectHeritageItem(h.id, "Unpublished by Palace Admin")}
                              >
                                Unpublish
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="destructive"
                              className="text-xs"
                              onClick={() => community.deleteHeritageItem(h.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* News Items */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">
                  News & Announcements ({community.newsItems.length})
                </h3>
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Author</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Moderate / Status / Remove</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {community.newsItems.map((n) => (
                        <TableRow key={n.id}>
                          <TableCell className="font-semibold text-xs max-w-xs truncate">{n.title.en}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-[10px]">
                              {n.category}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs">{n.author}</TableCell>
                          <TableCell>
                            <Badge
                              className={
                                n.status === 'published'
                                  ? 'bg-emerald-600'
                                  : n.status === 'review'
                                  ? 'bg-amber-600'
                                  : 'bg-slate-600'
                              }
                            >
                              {n.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right space-x-2">
                            {n.status !== 'published' && (
                              <Button
                                size="sm"
                                className="bg-emerald-600 text-white text-xs"
                                onClick={() => community.updateContentStatus('news', n.id, 'published')}
                              >
                                Publish
                              </Button>
                            )}
                            {n.status === 'published' && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-amber-600 border-amber-300 text-xs"
                                onClick={() => community.updateContentStatus('news', n.id, 'archived')}
                              >
                                Archive
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="destructive"
                              className="text-xs"
                              onClick={() => community.deleteContentItem('news', n.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* Events */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">
                  Events ({community.eventItems.length})
                </h3>
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Event Title</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Attending</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {community.eventItems.map((e) => (
                        <TableRow key={e.id}>
                          <TableCell className="font-semibold text-xs">{e.title.en}</TableCell>
                          <TableCell className="text-xs">{e.date}</TableCell>
                          <TableCell className="text-xs">{e.attending} attending</TableCell>
                          <TableCell>
                            <Badge className={e.status === 'published' ? 'bg-emerald-600' : 'bg-slate-600'}>
                              {e.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right space-x-2">
                            {e.status !== 'published' ? (
                              <Button
                                size="sm"
                                className="bg-emerald-600 text-white text-xs"
                                onClick={() => community.updateContentStatus('event', e.id, 'published')}
                              >
                                Publish
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-amber-600 text-xs"
                                onClick={() => community.updateContentStatus('event', e.id, 'draft')}
                              >
                                Set to Draft
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="destructive"
                              className="text-xs"
                              onClick={() => community.deleteContentItem('event', e.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 7. IMMUTABLE AUDIT LOG TAB WITH FILTERS (FR-ADM-05, US-24) */}
        <TabsContent value="audit" className="space-y-6">
          <Card className="border-gold/20 shadow-md">
            <CardHeader>
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <CardTitle className="text-xl font-bold flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    Immutable Audit Log & Compliance Activity (US-24)
                  </CardTitle>
                  <CardDescription>
                    Super Admins and Officers can filter activity by user, action, or date to detect and trace misuse.
                  </CardDescription>
                </div>
                <Badge variant="outline" className="border-amber-500/50 text-amber-800 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-300 text-xs py-1 px-3 w-fit">
                  🔒 Immutable: Audit entries cannot be edited or deleted through the interface
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Filter Inputs Grid (US-24) */}
              <div className="rounded-xl border p-4 bg-muted/30 space-y-4">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-primary" />
                  <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                    Filter Audit Log (By User, Action or Date)
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  {/* Filter 1: Filter by User */}
                  <div>
                    <Label className="text-xs font-semibold">Filter by User</Label>
                    <Input
                      placeholder="Name, User ID or Target..."
                      value={auditUserFilter}
                      onChange={(e) => setAuditUserFilter(e.target.value)}
                      className="text-xs mt-1 bg-background"
                    />
                  </div>

                  {/* Filter 2: Filter by Action */}
                  <div>
                    <Label className="text-xs font-semibold">Filter by Action</Label>
                    <Input
                      placeholder="e.g. LOGIN, ROLE, MEMBERSHIP..."
                      value={auditActionFilter}
                      onChange={(e) => setAuditActionFilter(e.target.value)}
                      className="text-xs mt-1 bg-background"
                    />
                  </div>

                  {/* Filter 3: Category */}
                  <div>
                    <Label className="text-xs font-semibold">Category</Label>
                    <Select value={auditCategoryFilter} onValueChange={setAuditCategoryFilter}>
                      <SelectTrigger className="text-xs mt-1 bg-background border-gold/30">
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL" className="text-xs">
                          All Categories
                        </SelectItem>
                        <SelectItem value="ADMIN" className="text-xs">
                          ADMIN
                        </SelectItem>
                        <SelectItem value="MEMBERSHIP" className="text-xs">
                          MEMBERSHIP
                        </SelectItem>
                        <SelectItem value="AUTH" className="text-xs">
                          AUTH
                        </SelectItem>
                        <SelectItem value="FINANCIAL" className="text-xs">
                          FINANCIAL
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Filter 4: Start Date */}
                  <div>
                    <Label className="text-xs font-semibold">Start Date</Label>
                    <Input
                      type="date"
                      value={auditStartDate}
                      onChange={(e) => setAuditStartDate(e.target.value)}
                      className="text-xs mt-1 bg-background"
                    />
                  </div>

                  {/* Filter 5: End Date */}
                  <div>
                    <Label className="text-xs font-semibold">End Date</Label>
                    <Input
                      type="date"
                      value={auditEndDate}
                      onChange={(e) => setAuditEndDate(e.target.value)}
                      className="text-xs mt-1 bg-background"
                    />
                  </div>
                </div>

                {(auditUserFilter || auditActionFilter || auditCategoryFilter !== 'ALL' || auditStartDate || auditEndDate) && (
                  <div className="flex justify-end pt-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setAuditUserFilter('');
                        setAuditActionFilter('');
                        setAuditCategoryFilter('ALL');
                        setAuditStartDate('');
                        setAuditEndDate('');
                      }}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      Clear Audit Filters
                    </Button>
                  </div>
                )}
              </div>

              {/* Audit Log Table (US-24) */}
              {loadingData ? (
                <div className="py-8 text-center text-xs text-muted-foreground">Loading audit records...</div>
              ) : filteredAuditLogs.length === 0 ? (
                <div className="py-8 text-center border border-dashed rounded-lg text-xs text-muted-foreground">
                  No audit log entries match the selected user, action, category, or date filters.
                </div>
              ) : (
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>When (Timestamp)</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Who (Actor & Role)</TableHead>
                        <TableHead>What (Action Executed)</TableHead>
                        <TableHead>Target ID</TableHead>
                        <TableHead>Details / Metadata</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredAuditLogs.map((log) => (
                        <TableRow key={log.id}>
                          <TableCell className="font-mono text-xs whitespace-nowrap">
                            {new Date(log.timestamp).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-[10px]">
                              {log.category}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs">
                            <span className="font-semibold text-foreground">{log.actorName}</span>{' '}
                            <span className="text-muted-foreground">({log.actorRole})</span>
                          </TableCell>
                          <TableCell className="font-mono text-xs text-primary font-semibold">
                            {log.action}
                          </TableCell>
                          <TableCell className="font-mono text-[11px] text-muted-foreground">
                            {log.targetId || '-'}
                          </TableCell>
                          <TableCell className="font-mono text-[11px] text-muted-foreground max-w-xs truncate">
                            {JSON.stringify(log.details)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
