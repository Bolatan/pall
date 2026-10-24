'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/app-context';
import { Forbidden403 } from '@/components/forbidden-403';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { UserCheck, CheckCircle2, XCircle, Clock, ShieldCheck, Search } from 'lucide-react';

export default function ApprovalsPage() {
  const { currentUser, users, approveMemberApplication, rejectMemberApplication } = useApp();

  // Role check
  const allowedRoles = ['UnionOfficer', 'PalaceAdmin', 'SuperAdmin'];
  if (!currentUser || !allowedRoles.includes(currentUser.role)) {
    return <Forbidden403 requiredRole="UnionOfficer, PalaceAdmin, or SuperAdmin" />;
  }

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const pendingUsers = users.filter(
    (u) =>
      u.membershipStatus === 'pending_approval' &&
      (u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.emailOrPhone.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  const processedUsers = users.filter(
    (u) => u.membershipStatus !== 'pending_approval',
  );

  const handleApprove = (userId: string) => {
    approveMemberApplication(userId, currentUser.name);
  };

  const handleOpenReject = (userId: string) => {
    setSelectedUserId(userId);
    setRejectReason('');
    setRejectModalOpen(true);
  };

  const handleConfirmReject = () => {
    if (selectedUserId && rejectReason.trim()) {
      rejectMemberApplication(selectedUserId, currentUser.name, rejectReason);
      setRejectModalOpen(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 lg:px-8 max-w-5xl">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Badge variant="outline" className="mb-2 border-gold/40 text-primary">
            <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
            Union Officer Portal
          </Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Membership Application Approvals
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review applicant details and confirm indigene or resident membership eligibility.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search applicants..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Pending Applications List */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <Clock className="h-5 w-5 text-amber-600" />
            Pending Queue ({pendingUsers.length})
          </h2>
        </div>

        {pendingUsers.length === 0 ? (
          <Card className="p-8 text-center text-muted-foreground bg-muted/20">
            No pending membership applications at this time.
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {pendingUsers.map((user) => (
              <Card key={user.id} className="p-6 border-amber-200/60 bg-amber-50/10 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-bold">{user.name}</h3>
                      <Badge variant="outline" className="border-amber-500 text-amber-700 bg-amber-50">
                        Pending Review
                      </Badge>
                      {user.isVerified ? (
                        <Badge variant="outline" className="border-green-600 text-green-700 bg-green-50">
                          Email Verified
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="border-stone-400 text-stone-600">
                          Unverified Email
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Contact: <strong className="text-foreground">{user.emailOrPhone}</strong> | Current Role: {user.role}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      onClick={() => handleApprove(user.id)}
                      className="bg-green-700 hover:bg-green-800 text-white font-semibold"
                      size="sm"
                    >
                      <CheckCircle2 className="mr-1.5 h-4 w-4" />
                      Approve Member
                    </Button>
                    <Button
                      onClick={() => handleOpenReject(user.id)}
                      variant="outline"
                      className="border-destructive/40 text-destructive hover:bg-destructive/10"
                      size="sm"
                    >
                      <XCircle className="mr-1.5 h-4 w-4" />
                      Reject
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Decisions History */}
        <div className="mt-12 pt-8 border-t">
          <h2 className="font-display text-xl font-bold mb-4">Processed Applications ({processedUsers.length})</h2>
          <div className="space-y-3">
            {processedUsers.map((u) => (
              <Card key={u.id} className="p-4 bg-muted/20 border-border/60">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <strong className="text-sm font-display text-foreground">{u.name}</strong> ({u.emailOrPhone})
                  </div>
                  <div className="flex items-center gap-2">
                    {u.membershipStatus === 'approved' ? (
                      <Badge className="bg-green-700">Approved as Member</Badge>
                    ) : (
                      <Badge variant="destructive">Rejected</Badge>
                    )}
                  </div>
                </div>
                {u.rejectionReason && (
                  <p className="text-xs text-destructive mt-1">Rejection Reason: {u.rejectionReason}</p>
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
            <DialogTitle>Reject Membership Application</DialogTitle>
          </DialogHeader>
          <p className="text-xs text-muted-foreground">
            Please specify the reason for rejecting this application. The applicant will be notified with your explanation.
          </p>
          <div className="space-y-2 py-2">
            <Textarea
              placeholder="e.g. Could not verify indigeneity or residency documentation."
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
