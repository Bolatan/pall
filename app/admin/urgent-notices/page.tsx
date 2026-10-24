'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/app-context';
import { Forbidden403 } from '@/components/forbidden-403';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { AlertTriangle, Send, CheckCircle2, Megaphone, Users } from 'lucide-react';

export default function UrgentNoticesPage() {
  const { currentUser, urgentNotices, publishUrgentNotice, broadcastNotice } = useApp();

  const allowedRoles = ['PalaceAdmin', 'SuperAdmin'];
  if (!currentUser || !allowedRoles.includes(currentUser.role)) {
    return <Forbidden403 requiredRole="PalaceAdmin or SuperAdmin" />;
  }

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [broadcastResult, setBroadcastResult] = useState<{ id: string; sms: number; email: number } | null>(null);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    publishUrgentNotice(title, message);
    setTitle('');
    setMessage('');
  };

  const handleBroadcast = (noticeId: string) => {
    const res = broadcastNotice(noticeId);
    setBroadcastResult({ id: noticeId, sms: res.smsCount, email: res.emailCount });
    setTimeout(() => setBroadcastResult(null), 5000);
  };

  return (
    <div className="container mx-auto px-4 py-12 lg:px-8 max-w-5xl">
      <div className="mb-8">
        <Badge variant="outline" className="mb-2 border-destructive/40 text-destructive">
          <AlertTriangle className="mr-1.5 h-3.5 w-3.5" />
          Urgent Communication Center (US-08)
        </Badge>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Urgent Notices & Broadcasts
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Flag high-priority emergency notices as homepage banners and broadcast instant alerts to opted-in members.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Notice Creation Form */}
        <div className="lg:col-span-2">
          <Card className="p-6 border-destructive/30">
            <div className="flex items-center gap-2 mb-4 text-destructive">
              <Megaphone className="h-5 w-5" />
              <h2 className="font-display text-lg font-bold">New Urgent Notice</h2>
            </div>

            <form onSubmit={handlePublish} className="space-y-4">
              <div>
                <Label htmlFor="notice-title">Notice Title</Label>
                <Input
                  id="notice-title"
                  placeholder="e.g. URGENT: Infrastructure Repair Alert"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="notice-msg">Message Summary</Label>
                <Textarea
                  id="notice-msg"
                  placeholder="Enter details of urgent notice for homepage banner display..."
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" variant="destructive" className="w-full font-semibold">
                <AlertTriangle className="mr-2 h-4 w-4" />
                Publish Urgent Notice Banner
              </Button>
            </form>
          </Card>
        </div>

        {/* Existing Notices & Broadcast Actions */}
        <div className="lg:col-span-3 space-y-4">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Active Urgent Notices ({urgentNotices.length})
          </h2>

          {broadcastResult && (
            <div className="p-4 bg-green-100 border border-green-300 text-green-800 text-xs rounded-lg flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <strong>Broadcast Sent Successfully!</strong> Logged dispatch to <strong>{broadcastResult.sms} SMS recipients</strong> and <strong>{broadcastResult.email} Email subscribers</strong>.
              </div>
            </div>
          )}

          {urgentNotices.map((n) => (
            <Card key={n.id} className="p-5 border-destructive/30 bg-destructive/5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold text-base text-destructive">{n.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Published: {new Date(n.publishedAt).toLocaleString()}
                  </p>
                </div>
                <Badge className="bg-destructive text-destructive-foreground">Urgent Banner Active</Badge>
              </div>

              <p className="text-xs leading-relaxed text-foreground mt-3 bg-background/80 p-3 rounded-md border">
                {n.message}
              </p>

              <div className="mt-4 pt-3 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-primary" /> SMS Sent: <strong className="text-foreground">{n.smsSentCount}</strong>
                  </span>
                  <span>|</span>
                  <span>Email Sent: <strong className="text-foreground">{n.emailSentCount}</strong></span>
                </div>

                <Button
                  onClick={() => handleBroadcast(n.id)}
                  size="sm"
                  className="bg-gold text-gold-foreground font-semibold shrink-0"
                >
                  <Send className="mr-1.5 h-3.5 w-3.5" />
                  Broadcast SMS & Email
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
