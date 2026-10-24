'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/app-context';
import { Forbidden403 } from '@/components/forbidden-403';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { BookOpen, CheckCircle2, XCircle, ShieldCheck, Clock, FileAudio, Users, Lock, Globe } from 'lucide-react';

export default function HeritageApprovalsPage() {
  const { currentUser, heritageSubmissions, approveHeritageItem, rejectHeritageItem } = useApp();

  const allowedRoles = ['PalaceAdmin', 'SuperAdmin'];
  if (!currentUser || !allowedRoles.includes(currentUser.role)) {
    return <Forbidden403 requiredRole="PalaceAdmin or SuperAdmin" />;
  }

  const pendingItems = heritageSubmissions.filter((h) => h.status === 'pending_review');
  const processedItems = heritageSubmissions.filter((h) => h.status !== 'pending_review');

  // Selected visibility for approval
  const [selectedVisibility, setSelectedVisibility] = useState<{ [id: string]: 'public' | 'members' | 'restricted' }>({});

  // Reject Modal
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const handleApprove = (id: string) => {
    const visibility = selectedVisibility[id] || 'public';
    approveHeritageItem(id, visibility);
  };

  const handleOpenReject = (id: string) => {
    setSelectedItemId(id);
    setRejectReason('');
    setRejectModalOpen(true);
  };

  const handleConfirmReject = () => {
    if (selectedItemId && rejectReason.trim()) {
      rejectHeritageItem(selectedItemId, rejectReason);
      setRejectModalOpen(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 lg:px-8 max-w-5xl">
      <div className="mb-8">
        <Badge variant="outline" className="mb-2 border-gold/40 text-primary">
          <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
          Palace Heritage Custodian Console (US-12)
        </Badge>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Review Oral Recordings & Cultural Items
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review heritage submissions, verify elder consent, and set visibility access controls.
        </p>
      </div>

      {/* Pending Items Queue */}
      <div className="space-y-6">
        <h2 className="font-display text-xl font-bold flex items-center gap-2">
          <Clock className="h-5 w-5 text-amber-600" />
          Pending Submissions ({pendingItems.length})
        </h2>

        {pendingItems.length === 0 ? (
          <Card className="p-8 text-center text-muted-foreground bg-muted/20">
            No pending heritage submissions for review.
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {pendingItems.map((item) => (
              <Card key={item.id} className="p-6 border-amber-200/60 bg-amber-50/10">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-gold/20 text-gold-foreground border-gold/30">{item.type.en}</Badge>
                      <h3 className="font-display text-lg font-bold">{item.title.yo || item.title.en}</h3>
                    </div>

                    <p className="text-xs text-muted-foreground">{item.description.yo || item.description.en}</p>

                    <div className="text-xs space-y-1 bg-background/80 p-3 rounded-md border mt-2">
                      <div>Contributor: <strong>{item.contributor}</strong></div>
                      <div>Clan / Quarter: <strong>{item.clan.en}</strong></div>
                      {item.consentInfo && (
                        <div className="text-amber-800 font-medium">
                          Elder Consent: {item.consentInfo.consenterName} ({item.consentInfo.consentForm})
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions & Visibility Selector */}
                  <div className="flex flex-col sm:flex-row md:flex-col items-end gap-3 shrink-0">
                    <div className="w-full sm:w-48">
                      <span className="text-[11px] font-semibold text-muted-foreground block mb-1">Set Visibility</span>
                      <Select
                        value={selectedVisibility[item.id] || 'public'}
                        onValueChange={(val) =>
                          setSelectedVisibility((prev) => ({ ...prev, [item.id]: val as 'public' | 'members' | 'restricted' }))
                        }
                      >
                        <SelectTrigger className="text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="public">
                            <span className="flex items-center gap-1.5"><Globe className="h-3.5 w-3.5 text-green-600" /> Public Access</span>
                          </SelectItem>
                          <SelectItem value="members">
                            <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-primary" /> Members Only</span>
                          </SelectItem>
                          <SelectItem value="restricted">
                            <span className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5 text-destructive" /> Restricted</span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Button
                        onClick={() => handleApprove(item.id)}
                        className="bg-green-700 hover:bg-green-800 text-white font-semibold flex-1 sm:flex-none"
                        size="sm"
                      >
                        <CheckCircle2 className="mr-1 h-4 w-4" /> Approve
                      </Button>
                      <Button
                        onClick={() => handleOpenReject(item.id)}
                        variant="outline"
                        className="border-destructive/40 text-destructive flex-1 sm:flex-none"
                        size="sm"
                      >
                        <XCircle className="mr-1 h-4 w-4" /> Reject
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Processed items list */}
        <div className="mt-12 pt-8 border-t">
          <h2 className="font-display text-lg font-bold mb-4">Reviewed Items ({processedItems.length})</h2>
          <div className="space-y-3">
            {processedItems.map((item) => (
              <Card key={item.id} className="p-4 bg-muted/20 border-border/60">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <strong className="text-sm font-display">{item.title.yo || item.title.en}</strong> ({item.contributor})
                  </div>
                  <div className="flex items-center gap-2">
                    {item.status === 'approved' ? (
                      <Badge className="bg-green-700">Approved ({item.access})</Badge>
                    ) : (
                      <Badge variant="destructive">Rejected</Badge>
                    )}
                  </div>
                </div>
                {item.rejectionReason && (
                  <p className="text-xs text-destructive mt-1">Rejection Reason: {item.rejectionReason}</p>
                )}
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      <Dialog open={rejectModalOpen} onOpenChange={setRejectModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Heritage Submission</DialogTitle>
          </DialogHeader>
          <p className="text-xs text-muted-foreground">
            Please enter the reason for rejection. The contributor will be notified with your feedback.
          </p>
          <div className="py-2">
            <Textarea
              placeholder="e.g. Consent form document details could not be verified."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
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
              disabled={!rejectReason.trim()}
            >
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
