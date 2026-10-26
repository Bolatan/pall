'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/app-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { BookOpen, CheckCircle2, XCircle, ShieldCheck, Lock, ArrowLeft } from 'lucide-react';

export default function HeritageApprovalsPage() {
  const { currentUser, heritageSubmissions, approveHeritageSubmission, rejectHeritageSubmission } = useApp();

  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [selectedVisibility, setSelectedVisibility] = useState<'public' | 'members' | 'restricted'>('public');

  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  if (!currentUser) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  // RBAC Check (Palace Admin & Super Admin)
  const isAuthorized = currentUser.role === 'palace_admin' || currentUser.role === 'super_admin';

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
              Cultural heritage approval is restricted to Palace Administrators and Super Administrators.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>Current role: <Badge variant="outline" className="font-mono">{currentUser.role}</Badge></p>
            <p>Please switch to Palace Admin or Super Admin role in the top bar to review submissions.</p>
            <Button asChild className="w-full">
              <Link href="/roles">Switch Role</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleConfirmApprove = () => {
    if (approvingId) {
      approveHeritageSubmission(approvingId, selectedVisibility);
      setApprovingId(null);
    }
  };

  const handleConfirmReject = () => {
    if (rejectingId && rejectReason.trim()) {
      rejectHeritageSubmission(rejectingId, rejectReason.trim());
      setRejectingId(null);
      setRejectReason('');
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 lg:px-8 max-w-5xl space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-1">
            <Link href="/heritage"><ArrowLeft className="mr-1 h-4 w-4" /> Heritage Vault</Link>
          </Button>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Oral Heritage Submissions Moderation Queue
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Review submitted elder oral recordings, verify consent protocols, and assign appropriate access visibility.
          </p>
        </div>
        <Badge className="bg-primary text-primary-foreground px-3 py-1 text-xs self-start md:self-auto">
          Role: {currentUser.role.replace('_', ' ').toUpperCase()}
        </Badge>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" /> Submissions Queue ({heritageSubmissions.length})
        </h2>

        {heritageSubmissions.length === 0 ? (
          <Card className="p-8 text-center border-dashed">
            <p className="text-muted-foreground text-sm">No submissions in queue. Submit a recording to test moderation!</p>
            <Button asChild variant="outline" className="mt-4">
              <Link href="/heritage/submit">Submit Test Recording</Link>
            </Button>
          </Card>
        ) : (
          <div className="grid gap-4">
            {heritageSubmissions.map((item) => (
              <Card key={item.id} className="p-5 border-border space-y-4">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-lg">{item.title}</span>
                      <Badge variant="outline" className="bg-gold/15 text-primary">
                        {item.type}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={
                          item.status === 'approved'
                            ? 'bg-emerald-500/10 text-emerald-700 border-emerald-300'
                            : item.status === 'rejected'
                            ? 'bg-red-500/10 text-red-700 border-red-300'
                            : 'bg-amber-500/10 text-amber-700 border-amber-300'
                        }
                      >
                        {item.status.replace('_', ' ').toUpperCase()}
                      </Badge>
                      {item.visibility && (
                        <Badge className="bg-primary/20 text-primary uppercase text-[10px]">
                          Visibility: {item.visibility}
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm text-foreground/80 leading-relaxed">{item.description}</p>

                    <div className="rounded-md border border-gold/30 bg-gold/5 p-3 text-xs space-y-1">
                      <p><strong>Consent Provided By:</strong> {item.consentGivenBy}</p>
                      <p><strong>Consent Recording Form:</strong> {item.consentForm}</p>
                      <p><strong>Contributor:</strong> {item.contributor} ({item.submittedAt})</p>
                    </div>

                    {item.rejectionReason && (
                      <p className="text-xs text-red-600 font-medium">Rejection Reason: "{item.rejectionReason}"</p>
                    )}
                  </div>

                  {item.status === 'pending_review' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        onClick={() => setApprovingId(item.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" /> Approve & Set Access
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setRejectingId(item.id)}
                        className="border-red-300 text-red-600 hover:bg-red-50"
                      >
                        <XCircle className="mr-1.5 h-3.5 w-3.5" /> Reject
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Approval & Visibility Dialog */}
      <Dialog open={!!approvingId} onOpenChange={(open) => !open && setApprovingId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emerald-600">
              <ShieldCheck className="h-5 w-5" /> Approve Submission & Set Access
            </DialogTitle>
            <DialogDescription>
              Select the visibility level for this cultural heritage submission.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <Label>Visibility Classification</Label>
            <div className="grid gap-2">
              <div
                className={`p-3 rounded-lg border cursor-pointer ${
                  selectedVisibility === 'public' ? 'border-primary bg-primary/5 font-semibold' : 'border-border'
                }`}
                onClick={() => setSelectedVisibility('public')}
              >
                <p className="text-sm font-bold">Public</p>
                <p className="text-xs text-muted-foreground">Accessible to all visitors, tourists, and researchers.</p>
              </div>

              <div
                className={`p-3 rounded-lg border cursor-pointer ${
                  selectedVisibility === 'members' ? 'border-primary bg-primary/5 font-semibold' : 'border-border'
                }`}
                onClick={() => setSelectedVisibility('members')}
              >
                <p className="text-sm font-bold">Members Only</p>
                <p className="text-xs text-muted-foreground">Restricted to verified registered members of the platform.</p>
              </div>

              <div
                className={`p-3 rounded-lg border cursor-pointer ${
                  selectedVisibility === 'restricted' ? 'border-primary bg-primary/5 font-semibold' : 'border-border'
                }`}
                onClick={() => setSelectedVisibility('restricted')}
              >
                <p className="text-sm font-bold">Restricted</p>
                <p className="text-xs text-muted-foreground">High cultural sensitivity. Access restricted to authorized chiefs and admins.</p>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setApprovingId(null)}>
              Cancel
            </Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleConfirmApprove}>
              Confirm Approval
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rejection Dialog */}
      <Dialog open={!!rejectingId} onOpenChange={(open) => !open && setRejectingId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-red-600">Reject Heritage Submission</DialogTitle>
            <DialogDescription>
              Provide feedback for the contributor explaining why the submission was rejected.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <Label htmlFor="rejReason">Reason for Rejection</Label>
            <Input
              id="rejReason"
              placeholder="e.g. Consent form document could not be validated."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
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
