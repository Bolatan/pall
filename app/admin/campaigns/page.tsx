'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/app-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { HandHeart, Plus, CheckCircle2, Lock, ArrowLeft } from 'lucide-react';

export default function CampaignManagementPage() {
  const { currentUser, campaigns, createCampaign, publishCampaign, projects } = useApp();

  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('10000000');
  const [currency, setCurrency] = useState('NGN');
  const [deadline, setDeadline] = useState('2026-12-31');
  const [description, setDescription] = useState('');
  const [linkedProjectId, setLinkedProjectId] = useState('');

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
              Campaign management is restricted to Union Officers and Super Administrators.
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

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !targetAmount) return;

    createCampaign(
      title,
      parseFloat(targetAmount) || 0,
      currency,
      deadline,
      description,
      linkedProjectId || undefined,
    );

    setTitle('');
    setDescription('');
  };

  return (
    <div className="container mx-auto px-4 py-10 lg:px-8 max-w-5xl space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-1">
            <Link href="/development"><ArrowLeft className="mr-1 h-4 w-4" /> Development Union</Link>
          </Button>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Fundraising Campaign Management
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Create new levy or fundraising campaigns in Draft, then publish for member contributions.
          </p>
        </div>
        <Badge className="bg-primary text-primary-foreground px-3 py-1 text-xs self-start md:self-auto">
          Role: {currentUser.role.replace('_', ' ').toUpperCase()}
        </Badge>
      </div>

      {/* Campaign Form */}
      <Card className="border-gold/30">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Plus className="h-5 w-5 text-primary" /> Create Campaign (Draft)
          </CardTitle>
          <CardDescription>New campaigns are created in Draft status and must be published before accepting payments.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cTitle">Campaign Title</Label>
                <Input
                  id="cTitle"
                  placeholder="e.g. Iremo Community Water Expansion Project"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cTarget">Target Goal Amount</Label>
                <Input
                  id="cTarget"
                  type="number"
                  placeholder="10000000"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cCurr">Currency</Label>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger id="cCurr"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NGN">NGN (₦)</SelectItem>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cDate">Deadline Date</Label>
                <Input
                  id="cDate"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cProj">Link to Community Infrastructure Project (Optional)</Label>
              <Select value={linkedProjectId} onValueChange={setLinkedProjectId}>
                <SelectTrigger id="cProj"><SelectValue placeholder="Select project or leave unlinked" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="unlinked">None (Standalone Campaign)</SelectItem>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cDesc">Campaign Description & Purpose</Label>
              <Textarea
                id="cDesc"
                rows={3}
                placeholder="Explain the goals and impact..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <Button type="submit" className="bg-gradient-to-r from-primary to-gold font-semibold">
              Save Campaign Draft
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Existing Campaigns */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <HandHeart className="h-5 w-5 text-primary" /> All Campaigns ({campaigns.length})
        </h2>

        <div className="grid gap-4">
          {campaigns.map((c) => (
            <Card key={c.id} className="p-5 border-border">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg">{c.title}</span>
                    <Badge
                      variant="outline"
                      className={
                        c.status === 'published'
                          ? 'bg-emerald-500/10 text-emerald-700 border-emerald-300'
                          : c.status === 'closed'
                          ? 'bg-red-500/10 text-red-700 border-red-300'
                          : 'bg-slate-500/10 text-slate-700 border-slate-300'
                      }
                    >
                      {c.status.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{c.description}</p>
                  <p className="text-xs font-mono font-medium">
                    Raised: {c.currency} {c.currentAmount.toLocaleString()} / Target: {c.currency} {c.targetAmount.toLocaleString()} • Deadline: {c.deadline}
                  </p>
                </div>

                {c.status === 'draft' && (
                  <Button
                    onClick={() => publishCampaign(c.id)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
                  >
                    <CheckCircle2 className="mr-1.5 h-4 w-4" /> Publish Campaign
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
