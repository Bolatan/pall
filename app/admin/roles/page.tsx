'use client';

import React, { useState } from 'react';
import { useApp, UserRole } from '@/lib/app-context';
import { Forbidden403 } from '@/components/forbidden-403';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ShieldAlert, Users, CheckCircle2 } from 'lucide-react';

export default function RolesManagementPage() {
  const { currentUser, users, updateUserRole } = useApp();

  if (!currentUser || currentUser.role !== 'SuperAdmin') {
    return <Forbidden403 requiredRole="SuperAdmin" />;
  }

  const rolesList: UserRole[] = [
    'Visitor',
    'PendingMember',
    'Member',
    'UnionOfficer',
    'PalaceAdmin',
    'ContentEditor',
    'Vendor',
    'SuperAdmin',
  ];

  const [selectedRoles, setSelectedRoles] = useState<{ [userId: string]: UserRole }>({});
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const handleRoleChange = (userId: string, newRole: UserRole) => {
    setSelectedRoles((prev) => ({ ...prev, [userId]: newRole }));
  };

  const handleSaveRole = (userId: string) => {
    const newRole = selectedRoles[userId];
    if (newRole) {
      updateUserRole(userId, newRole, currentUser.name);
      setSaveSuccess(`Role for ${userId} updated to ${newRole}`);
      setTimeout(() => setSaveSuccess(null), 3000);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 lg:px-8 max-w-5xl">
      <div className="mb-8">
        <Badge variant="outline" className="mb-2 border-primary/30 text-primary">
          <ShieldAlert className="mr-1.5 h-3.5 w-3.5" />
          Super Admin Console
        </Badge>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Role-Based Access Control
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage system roles and access privileges across all users.
        </p>
      </div>

      {saveSuccess && (
        <div className="mb-6 p-3 text-xs bg-green-100 text-green-800 border border-green-300 rounded-md flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {saveSuccess}
        </div>
      )}

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Users className="h-5 w-5 text-primary" />
          <h2 className="font-display text-lg font-bold">User Accounts & Assignable Roles</h2>
        </div>

        <div className="space-y-4">
          {users.map((user) => {
            const currentSelectedRole = selectedRoles[user.id] || user.role;
            const isChanged = currentSelectedRole !== user.role;

            return (
              <div
                key={user.id}
                className="flex flex-col md:flex-row md:items-center justify-between p-4 border rounded-lg bg-card gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-base">{user.name}</span>
                    <Badge variant="secondary">{user.role}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{user.emailOrPhone}</p>
                </div>

                <div className="flex items-center gap-3">
                  <Select
                    value={currentSelectedRole}
                    onValueChange={(val) => handleRoleChange(user.id, val as UserRole)}
                  >
                    <SelectTrigger className="w-44">
                      <SelectValue placeholder="Select Role" />
                    </SelectTrigger>
                    <SelectContent>
                      {rolesList.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Button
                    onClick={() => handleSaveRole(user.id)}
                    disabled={!isChanged}
                    size="sm"
                    className="bg-primary text-primary-foreground"
                  >
                    Save Role
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
