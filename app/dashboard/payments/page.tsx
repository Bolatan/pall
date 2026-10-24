'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/app-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CreditCard, AlertCircle, CheckCircle2, Clock, Calendar, ArrowRight } from 'lucide-react';

export default function MemberPaymentsDashboardPage() {
  const { currentUser, payments, unpaidLevies } = useApp();

  const userPayments = payments.filter((p) => p.userId === currentUser?.id || p.userName === currentUser?.name);

  return (
    <div className="container mx-auto px-4 py-12 lg:px-8 max-w-5xl">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Badge variant="outline" className="mb-2 border-primary/30 text-primary">
            <CreditCard className="mr-1.5 h-3.5 w-3.5" />
            Member Financial Dashboard (US-14)
          </Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            My Payment History & Levies
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your union contributions, receipts, and outstanding levies.
          </p>
        </div>

        <Button asChild className="bg-gold text-gold-foreground font-semibold">
          <Link href="/development">
            Pay Dues / Donate
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>

      {/* Unpaid Levies Section */}
      <div className="mb-10">
        <h2 className="font-display text-xl font-bold flex items-center gap-2 mb-4 text-amber-800">
          <AlertCircle className="h-5 w-5 text-amber-600" />
          Unpaid Levies & Dues ({unpaidLevies.length})
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {unpaidLevies.map((levy) => (
            <Card key={levy.id} className="p-5 border-amber-300 bg-amber-50/20 shadow-sm flex items-center justify-between gap-4">
              <div>
                <Badge variant="outline" className="border-amber-600 text-amber-800 mb-1">
                  Due Date: {levy.dueDate}
                </Badge>
                <h3 className="font-display font-bold text-base">{levy.title}</h3>
                <p className="text-sm font-semibold text-primary mt-1">
                  {levy.currency} {levy.amount.toLocaleString()}
                </p>
              </div>

              <Button asChild size="sm" className="bg-primary text-primary-foreground shrink-0">
                <Link href="/development">Pay Now</Link>
              </Button>
            </Card>
          ))}
        </div>
      </div>

      {/* Payment History */}
      <Card className="p-6">
        <h2 className="font-display text-xl font-bold mb-4 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          Payment Records History
        </h2>

        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Campaign / Description</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {userPayments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No payment history recorded yet.
                  </TableCell>
                </TableRow>
              ) : (
                userPayments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-xs">{p.date}</TableCell>
                    <TableCell className="font-medium text-xs">{p.campaignTitle}</TableCell>
                    <TableCell className="font-semibold text-xs">
                      {p.currency} {p.amount.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize text-[10px]">
                        {p.paymentType}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {p.status === 'successful' && (
                        <Badge className="bg-green-700">Successful</Badge>
                      )}
                      {p.status === 'pending' && (
                        <Badge variant="outline" className="border-amber-500 text-amber-700">Pending Verification</Badge>
                      )}
                      {p.status === 'failed' && <Badge variant="destructive">Failed</Badge>}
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
