'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/app-context';
import { Forbidden403 } from '@/components/forbidden-403';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { HandHeart, Target, CheckCircle2, Clock, Plus, Globe } from 'lucide-react';

export default function CampaignAdminPage() {
  const { currentUser, campaigns, createCampaign, publishCampaign, closeCampaign } = useApp();

  const allowedRoles = ['UnionOfficer', 'SuperAdmin'];
  if (!currentUser || !allowedRoles.includes(currentUser.role)) {
    return <Forbidden403 requiredRole="UnionOfficer or SuperAdmin" />;
  }

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetAmount, setTargetAmount] = useState('10000000');
  const [currency, setCurrency] = useState<'NGN' | 'USD' | 'GBP' | 'EUR'>('NGN');
  const [deadline, setDeadline] = useState('2026-12-31');
  const [createdMsg, setCreatedMsg] = useState(false);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    createCampaign({
      title,
      description,
      targetAmount: Number(targetAmount),
      currency,
      deadline,
    });

    setTitle('');
    setDescription('');
    setCreatedMsg(true);
    setTimeout(() => setCreatedMsg(false), 3000);
  };

  return (
    <div className="container mx-auto px-4 py-12 lg:px-8 max-w-5xl">
      <div className="mb-8">
        <Badge variant="outline" className="mb-2 border-gold/40 text-primary">
          <HandHeart className="mr-1.5 h-3.5 w-3.5" />
          Union Fundraising Console (US-15)
        </Badge>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Campaign Management
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create levies and fundraising campaigns, set target goals, and control publication status.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Create Campaign Form */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Plus className="h-5 w-5 text-primary" />
              <h2 className="font-display text-lg font-bold">New Campaign Draft</h2>
            </div>

            {createdMsg && (
              <div className="mb-4 p-3 bg-green-100 text-green-800 text-xs rounded-md flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Campaign created in Draft state!
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <Label htmlFor="cmp-title">Campaign Title</Label>
                <Input
                  id="cmp-title"
                  placeholder="e.g. Iremo Quarter Health Centre Fund"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="cmp-desc">Description</Label>
                <Textarea
                  id="cmp-desc"
                  placeholder="Details and goal of campaign..."
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="cmp-currency">Currency</Label>
                  <Select value={currency} onValueChange={(v) => setCurrency(v as any)}>
                    <SelectTrigger id="cmp-currency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NGN">NGN (₦)</SelectItem>
                      <SelectItem value="USD">USD ($)</SelectItem>
                      <SelectItem value="GBP">GBP (£)</SelectItem>
                      <SelectItem value="EUR">EUR (€)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="cmp-target">Target Amount</Label>
                  <Input
                    id="cmp-target"
                    type="number"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="cmp-deadline">Deadline Date</Label>
                <Input
                  id="cmp-deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" className="w-full bg-primary font-semibold">
                Save Campaign as Draft
              </Button>
            </form>
          </Card>
        </div>

        {/* Campaign List */}
        <div className="lg:col-span-3 space-y-4">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            All Campaigns ({campaigns.length})
          </h2>

          {campaigns.map((cmp) => (
            <Card key={cmp.id} className="p-5 border-border/60">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold text-base">{cmp.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Target: {cmp.currency} {cmp.targetAmount.toLocaleString()} | Deadline: {cmp.deadline}
                  </p>
                </div>

                <div>
                  {cmp.status === 'published' && <Badge className="bg-green-700">Published</Badge>}
                  {cmp.status === 'draft' && <Badge variant="secondary">Draft</Badge>}
                  {cmp.status === 'closed' && <Badge variant="outline">Closed</Badge>}
                </div>
              </div>

              <p className="text-xs text-muted-foreground mt-2">{cmp.description}</p>

              <div className="mt-4 pt-3 border-t flex items-center justify-between">
                <span className="text-xs font-semibold">
                  Raised: {cmp.currency} {cmp.raisedAmount.toLocaleString()}
                </span>

                <div className="flex items-center gap-2">
                  {cmp.status === 'draft' && (
                    <Button
                      onClick={() => publishCampaign(cmp.id)}
                      size="sm"
                      className="bg-green-700 hover:bg-green-800 text-white font-semibold"
                    >
                      Publish Campaign
                    </Button>
                  )}
                  {cmp.status === 'published' && (
                    <Button
                      onClick={() => closeCampaign(cmp.id)}
                      size="sm"
                      variant="outline"
                      className="border-destructive/40 text-destructive"
                    >
                      Close Campaign
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
