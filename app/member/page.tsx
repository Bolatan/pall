'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/app-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Calendar, AlertTriangle, HandHeart, ArrowRight } from 'lucide-react';

export default function MemberDashboardPage() {
  const { currentUser, payments, unpaidLevies } = useApp();

  if (!currentUser) {
    return <div className="p-8 text-center">Loading member portal...</div>;
  }

  // Filter payments for this member
  const myPayments = payments.filter((p) => p.memberId === currentUser.id || p.memberName === currentUser.name);

  return (
    <div className="container mx-auto px-4 py-10 lg:px-8 max-w-5xl space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-xl bg-gradient-to-r from-primary via-primary/90 to-gold p-6 lg:p-8 text-primary-foreground shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <Badge className="bg-gold/20 text-white border-gold/40 text-xs">
            Role: {currentUser.role.toUpperCase()}
          </Badge>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">
            Welcome, {currentUser.name}
          </h1>
          <p className="text-primary-foreground/80 text-sm max-w-xl">
            Welcome to your member portal. View your payment history, track upcoming community levies, and contribute to Ile-Ife development projects.
          </p>
        </div>
        <Button asChild size="lg" className="bg-white text-primary hover:bg-gold/10 hover:text-white font-bold shadow-md">
          <Link href="/development">
            Pay Dues / Donate <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Unpaid Levies Section */}
        <div className="lg:col-span-1 space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" /> Unpaid Community Levies
          </h2>
          <Card className="border-amber-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Pending Obligations</CardTitle>
              <CardDescription>Required contributions for quarter and civic initiatives.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {unpaidLevies.length === 0 ? (
                <p className="text-sm text-muted-foreground">You have no unpaid levies. Thank you for your support!</p>
              ) : (
                unpaidLevies.map((levy) => (
                  <div key={levy.id} className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-sm">{levy.title}</span>
                      <Badge variant="outline" className="bg-amber-500/10 text-amber-700 border-amber-300 shrink-0">
                        {levy.currency} {levy.amount.toLocaleString()}
                      </Badge>
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      Due by: <span className="font-medium text-foreground">{levy.dueDate}</span>
                    </div>
                    <Button asChild size="sm" className="w-full mt-2 bg-gradient-to-r from-primary to-gold font-semibold">
                      <Link href="/development">Pay Levy Now</Link>
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Payment History Section */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" /> Contribution & Payment History
          </h2>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Confirmed Ledger Transactions</CardTitle>
              <CardDescription>Your history of paid levies, development campaign contributions, and offline receipts.</CardDescription>
            </CardHeader>
            <CardContent>
              {myPayments.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm space-y-2">
                  <HandHeart className="h-8 w-8 mx-auto text-muted-foreground/50" />
                  <p>No payment history recorded yet.</p>
                  <Button asChild variant="outline" size="sm">
                    <Link href="/development">Make a Contribution</Link>
                  </Button>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {myPayments.map((pay) => (
                    <div key={pay.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm">{pay.campaignTitle}</span>
                          <Badge
                            variant="outline"
                            className={
                              pay.status === 'successful'
                                ? 'bg-emerald-500/10 text-emerald-700 border-emerald-300'
                                : pay.status === 'pending'
                                ? 'bg-amber-500/10 text-amber-700 border-amber-300'
                                : 'bg-red-500/10 text-red-700 border-red-300'
                            }
                          >
                            {pay.status.toUpperCase()}
                          </Badge>
                          <Badge variant="outline" className="text-[10px] uppercase">
                            {pay.paymentMethod}
                          </Badge>
                        </div>
                        <div className="flex items-center text-xs text-muted-foreground gap-3">
                          <span>Ref: <strong className="font-mono">{pay.transactionRef}</strong></span>
                          <span>Date: {pay.date}</span>
                        </div>
                      </div>

                      <div className="text-right sm:text-right">
                        <span className="text-lg font-bold font-mono text-primary">
                          {pay.currency} {pay.amount.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
