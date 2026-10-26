'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/app-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Mic, CheckCircle2, AlertCircle, ArrowLeft, ShieldCheck, Lock } from 'lucide-react';

export default function SubmitHeritagePage() {
  const { currentUser, submitHeritageRecording } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('Oriki');
  const [consentGivenBy, setConsentGivenBy] = useState('');
  const [consentForm, setConsentForm] = useState('Signed Oral Rights Agreement');
  const [mediaUrl, setMediaUrl] = useState('');

  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!currentUser) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  // Members only can submit
  if (currentUser.role === 'visitor') {
    return (
      <div className="container mx-auto px-4 py-16 text-center max-w-lg">
        <Card className="border-amber-500/30">
          <CardHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600">
              <Lock className="h-6 w-6" />
            </div>
            <CardTitle className="text-xl font-bold">Member Access Required</CardTitle>
            <CardDescription>
              Oral recording submissions are restricted to verified Members of the Ile-Ife community.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">Please register or log in with an approved Member account to upload elder oral traditions.</p>
            <Button asChild className="w-full bg-gradient-to-r from-primary to-gold">
              <Link href="/register">Register Member Account</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !description.trim()) {
      setError('Title and description are required.');
      return;
    }

    if (!consentGivenBy.trim() || !consentForm.trim()) {
      setError('Submission Blocked: Consent details (who gave consent and form of consent) are mandatory under cultural protection rules.');
      return;
    }

    const res = submitHeritageRecording({
      title,
      description,
      type,
      consentGivenBy,
      consentForm,
      mediaUrl: mediaUrl || 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    });

    if (!res.success) {
      setError(res.message || 'Submission failed.');
      return;
    }

    setSubmitted(true);
  };

  return (
    <div className="container mx-auto px-4 py-10 lg:px-8 max-w-2xl">
      <Card className="border-gold/30 shadow-lg">
        <CardHeader>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2 w-fit">
            <Link href="/heritage"><ArrowLeft className="mr-1 h-4 w-4" /> Heritage Archive</Link>
          </Button>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Mic className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold font-display">Submit Elder Recording</CardTitle>
              <CardDescription>Preserve oral knowledge, oríkì, proverbs, and historical narratives of Ile-Ife.</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {submitted ? (
            <div className="text-center py-8 space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="text-xl font-bold">Submission Received!</h2>
              <Badge variant="outline" className="bg-amber-500/10 text-amber-700 border-amber-300">
                Status: Pending Palace Admin Review
              </Badge>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Thank you for contributing to the digital preservation of Yoruba oral heritage. Your submission will be reviewed by Palace Admins before publication.
              </p>
              <div className="pt-4 flex justify-center gap-3">
                <Button asChild variant="outline">
                  <Link href="/heritage">Back to Heritage Archive</Link>
                </Button>
                <Button asChild className="bg-gradient-to-r from-primary to-gold">
                  <Link href="/admin/heritage">Review Queue (Admin)</Link>
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600">
                  <AlertCircle className="h-5 w-5 shrink-0 text-red-500 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="title">Recording Title (e.g. Oriki or Historical Narrative)</Label>
                <Input
                  id="title"
                  placeholder="e.g. Ancient Chant of Oduduwa Lineage"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Heritage Type</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Oriki">Oriki (Praise Poetry)</SelectItem>
                    <SelectItem value="Proverb">Proverb (Owe)</SelectItem>
                    <SelectItem value="Story">Oral History Story</SelectItem>
                    <SelectItem value="Festival">Festival Tradition</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="desc">Full Description / Transcript Summary</Label>
                <Textarea
                  id="desc"
                  rows={4}
                  placeholder="Provide context, translation notes, or tone mark explanations..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              {/* MANDATORY CONSENT DETAILS SECTION */}
              <div className="rounded-lg border border-gold/40 bg-gold/5 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  <span className="font-bold text-sm">Mandatory Consent & Rights Information</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Cultural protection rules require recording explicit consent details from the elder or family custodian before oral material can be archived.
                </p>

                <div className="space-y-2">
                  <Label htmlFor="consentGivenBy" className="text-xs">
                    Who gave consent? (Full Name & Relation) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="consentGivenBy"
                    placeholder="e.g. Chief Baba Onifade Awoyemi (Iremo Elder)"
                    value={consentGivenBy}
                    onChange={(e) => setConsentGivenBy(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="consentForm" className="text-xs">
                    In what form was consent recorded? <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="consentForm"
                    placeholder="e.g. Audio Consent Recording at 00:15 / Signed Protocol Form"
                    value={consentForm}
                    onChange={(e) => setConsentForm(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="media">Media File / Link (Audio / Video URL)</Label>
                <Input
                  id="media"
                  placeholder="https://..."
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                />
              </div>

              <Button type="submit" className="w-full bg-gradient-to-r from-primary to-gold font-semibold text-primary-foreground">
                Submit Recording for Review
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
