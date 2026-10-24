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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Crown, FileEdit, CheckCircle2, XCircle, AlertCircle, Clock, Eye } from 'lucide-react';

export default function AnnouncementsWorkflowPage() {
  const { currentUser, announcements, createAnnouncement, approveAnnouncement, rejectAnnouncement } = useApp();

  const allowedRoles = ['ContentEditor', 'PalaceAdmin', 'SuperAdmin'];
  if (!currentUser || !allowedRoles.includes(currentUser.role)) {
    return <Forbidden403 requiredRole="ContentEditor, PalaceAdmin, or SuperAdmin" />;
  }

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [createdNotice, setCreatedNotice] = useState(false);

  // Reject modal state
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedAnnId, setSelectedAnnId] = useState<string | null>(null);
  const [rejectComment, setRejectComment] = useState('');

  const handleCreateDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;

    createAnnouncement(title, body, currentUser.name);
    setTitle('');
    setBody('');
    setCreatedNotice(true);
    setTimeout(() => setCreatedNotice(false), 3000);
  };

  const handleOpenReject = (id: string) => {
    setSelectedAnnId(id);
    setRejectComment('');
    setRejectModalOpen(true);
  };

  const handleConfirmReject = () => {
    if (selectedAnnId && rejectComment.trim()) {
      rejectAnnouncement(selectedAnnId, currentUser.name, rejectComment);
      setRejectModalOpen(false);
    }
  };

  const isPalaceAdmin = ['PalaceAdmin', 'SuperAdmin'].includes(currentUser.role);

  return (
    <div className="container mx-auto px-4 py-12 lg:px-8 max-w-5xl">
      <div className="mb-8">
        <Badge variant="outline" className="mb-2 border-gold/40 text-primary">
          <Crown className="mr-1.5 h-3.5 w-3.5" />
          Palace Content Workflow (US-05)
        </Badge>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Palace Announcements
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Draft official palace statements, review submissions, and publish to the public.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Editor Form */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <FileEdit className="h-5 w-5 text-primary" />
              <h2 className="font-display text-lg font-bold">Draft Announcement</h2>
            </div>

            {createdNotice && (
              <div className="mb-4 p-3 bg-green-100 text-green-800 text-xs rounded-md flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Draft created successfully! Status: Draft.
              </div>
            )}

            <form onSubmit={handleCreateDraft} className="space-y-4">
              <div>
                <Label htmlFor="ann-title">Title</Label>
                <Input
                  id="ann-title"
                  placeholder="e.g. Royal Address on Cultural Heritage"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="ann-body">Content Body</Label>
                <Textarea
                  id="ann-body"
                  placeholder="Enter full statement details..."
                  rows={6}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" className="w-full bg-primary font-semibold">
                Save Draft Announcement
              </Button>
            </form>
          </Card>
        </div>

        {/* Announcements List */}
        <div className="lg:col-span-3 space-y-4">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Eye className="h-5 w-5 text-primary" />
            Announcement Queue ({announcements.length})
          </h2>

          {announcements.map((ann) => (
            <Card key={ann.id} className="p-5 border-border/60">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold text-base">{ann.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    By {ann.author} | Created: {new Date(ann.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div>
                  {ann.status === 'published' && <Badge className="bg-green-700">Published</Badge>}
                  {ann.status === 'draft' && <Badge variant="secondary">Draft</Badge>}
                  {ann.status === 'rejected' && <Badge variant="destructive">Rejected</Badge>}
                </div>
              </div>

              <p className="text-xs leading-relaxed text-foreground/80 mt-3 bg-muted/30 p-3 rounded-md">
                {ann.body}
              </p>

              {ann.status === 'rejected' && ann.reviewerComment && (
                <div className="mt-3 p-3 bg-destructive/10 border border-destructive/20 text-destructive text-xs rounded-md flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <strong>Reviewer Feedback:</strong> {ann.reviewerComment}
                  </div>
                </div>
              )}

              {ann.publishedAt && (
                <p className="text-[11px] text-muted-foreground mt-2 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> Published at: {new Date(ann.publishedAt).toLocaleString()}
                </p>
              )}

              {/* Palace Admin Actions */}
              {isPalaceAdmin && ann.status === 'draft' && (
                <div className="mt-4 pt-3 border-t flex items-center gap-2">
                  <Button
                    onClick={() => approveAnnouncement(ann.id, currentUser.name)}
                    size="sm"
                    className="bg-green-700 hover:bg-green-800 text-white font-semibold"
                  >
                    <CheckCircle2 className="mr-1 h-4 w-4" /> Approve & Publish
                  </Button>
                  <Button
                    onClick={() => handleOpenReject(ann.id)}
                    size="sm"
                    variant="outline"
                    className="border-destructive/40 text-destructive"
                  >
                    <XCircle className="mr-1 h-4 w-4" /> Reject with Comment
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>

      {/* Reject Modal */}
      <Dialog open={rejectModalOpen} onOpenChange={setRejectModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Announcement</DialogTitle>
          </DialogHeader>
          <p className="text-xs text-muted-foreground">
            Provide feedback explaining why this announcement is rejected so the Content Editor can update it.
          </p>
          <div className="py-2">
            <Textarea
              placeholder="e.g. Please verify historical dates with palace archivist before publishing."
              value={rejectComment}
              onChange={(e) => setRejectComment(e.target.value)}
              rows={4}
              required
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmReject}
              disabled={!rejectComment.trim()}
            >
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
