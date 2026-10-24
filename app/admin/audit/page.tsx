'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/app-context';
import { Forbidden403 } from '@/components/forbidden-403';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { History, Search, Filter, Shield, Lock } from 'lucide-react';

export default function AuditLogPage() {
  const { currentUser, auditLogs } = useApp();

  if (!currentUser || currentUser.role !== 'SuperAdmin') {
    return <Forbidden403 requiredRole="SuperAdmin" />;
  }

  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  const filteredLogs = auditLogs.filter((log) => {
    const matchesSearch =
      log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAction = actionFilter ? log.action === actionFilter : true;

    return matchesSearch && matchesAction;
  });

  const uniqueActions = Array.from(new Set(auditLogs.map((l) => l.action)));

  return (
    <div className="container mx-auto px-4 py-12 lg:px-8 max-w-6xl">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Badge variant="outline" className="mb-2 border-primary/30 text-primary">
            <History className="mr-1.5 h-3.5 w-3.5" />
            Audit & Compliance
          </Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl flex items-center gap-2">
            System Audit Log
            <Lock className="h-5 w-5 text-muted-foreground" />
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Complete, immutable trail of administrative actions and security decisions. Entries cannot be modified or removed.
          </p>
        </div>
      </div>

      <Card className="p-6">
        <div className="flex flex-col md:flex-row items-center gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Filter by user, action, or details..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <select
              className="border rounded-md px-3 py-2 text-xs bg-background"
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
            >
              <option value="">All Action Types</option>
              {uniqueActions.map((act) => (
                <option key={act} value={act}>
                  {act}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-40">Timestamp</TableHead>
                <TableHead className="w-44">User (Who)</TableHead>
                <TableHead className="w-48">Action (What)</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    No matching audit log records found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-xs">{log.userName}</div>
                      <Badge variant="outline" className="text-[10px] py-0 px-1 font-normal text-muted-foreground">
                        {log.userRole}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-secondary text-secondary-foreground text-xs">{log.action}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{log.details}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
