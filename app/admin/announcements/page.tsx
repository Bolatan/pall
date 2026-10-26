'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/app-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { FileText, Send, CheckCircle2, XCircle, AlertCircle, Plus, Lock, ArrowLeft } from 'lucide-react';

export default function AnnouncementsManagementPage() {
  const {
    currentUser,
    announcements,
    createAnnouncement,
    submitAnnouncementForReview,
    approveAnnouncement,
    rejectAnnouncement,
  } = useApp();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [formError, setFormError] = useState('');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectComment, setRejectComment] = useState('');

  if (!currentUser) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  // RBAC Check (Content Editor, Palace Admin, Super Admin allowed)
  const isAuthorized =
    currentUser.role === 'content_editor' ||
    currentUser.role === 'palace_admin' ||
    currentUser.role === 'super_admin';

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
              This section is restricted to Content Editors, Palace Administrators, and Super Administrators.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>Current role: <Badge variant="outline" className="font-mono">{currentUser.role}</Badge></p>
            <p>Please switch to Content Editor, Palace Admin, or Super Admin role in the top header bar to test announcement publishing.</p>
            <Button asChild className="w-full">
              <Link href="/roles">Switch Role</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleCreateDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setFormError('Both announcement title and content are required.');
      return;
    }
    createAnnouncement(title.trim(), content.trim());
    setTitle('');
    setContent('');
    setFormError('');
  };

  const handleConfirmReject = () => {
    if (!rejectComment.trim()) {
      return;
    }
    if (rejectingId) {
      rejectAnnouncement(rejectingId, rejectComment.trim());
      setRejectingId(null);
      setRejectComment('');
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 lg:px-8 max-w-5xl space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-1">
            <Link href="/roles"><ArrowLeft className="mr-1 h-4 w-4" /> User Roles</Link>
          </Button>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Palace Announcements Editorial Desk
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Draft official statements, submit for Palace Admin approval, and publish with timestamps.
          </p>
        </div>
        <Badge className="bg-primary text-primary-foreground px-3 py-1 text-xs self-start md:self-auto">
          Role: {currentUser.role.replace('_', ' ').toUpperCase()}
        </Badge>
      </div>

      {/* Draft Form for Content Editors */}
      <Card className="border-gold/30">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Plus className="h-5 w-5 text-primary" /> Create New Announcement (Draft)
          </CardTitle>
          <CardDescription>
            Saved announcements remain in Draft status and are strictly hidden from the public until approved.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateDraft} className="space-y-4">
            {formError && (
              <p className="text-xs text-red-500 font-medium">{formError}</p>
            )}
            <div className="space-y-2">
              <Label htmlFor="title">Announcement Title</Label>
              <Input
                id="title"
                placeholder="e.g. Official Statement on Palace Courtyard Restoration"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">Announcement Details / Content</Label>
              <Textarea
                id="content"
                rows={4}
                placeholder="Type full official release text here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>
            <Button type="submit" className="bg-gradient-to-r from-primary to-gold font-semibold">
              Save Draft Announcement
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Announcements Listing */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" /> Editorial Workflow Queue ({announcements.length})
        </h2>

        <div className="grid gap-4">
          {announcements.map((ann) => (
            <Card key={ann.id} className="p-5 border-border">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-lg">{ann.title}</span>
                    <Badge
                      variant="outline"
                      className={
                        ann.status === 'published'
                          ? 'bg-emerald-500/10 text-emerald-700 border-emerald-300'
                          : ann.status === 'pending_review'
                          ? 'bg-amber-500/10 text-amber-700 border-amber-300'
                          : ann.status === 'rejected'
                          ? 'bg-red-500/10 text-red-700 border-red-300'
                          : 'bg-slate-500/10 text-slate-700 border-slate-300'
                      }
                    >
                      {ann.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-sm text-foreground/80 leading-relaxed">{ann.content}</p>
                  <p className="text-xs text-muted-foreground">
                    Author: <strong>{ann.author}</strong> {ann.publishedAt && `• Published at: ${ann.publishedAt}`}
                  </p>

                  {/* Show Reviewer Comments if Rejected */}
                  {ann.status === 'rejected' && ann.reviewerComment && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-400 flex items-start gap-2 mt-2">
                      <AlertCircle className="h-4 w-4 shrink-0 text-red-500 mt-0.5" />
                      <div>
                        <strong className="block font-semibold">Reviewer Comment:</strong>
                        <p>{ann.reviewerComment}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions depending on role & status */}
                <div className="flex items-center gap-2 shrink-0">
                  {ann.status === 'draft' && (
                    <Button
                      size="sm"
                      onClick={() => submitAnnouncementForReview(ann.id)}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <Send className="mr-1.5 h-3.5 w-3.5" /> Submit for Review
                    </Button>
                  )}

                  {ann.status === 'pending_review' && (currentUser.role === 'palace_admin' || currentUser.role === 'super_admin') && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => approveAnnouncement(ann.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" /> Approve & Publish
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setRejectingId(ann.id)}
                        className="border-red-300 text-red-600 hover:bg-red-50"
                      >
                        <XCircle className="mr-1.5 h-3.5 w-3.5" /> Reject
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Reject Modal */}
      <Dialog open={!!rejectingId} onOpenChange={(open) => !open && setRejectingId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-red-600">Reject Announcement</DialogTitle>
            <DialogDescription>
              Provide reviewer feedback so the Content Editor knows what adjustments are required.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <Label htmlFor="comment">Reviewer Comment</Label>
            <Textarea
              id="comment"
              rows={3}
              placeholder="e.g. Please verify palace historical date before publishing."
              value={rejectComment}
              onChange={(e) => setRejectComment(e.target.value)}
            />
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setRejectingId(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmReject}>
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
