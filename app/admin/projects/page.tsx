'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/app-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Building2, AlertTriangle, Plus, Lock, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function PostProjectUpdatePage() {
  const { currentUser, projects, addProjectUpdate } = useApp();

  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || 'p1');
  const [description, setDescription] = useState('');
  const [amountSpent, setAmountSpent] = useState('5000000');
  const [photoUrl, setPhotoUrl] = useState('');
  const [note, setNote] = useState('');

  const [warningMsg, setWarningMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!currentUser) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  // RBAC Check (Union Officer & Super Admin)
  const isAuthorized = currentUser.role === 'union_officer' || currentUser.role === 'super_admin';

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
              Project spend management is restricted to Union Officers and Super Administrators.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>Current role: <Badge variant="outline" className="font-mono">{currentUser.role}</Badge></p>
            <Button asChild className="w-full">
              <Link href="/roles">Switch Role</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const selectedProj = projects.find((p) => p.id === selectedProjectId);
  const prospectiveSpent = (selectedProj?.spentToDate || 0) + (parseFloat(amountSpent) || 0);
  const isWouldExceed = selectedProj ? prospectiveSpent > selectedProj.budget : false;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setWarningMsg('');
    setSuccessMsg('');
    setErrorMsg('');

    if (!description.trim() || !amountSpent) {
      setErrorMsg('Description and amount spent are required.');
      return;
    }

    if (isWouldExceed && !note.trim()) {
      setErrorMsg('Budget Excess Warning: Total spend will exceed project budget. You MUST add an explanation note.');
      return;
    }

    const amt = parseFloat(amountSpent) || 0;
    const res = addProjectUpdate(selectedProjectId, description.trim(), amt, photoUrl || undefined, note || undefined);

    if (res.warning) {
      setWarningMsg(res.warning);
    } else {
      setSuccessMsg('Project update posted and spend-to-date recalculated successfully!');
    }

    setDescription('');
    setNote('');
  };

  return (
    <div className="container mx-auto px-4 py-10 lg:px-8 max-w-4xl space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-1">
            <Link href="/development/projects"><ArrowLeft className="mr-1 h-4 w-4" /> Community Projects</Link>
          </Button>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Post Infrastructure Project Progress Update
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Record newly incurred expenses to automatically recalculate total spend-to-date and progress percentages.
          </p>
        </div>
        <Badge className="bg-primary text-primary-foreground px-3 py-1 text-xs self-start md:self-auto">
          Role: {currentUser.role.replace('_', ' ').toUpperCase()}
        </Badge>
      </div>

      {warningMsg && (
        <div className="flex items-start gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-300">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
          <p>{warningMsg}</p>
        </div>
      )}

      {successMsg && (
        <div className="flex items-start gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
          <p>{successMsg}</p>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600">
          <AlertTriangle className="h-5 w-5 shrink-0 text-red-500 mt-0.5" />
          <p>{errorMsg}</p>
        </div>
      )}

      <Card className="border-gold/30">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Plus className="h-5 w-5 text-primary" /> New Progress Update Entry
          </CardTitle>
          <CardDescription>Update project milestones and spend log.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="proj">Select Community Project</Label>
              <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                <SelectTrigger id="proj"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name} (Budget: NGN {p.budget.toLocaleString()})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedProj && (
              <div className="rounded-lg border border-border bg-muted/20 p-3 text-xs space-y-1">
                <p>Current Spend: <strong>NGN {selectedProj.spentToDate.toLocaleString()}</strong> of <strong>NGN {selectedProj.budget.toLocaleString()}</strong></p>
                <p>Prospective Spend with this update: <strong className={isWouldExceed ? 'text-amber-600 font-bold' : 'text-primary'}>NGN {prospectiveSpent.toLocaleString()}</strong></p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="amt">Amount Incurred in this Update (NGN)</Label>
              <Input
                id="amt"
                type="number"
                value={amountSpent}
                onChange={(e) => setAmountSpent(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="desc">Progress Milestone Description</Label>
              <Textarea
                id="desc"
                rows={3}
                placeholder="Describe work completed, materials acquired, or contractor status..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            {isWouldExceed && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 space-y-2">
                <Label htmlFor="note" className="text-xs font-bold text-amber-800 dark:text-amber-300">
                  Mandatory Overspend Note (Required when spend exceeds budget) *
                </Label>
                <Input
                  id="note"
                  placeholder="Explain why spend exceeds original budget (e.g. Additional material costs or scope expansion)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="photo">Progress Photo URL (Optional)</Label>
              <Input
                id="photo"
                placeholder="https://..."
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
              />
            </div>

            <Button type="submit" className="w-full bg-gradient-to-r from-primary to-gold font-semibold text-primary-foreground">
              Post Update & Recalculate Spend-to-Date
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
