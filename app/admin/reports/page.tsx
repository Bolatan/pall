'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/app-context';
import { Forbidden403 } from '@/components/forbidden-403';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FileSpreadsheet, Download, FileText, CheckCircle2, Filter } from 'lucide-react';

export default function FinancialReportsPage() {
  const { currentUser, campaigns, payments } = useApp();

  const allowedRoles = ['UnionOfficer', 'SuperAdmin'];
  if (!currentUser || !allowedRoles.includes(currentUser.role)) {
    return <Forbidden403 requiredRole="UnionOfficer or SuperAdmin" />;
  }

  const [campaignFilter, setCampaignFilter] = useState('all');
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const filteredPayments = payments.filter((p) => {
    const matchesCampaign = campaignFilter === 'all' || p.campaignId === campaignFilter;
    const matchesStart = !startDate || p.date >= startDate;
    const matchesEnd = !endDate || p.date <= endDate;
    return matchesCampaign && matchesStart && matchesEnd;
  });

  const totalSuccessfulAmount = filteredPayments
    .filter((p) => p.status === 'successful')
    .reduce((acc, p) => acc + p.amount, 0);

  const totalPendingAmount = filteredPayments
    .filter((p) => p.status === 'pending')
    .reduce((acc, p) => acc + p.amount, 0);

  const handleExportCSV = () => {
    const headers = ['Transaction ID', 'Date', 'Payer Name', 'Campaign', 'Amount', 'Currency', 'Type', 'Status'];
    const rows = filteredPayments.map((p) => [
      p.id,
      p.date,
      `"${p.userName}"`,
      `"${p.campaignTitle}"`,
      p.amount,
      p.currency,
      p.paymentType,
      p.status,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ile_ife_financial_report_${startDate}_to_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setExportNotice('CSV report generated and downloaded.');
    setTimeout(() => setExportNotice(null), 3000);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="container mx-auto px-4 py-12 lg:px-8 max-w-6xl">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Badge variant="outline" className="mb-2 border-gold/40 text-primary">
            <FileSpreadsheet className="mr-1.5 h-3.5 w-3.5" />
            Financial Reporting (US-23)
          </Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Export Financial & Campaign Reports
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Generate audited statements matching confirmed ledger and payment provider transactions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={handleExportCSV} className="bg-primary text-primary-foreground font-semibold">
            <Download className="mr-2 h-4 w-4" /> Export CSV Report
          </Button>
          <Button onClick={handlePrintPDF} variant="outline">
            <FileText className="mr-2 h-4 w-4" /> Print / PDF
          </Button>
        </div>
      </div>

      {exportNotice && (
        <div className="mb-6 p-3 bg-green-100 text-green-800 text-xs rounded-md flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {exportNotice}
        </div>
      )}

      {/* Report Filter Controls */}
      <Card className="p-6 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="h-5 w-5 text-primary" />
          <h2 className="font-display text-lg font-bold">Filter Parameters</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="rep-cmp">Select Campaign</Label>
            <select
              id="rep-cmp"
              className="w-full border rounded-md px-3 py-2 text-xs bg-background"
              value={campaignFilter}
              onChange={(e) => setCampaignFilter(e.target.value)}
            >
              <option value="all">All Campaigns</option>
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="start-d">Start Date</Label>
            <Input id="start-d" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>

          <div>
            <Label htmlFor="end-d">End Date</Label>
            <Input id="end-d" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
        </div>
      </Card>

      {/* Summary Totals Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card className="p-5 bg-green-50/30 border-green-200">
          <span className="text-xs font-semibold text-green-800 uppercase">Confirmed Total Ledger</span>
          <div className="font-display text-2xl font-bold text-green-900 mt-1">
            ₦{totalSuccessfulAmount.toLocaleString()}
          </div>
          <span className="text-[11px] text-muted-foreground mt-1 block">Matches payment provider webhooks</span>
        </Card>

        <Card className="p-5 bg-amber-50/30 border-amber-200">
          <span className="text-xs font-semibold text-amber-800 uppercase">Pending Verification</span>
          <div className="font-display text-2xl font-bold text-amber-900 mt-1">
            ₦{totalPendingAmount.toLocaleString()}
          </div>
          <span className="text-[11px] text-muted-foreground mt-1 block">Awaiting webhook or 2nd officer</span>
        </Card>

        <Card className="p-5 bg-muted/30">
          <span className="text-xs font-semibold text-muted-foreground uppercase">Filtered Transactions</span>
          <div className="font-display text-2xl font-bold text-foreground mt-1">
            {filteredPayments.length} Records
          </div>
          <span className="text-[11px] text-muted-foreground mt-1 block">Within date range</span>
        </Card>
      </div>

      {/* Detailed Ledger Table */}
      <Card className="p-6">
        <h2 className="font-display text-lg font-bold mb-4">Confirmed Ledger Records</h2>

        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Tx Ref</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Payer</TableHead>
                <TableHead>Campaign</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPayments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No transactions found matching the filter criteria.
                  </TableCell>
                </TableRow>
              ) : (
                filteredPayments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-xs">{p.id}</TableCell>
                    <TableCell className="text-xs">{p.date}</TableCell>
                    <TableCell className="font-medium text-xs">{p.userName}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{p.campaignTitle}</TableCell>
                    <TableCell className="font-semibold text-xs">
                      {p.currency} {p.amount.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize text-[10px]">
                        {p.paymentType}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {p.status === 'successful' && <Badge className="bg-green-700">Confirmed</Badge>}
                      {p.status === 'pending' && <Badge variant="outline" className="text-amber-700 border-amber-500">Pending</Badge>}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
