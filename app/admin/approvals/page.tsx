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
import { ShieldAlert, Check, X, Clock, UserCheck, ArrowLeft, Lock } from 'lucide-react';

export default function ApprovalsQueuePage() {
  const { currentUser, applications, approveApplication, rejectApplication } = useApp();

  const [rejectingAppId, setRejectingAppId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');

  if (!currentUser) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  // RBAC Check (Union Officer, Palace Admin, or Super Admin allowed)
  const isAuthorized =
    currentUser.role === 'union_officer' ||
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
              This section is restricted to Union Officers, Palace Administrators, and Super Administrators.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>
              Current role: <Badge variant="outline" className="font-mono">{currentUser.role}</Badge>
            </p>
            <p>
              Please switch to a Union Officer, Palace Admin, or Super Admin role via the top header bar to access this governance function.
            </p>
            <Button asChild className="w-full">
              <Link href="/roles">Switch Role in User Roles Hub</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const pendingApps = applications.filter((a) => a.status === 'pending');
  const processedApps = applications.filter((a) => a.status !== 'pending');

  const handleConfirmReject = () => {
    if (!rejectReason.trim()) {
      setRejectError('Please enter a clear reason for rejecting the membership application.');
      return;
    }
    if (rejectingAppId) {
      rejectApplication(rejectingAppId, rejectReason.trim());
      setRejectingAppId(null);
      setRejectReason('');
      setRejectError('');
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 lg:px-8 max-w-5xl space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="-ml-2">
              <Link href="/roles"><ArrowLeft className="mr-1 h-4 w-4" /> Governance</Link>
            </Button>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight mt-1">
            Membership Applications Queue
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Review and decide on indigene and resident applications for verified Member status.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="bg-primary text-primary-foreground px-3 py-1 text-xs">
            Role: {currentUser.role.replace('_', ' ').toUpperCase()}
          </Badge>
        </div>
      </div>

      {/* Pending Applications Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Clock className="h-5 w-5 text-amber-500" />
            Pending Applications ({pendingApps.length})
          </h2>
        </div>

        {pendingApps.length === 0 ? (
          <Card className="p-8 text-center border-dashed">
            <p className="text-muted-foreground text-sm">No pending membership applications in queue.</p>
          </Card>
        ) : (
          <div className="grid gap-4">
            {pendingApps.map((app) => (
              <Card key={app.id} className="border-gold/30 hover:border-gold/60 transition-colors">
                <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-lg">{app.name}</span>
                      <Badge variant="outline" className="bg-amber-500/10 text-amber-700 border-amber-300">
                        Pending
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Contact: <span className="font-mono text-foreground">{app.emailOrPhone}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Submitted on: {app.submittedAt}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <Button
                      onClick={() => approveApplication(app.id)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                    >
                      <Check className="mr-1.5 h-4 w-4" /> Approve
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setRejectingAppId(app.id);
                        setRejectError('');
                      }}
                      className="border-red-300 text-red-600 hover:bg-red-50"
                    >
                      <X className="mr-1.5 h-4 w-4" /> Reject
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Processed History */}
      {processedApps.length > 0 && (
        <div className="space-y-4 pt-6 border-t border-border">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-primary" />
            Decided Applications History ({processedApps.length})
          </h2>
          <div className="grid gap-3">
            {processedApps.map((app) => (
              <Card key={app.id} className="bg-muted/30">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">{app.name}</span>
                      <Badge
                        variant="outline"
                        className={
                          app.status === 'approved'
                            ? 'bg-emerald-500/10 text-emerald-700 border-emerald-300'
                            : 'bg-red-500/10 text-red-700 border-red-300'
                        }
                      >
                        {app.status.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{app.emailOrPhone}</p>
                    {app.rejectionReason && (
                      <p className="text-xs text-red-600 dark:text-red-400 font-medium pt-1">
                        Rejection reason: "{app.rejectionReason}"
                      </p>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{app.submittedAt}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Rejection Modal Dialog */}
      <Dialog open={!!rejectingAppId} onOpenChange={(open) => !open && setRejectingAppId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <ShieldAlert className="h-5 w-5" /> Reject Membership Application
            </DialogTitle>
            <DialogDescription>
              You must provide a mandatory reason for rejecting this application. The applicant will be notified with your feedback.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <Label htmlFor="reason">Reason for Rejection</Label>
            <Input
              id="reason"
              placeholder="e.g. Could not verify indigeneity or quarter residence details."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
            {rejectError && <p className="text-xs text-red-500 font-medium">{rejectError}</p>}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setRejectingAppId(null)}>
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
