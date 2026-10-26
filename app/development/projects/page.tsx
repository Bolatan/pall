'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/app-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building2, Calendar, DollarSign, ArrowLeft, ExternalLink } from 'lucide-react';

export default function ProjectsTrackerPage() {
  const { projects, campaigns, currentUser } = useApp();

  return (
    <div className="container mx-auto px-4 py-10 lg:px-8 max-w-5xl space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-1">
            <Link href="/development"><ArrowLeft className="mr-1 h-4 w-4" /> Development Union</Link>
          </Button>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Community Infrastructure Projects & Spend Transparency
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Track progress, budgets, expenses to date, and dated progress updates with photos.
          </p>
        </div>

        {(currentUser?.role === 'union_officer' || currentUser?.role === 'super_admin') && (
          <Button asChild className="bg-gradient-to-r from-primary to-gold font-semibold">
            <Link href="/admin/projects">Post Project Update (Admin)</Link>
          </Button>
        )}
      </div>

      <div className="grid gap-8">
        {projects.map((proj) => {
          const linkedCampaign = campaigns.find((c) => c.id === proj.linkedCampaignId);
          const percent = Math.min(100, Math.round((proj.spentToDate / proj.budget) * 100));
          const isOverBudget = proj.spentToDate > proj.budget;

          return (
            <Card key={proj.id} className="border-gold/30 shadow-md overflow-hidden">
              <CardHeader className="bg-muted/20 border-b border-border">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div>
                    <CardTitle className="font-display text-2xl font-bold">{proj.name}</CardTitle>
                    <CardDescription className="text-sm">
                      Budget: NGN {proj.budget.toLocaleString()} • Spent to Date: NGN {proj.spentToDate.toLocaleString()}
                    </CardDescription>
                  </div>
                  <Badge className={isOverBudget ? 'bg-amber-500 text-black font-bold' : 'bg-primary text-primary-foreground font-bold'}>
                    {percent}% Complete
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="p-6 space-y-6">
                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Spend Progress</span>
                    <span className={isOverBudget ? 'text-amber-600 font-bold' : 'text-primary'}>
                      NGN {proj.spentToDate.toLocaleString()} / NGN {proj.budget.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full transition-all ${isOverBudget ? 'bg-amber-500' : 'bg-gradient-to-r from-primary to-gold'}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  {isOverBudget && (
                    <p className="text-xs text-amber-600 font-medium pt-1">
                      Note: Total spend exceeds original budget. Approved variance explanation in log.
                    </p>
                  )}
                </div>

                {/* Linked Campaign Link */}
                {linkedCampaign && (
                  <div className="rounded-lg border border-gold/30 bg-gold/5 p-3 flex items-center justify-between">
                    <span className="text-xs text-muted-foreground font-medium">
                      Funded by Campaign: <strong className="text-foreground">{linkedCampaign.title}</strong>
                    </span>
                    <Button asChild size="sm" variant="ghost" className="text-primary hover:text-gold text-xs">
                      <Link href="/development">View Campaign <ExternalLink className="ml-1 h-3 w-3" /></Link>
                    </Button>
                  </div>
                )}

                {/* Dated Updates */}
                <div className="space-y-3 pt-2">
                  <h3 className="font-bold text-base flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" /> Dated Progress Updates ({proj.updates.length})
                  </h3>

                  <div className="divide-y divide-border border rounded-lg overflow-hidden">
                    {proj.updates.map((upd) => (
                      <div key={upd.id} className="p-4 space-y-2 bg-card">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-foreground">{upd.date}</span>
                          <Badge variant="outline" className="font-mono text-xs">
                            Amount Spent: NGN {upd.amountSpent.toLocaleString()}
                          </Badge>
                        </div>
                        <p className="text-sm text-foreground/85 leading-relaxed">{upd.description}</p>
                        {upd.note && (
                          <p className="text-xs text-amber-600 font-medium">Overspend Note: "{upd.note}"</p>
                        )}
                        {upd.photoUrl && (
                          <div className="pt-2">
                            <img src={upd.photoUrl} alt="Project update photo" className="h-36 w-auto rounded-lg object-cover border" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
