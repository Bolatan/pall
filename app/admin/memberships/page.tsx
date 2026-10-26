'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
import { UserPublic, AuditLog } from '@/lib/auth/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ShieldAlert, ShieldCheck, CheckCircle2, XCircle, FileText, RefreshCw, Lock, UserCheck } from 'lucide-react';

export default function AdminMembershipsPage() {
  const router = useRouter();
  const { user, getAuthHeader, isLoading } = useAuth();

  const [pendingApps, setPendingApps] = useState<UserPublic[]>([]);
  const [allUsers, setAllUsers] = useState<UserPublic[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loadingApps, setLoadingApps] = useState(true);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);

  const fetchApplications = useCallback(async () => {
    setLoadingApps(true);
    try {
      const res = await fetch('/api/admin/memberships', {
        headers: getAuthHeader(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch membership applications');

      setPendingApps(data.pending || []);
      setAllUsers(data.allUsers || []);
    } catch (err: any) {
      setError(err.message || 'Access error');
    } finally {
      setLoadingApps(false);
    }
  }, [getAuthHeader]);

  const fetchAuditLogs = useCallback(async () => {
    setLoadingLogs(true);
    try {
      const res = await fetch('/api/admin/audit-logs', {
        headers: getAuthHeader(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch audit logs');

      setAuditLogs(data.auditLogs || []);
    } catch (err: any) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoadingLogs(false);
    }
  }, [getAuthHeader]);

  useEffect(() => {
    if (!isLoading && user) {
      if (user.role === 'UNION_OFFICER' || user.role === 'PALACE_ADMIN') {
        fetchApplications();
        fetchAuditLogs();
      }
    }
  }, [user, isLoading, fetchApplications, fetchAuditLogs]);

  if (isLoading) {
    return (
      <div className="container mx-auto flex min-h-[50vh] items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm font-medium text-muted-foreground">Verifying admin access credentials...</p>
        </div>
      </div>
    );
  }

  // Role-Based Access Control Guard (FR-AUTH-04)
  if (!user || (user.role !== 'UNION_OFFICER' && user.role !== 'PALACE_ADMIN')) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-16">
        <Card className="border-destructive/40 shadow-xl">
          <CardHeader className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <Lock className="h-6 w-6" />
            </div>
            <CardTitle className="font-display text-2xl font-bold text-destructive">
              Access Denied (RBAC Protected Route)
            </CardTitle>
            <CardDescription className="text-sm">
              Role-Based Access Control (FR-AUTH-04) restricts access to Union Officers and Palace Admins only.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-xs text-muted-foreground">
              Your current account (<strong>{user?.name || 'Guest'}</strong>) holds the role:{' '}
              <Badge variant="outline">{user?.role || 'UNAUTHENTICATED'}</Badge>.
            </p>
            <div className="flex justify-center gap-3">
              <Button variant="outline" onClick={() => router.push('/login')}>
                Switch Account
              </Button>
              <Button onClick={() => router.push('/dashboard')}>Return to Dashboard</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleUpdateStatus = async (targetUserId: string, action: 'APPROVED' | 'REJECTED') => {
    setActionInProgress(targetUserId);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/admin/memberships', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ targetUserId, action }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update membership status');

      setSuccessMsg(`Membership application for ${data.user.name} successfully ${action.toLowerCase()}.`);
      fetchApplications();
      fetchAuditLogs();
    } catch (err: any) {
      setError(err.message || 'Action failed');
    } finally {
      setActionInProgress(null);
    }
  };

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between border-b pb-6">
        <div>
          <div className="flex items-center gap-2">
            <Badge className="bg-amber-600 hover:bg-amber-700 text-white">{user.role}</Badge>
            <span className="text-xs font-semibold text-muted-foreground">Role-Based Admin Console</span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight mt-1">
            Membership Approvals & Audit Log
          </h1>
          <p className="text-sm text-muted-foreground">
            Enforce membership application review (FR-AUTH-05) and inspect immutable audit trail (FR-AUTH-07).
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            fetchApplications();
            fetchAuditLogs();
          }}
          className="self-start md:self-auto border-gold/30"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh Data
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>Admin Error</AlertTitle>
          <AlertDescription className="text-sm">{error}</AlertDescription>
        </Alert>
      )}

      {successMsg && (
        <Alert className="border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <AlertTitle>Action Recorded</AlertTitle>
          <AlertDescription className="text-sm">{successMsg}</AlertDescription>
        </Alert>
      )}

      {/* Tabs */}
      <Tabs defaultValue="pending" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 max-w-md bg-muted">
          <TabsTrigger value="pending" className="flex items-center gap-2 text-xs font-medium">
            <UserCheck className="h-4 w-4" />
            Pending ({pendingApps.length})
          </TabsTrigger>
          <TabsTrigger value="all" className="flex items-center gap-2 text-xs font-medium">
            <ShieldCheck className="h-4 w-4" />
            All Members ({allUsers.length})
          </TabsTrigger>
          <TabsTrigger value="audit" className="flex items-center gap-2 text-xs font-medium">
            <FileText className="h-4 w-4" />
            Audit Log ({auditLogs.length})
          </TabsTrigger>
        </TabsList>

        {/* Pending Applications Tab */}
        <TabsContent value="pending" className="space-y-4">
          <Card className="border-gold/20 shadow-md">
            <CardHeader>
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-primary" />
                Pending Membership Applications (FR-AUTH-05)
              </CardTitle>
              <CardDescription>
                Membership applications require approval by a Union Officer or Palace Admin before full rights are granted.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingApps ? (
                <div className="py-8 text-center text-sm text-muted-foreground">Loading pending applications...</div>
              ) : pendingApps.length === 0 ? (
                <div className="py-12 text-center rounded-lg border border-dashed p-6">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600 mb-2" />
                  <p className="text-base font-semibold">No Pending Membership Applications</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    All submitted membership applications have been reviewed and processed.
                  </p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Applicant Name</TableHead>
                        <TableHead>Contact (Email / Phone)</TableHead>
                        <TableHead>Quarter / Clan</TableHead>
                        <TableHead>Registered Date</TableHead>
                        <TableHead>Account Active?</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingApps.map((app) => (
                        <TableRow key={app.id}>
                          <TableCell className="font-semibold">{app.name}</TableCell>
                          <TableCell className="text-xs">{app.email || app.phone}</TableCell>
                          <TableCell>{app.quarter || 'N/A'}</TableCell>
                          <TableCell className="text-xs">{new Date(app.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell>
                            {app.isActive ? (
                              <Badge variant="outline" className="border-emerald-500 text-emerald-700 bg-emerald-50 text-[10px]">
                                Active (OTP Verified)
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="border-amber-500 text-amber-700 bg-amber-50 text-[10px]">
                                Pending OTP
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right space-x-2">
                            <Button
                              size="sm"
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
                              disabled={actionInProgress === app.id}
                              onClick={() => handleUpdateStatus(app.id, 'APPROVED')}
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-destructive/50 text-destructive hover:bg-destructive/10 text-xs"
                              disabled={actionInProgress === app.id}
                              onClick={() => handleUpdateStatus(app.id, 'REJECTED')}
                            >
                              Reject
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* All Users Directory Tab */}
        <TabsContent value="all" className="space-y-4">
          <Card className="border-gold/20 shadow-md">
            <CardHeader>
              <CardTitle className="text-xl font-bold">User Directory</CardTitle>
              <CardDescription>Overview of all accounts registered on the Ile-Ife platform.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email / Phone</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>OTP Active</TableHead>
                      <TableHead>Membership Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allUsers.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-semibold">{u.name}</TableCell>
                        <TableCell className="text-xs">{u.email || u.phone}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono text-[10px]">
                            {u.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {u.isActive ? (
                            <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Active
                            </span>
                          ) : (
                            <span className="text-xs text-amber-600 font-medium flex items-center gap-1">
                              <XCircle className="h-3.5 w-3.5" /> Inactive
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              u.membershipStatus === 'APPROVED'
                                ? 'bg-emerald-600'
                                : u.membershipStatus === 'PENDING'
                                ? 'bg-amber-600'
                                : 'bg-red-600'
                            }
                          >
                            {u.membershipStatus}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Immutable Audit Logs Tab */}
        <TabsContent value="audit" className="space-y-4">
          <Card className="border-gold/20 shadow-md">
            <CardHeader>
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Immutable Audit Trail (FR-AUTH-07)
              </CardTitle>
              <CardDescription>
                All administrative and financial actions are written to an immutable append-only audit log for full compliance and governance.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingLogs ? (
                <div className="py-8 text-center text-sm text-muted-foreground">Loading audit records...</div>
              ) : auditLogs.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">No audit log entries recorded.</div>
              ) : (
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Actor (Role)</TableHead>
                        <TableHead>Action</TableHead>
                        <TableHead>Target ID</TableHead>
                        <TableHead>Metadata / Details</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {auditLogs.map((log) => (
                        <TableRow key={log.id}>
                          <TableCell className="font-mono text-xs whitespace-nowrap">
                            {new Date(log.timestamp).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-[10px]">
                              {log.category}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs">
                            <span className="font-semibold">{log.actorName}</span>{' '}
                            <span className="text-muted-foreground">({log.actorRole})</span>
                          </TableCell>
                          <TableCell className="font-mono text-xs text-primary font-semibold">
                            {log.action}
                          </TableCell>
                          <TableCell className="font-mono text-[11px] text-muted-foreground">
                            {log.targetId || '-'}
                          </TableCell>
                          <TableCell className="font-mono text-[11px] text-muted-foreground max-w-xs truncate">
                            {JSON.stringify(log.details)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
