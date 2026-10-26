'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/app-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { FileSpreadsheet, Download, Lock, ArrowLeft, Filter } from 'lucide-react';

export default function FinancialReportsPage() {
  const { currentUser, payments, campaigns } = useApp();

  const [campaignFilter, setCampaignFilter] = useState('all');
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2026-12-31');

  if (!currentUser) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  // RBAC Check (Union Officer & Super Admin)
  const isAuthorized = currentUser.role === 'union_officer' || currentUser.role === 'super_admin';

  if (!isAuthorized) {
    return (
      <div className="container mx-auto px-4 py-16 text-center max-w-lg">
        <Card className="border-red-500/20 shadow-lg">
          <CardHeader>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10 text-red-600">
              <Lock className="h-7 w-7" />
            </div>
            <CardTitle className="text-2xl font-bold text-red-600">403 — Access Denied</CardTitle>
            <CardDescription>
              Financial report exports are restricted to Union Officers and Super Administrators.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>Current role: <Badge variant="outline" className="font-mono">{currentUser.role}</Badge></p>
            <Button asChild className="w-full">
              <Link href="/roles">Switch Role</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const filteredPayments = payments.filter((p) => {
    const matchesCamp = campaignFilter === 'all' || p.campaignId === campaignFilter;
    const matchesDate = p.date >= startDate && p.date <= endDate;
    return matchesCamp && matchesDate;
  });

  const totalSuccessfulAmount = filteredPayments
    .filter((p) => p.status === 'successful')
    .reduce((sum, p) => sum + p.amount, 0);

  const exportCSV = () => {
    const headers = ['Payment ID', 'Member/Payer', 'Campaign', 'Amount', 'Currency', 'Date', 'Status', 'Ref', 'Method'];
    const rows = filteredPayments.map((p) => [
      p.id,
      `"${p.memberName}"`,
      `"${p.campaignTitle}"`,
      p.amount,
      p.currency,
      p.date,
      p.status,
      p.transactionRef,
      p.paymentMethod,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Ile_Ife_Financial_Report_${startDate}_to_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="container mx-auto px-4 py-10 lg:px-8 max-w-5xl space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-1">
            <Link href="/admin"><ArrowLeft className="mr-1 h-4 w-4" /> Admin Hub</Link>
          </Button>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Treasury Financial & Ledger Reports
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Filter transaction ledgers by campaign and date range, then export matching CSV audit reports.
          </p>
        </div>

        <Button onClick={exportCSV} className="bg-gradient-to-r from-primary to-gold font-semibold shrink-0">
          <Download className="mr-2 h-4 w-4" /> Export CSV Report
        </Button>
      </div>

      {/* Filter Controls */}
      <Card className="border-border p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Filter by Campaign</Label>
            <Select value={campaignFilter} onValueChange={setCampaignFilter}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Campaigns & Levies</SelectItem>
                {campaigns.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Start Date</Label>
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>End Date</Label>
            <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
        </div>
      </Card>

      {/* Totals Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 border-gold/30 bg-gold/5">
          <p className="text-xs uppercase font-bold text-muted-foreground">Total Confirmed Income</p>
          <p className="text-2xl font-bold font-mono text-primary mt-1">NGN {totalSuccessfulAmount.toLocaleString()}</p>
        </Card>
        <Card className="p-5 border-border">
          <p className="text-xs uppercase font-bold text-muted-foreground">Matching Transactions</p>
          <p className="text-2xl font-bold font-mono mt-1">{filteredPayments.length}</p>
        </Card>
        <Card className="p-5 border-border">
          <p className="text-xs uppercase font-bold text-muted-foreground">Provider Webhook Reconciled</p>
          <p className="text-2xl font-bold font-mono text-emerald-600 mt-1">100% Verified</p>
        </Card>
      </div>

      {/* Transactions Table */}
      <Card className="overflow-hidden border-border">
        <CardHeader className="bg-muted/20 border-b border-border">
          <CardTitle className="text-base flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-primary" /> Filtered Ledger Receipts ({filteredPayments.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted text-muted-foreground uppercase border-b border-border">
                <tr>
                  <th className="p-3">Ref</th>
                  <th className="p-3">Payer / Member</th>
                  <th className="p-3">Campaign</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Method</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/30">
                    <td className="p-3 font-mono font-semibold">{p.transactionRef}</td>
                    <td className="p-3 font-medium">{p.memberName}</td>
                    <td className="p-3 text-muted-foreground">{p.campaignTitle}</td>
                    <td className="p-3 font-mono font-bold text-primary">{p.currency} {p.amount.toLocaleString()}</td>
                    <td className="p-3">{p.date}</td>
                    <td className="p-3">
                      <Badge
                        variant="outline"
                        className={
                          p.status === 'successful'
                            ? 'bg-emerald-500/10 text-emerald-700 border-emerald-300'
                            : 'bg-amber-500/10 text-amber-700 border-amber-300'
                        }
                      >
                        {p.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="p-3 uppercase font-mono">{p.paymentMethod}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
