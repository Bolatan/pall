'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/app-context';
import { useLanguage } from '@/components/language-provider';
import { Forbidden403 } from '@/components/forbidden-403';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, FileAudio, FileVideo, ShieldCheck, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';

export default function SubmitRecordingPage() {
  const { t, language } = useLanguage();
  const { currentUser, submitHeritageItem } = useApp();

  // Role check - US-11 specifies Member
  const allowedRoles = ['Member', 'UnionOfficer', 'PalaceAdmin', 'SuperAdmin'];
  if (!currentUser || !allowedRoles.includes(currentUser.role)) {
    return <Forbidden403 requiredRole="Member, UnionOfficer, PalaceAdmin, or SuperAdmin" />;
  }

  const [titleEn, setTitleEn] = useState('');
  const [titleYo, setTitleYo] = useState('');
  const [descEn, setDescEn] = useState('');
  const [descYo, setDescYo] = useState('');
  const [type, setType] = useState('Oriki');
  const [mediaType, setMediaType] = useState<'audio' | 'video'>('audio');
  const [consenterName, setConsenterName] = useState('');
  const [consentForm, setConsentForm] = useState('');
  const [clanQuarter, setClanQuarter] = useState('Iremo Quarter');

  const [errorMessage, setErrorMessage] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Check consent details (acceptance criteria requirement)
    if (!consenterName.trim() || !consentForm.trim()) {
      setErrorMessage('Submission blocked! You must record who gave consent and in what form before saving.');
      return;
    }

    const res = submitHeritageItem({
      type: { en: type, yo: type },
      title: { en: titleEn || titleYo, yo: titleYo || titleEn },
      description: { en: descEn || descYo, yo: descYo || descEn },
      contributor: currentUser.name,
      language: { en: 'Yoruba', yo: 'Yorùbá' },
      clan: { en: clanQuarter, yo: clanQuarter },
      image: 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      access: 'public',
      mediaType,
      consentInfo: {
        consenterName,
        consentForm,
      },
    });

    if (!res.success) {
      setErrorMessage(res.error || 'Failed to submit recording.');
      return;
    }

    setSuccess(true);
  };

  return (
    <div className="container mx-auto px-4 py-12 lg:px-8 max-w-3xl">
      <div className="mb-6">
        <Button asChild variant="outline" size="sm" className="mb-4">
          <Link href="/heritage">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Heritage Archive
          </Link>
        </Button>
        <Badge variant="outline" className="mb-2 border-gold/40 text-primary">
          <Upload className="mr-1.5 h-3.5 w-3.5" />
          Oral Knowledge Preservation (US-11)
        </Badge>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Submit Elder Recording
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Preserve oral recordings of elders, oriki, proverbs, and stories with recorded consent.
        </p>
      </div>

      <Card className="p-6 md:p-8">
        {success ? (
          <div className="text-center py-8 space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="font-display text-2xl font-bold">Recording Saved!</h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Your recording has been successfully submitted with consent details. Its status is now{' '}
              <strong className="text-foreground">Pending Review</strong> and it will be reviewed by a Palace Admin before publication.
            </p>
            <div className="pt-4 flex justify-center gap-3">
              <Button asChild variant="outline">
                <Link href="/heritage">Return to Archive</Link>
              </Button>
              <Button onClick={() => setSuccess(false)} className="bg-primary">
                Submit Another Recording
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {errorMessage && (
              <div className="p-4 bg-destructive/10 border border-destructive/30 text-destructive text-xs rounded-lg flex items-start gap-2">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <div>
                  <strong>Submission Blocked:</strong> {errorMessage}
                </div>
              </div>
            )}

            {/* Media details */}
            <div className="space-y-4">
              <h3 className="font-display text-base font-bold flex items-center gap-2 border-b pb-2">
                <FileAudio className="h-5 w-5 text-primary" />
                1. Recording Metadata
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="media-type">Media Format</Label>
                  <Select value={mediaType} onValueChange={(v) => setMediaType(v as 'audio' | 'video')}>
                    <SelectTrigger id="media-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="audio">Audio Recording</SelectItem>
                      <SelectItem value="video">Video Recording</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="heritage-type">Category Type</Label>
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger id="heritage-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Oriki">Oríkì (Praise Poetry)</SelectItem>
                      <SelectItem value="Proverb">Òwe (Proverb)</SelectItem>
                      <SelectItem value="Story">Ìtàn (Story)</SelectItem>
                      <SelectItem value="Festival">Àjọyọ̀ (Festival Record)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="title-yo">Title in Yorùbá (with tone marks)</Label>
                <Input
                  id="title-yo"
                  placeholder="e.g. Oríkì Àwọn Ọmọ Ifẹ̀"
                  value={titleYo}
                  onChange={(e) => setTitleYo(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="title-en">Title in English Translation</Label>
                <Input
                  id="title-en"
                  placeholder="e.g. Praise Song for the Children of Ife"
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="desc-yo">Description in Yorùbá</Label>
                <Textarea
                  id="desc-yo"
                  placeholder="Àlàyé nípa àkójọ́ oríkì yìí..."
                  value={descYo}
                  onChange={(e) => setDescYo(e.target.value)}
                  rows={3}
                  required
                />
              </div>

              <div>
                <Label htmlFor="clan">Elder Quarter / Clan Lineage</Label>
                <Input
                  id="clan"
                  placeholder="e.g. Iremo Quarter, Royal Lineage, Moore"
                  value={clanQuarter}
                  onChange={(e) => setClanQuarter(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Consent Details Section (Strict US-11 Requirement) */}
            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center gap-2 text-amber-800 bg-amber-50 border border-amber-200 p-3 rounded-lg text-xs">
                <ShieldCheck className="h-5 w-5 shrink-0 text-amber-600" />
                <div>
                  <strong>Mandatory Ethical Consent Record:</strong> You must record the full name of the elder who gave consent and the form of consent (e.g. Signed Form, Recorded Oral Consent).
                </div>
              </div>

              <div>
                <Label htmlFor="consenter">Elder / Contributor Giving Consent <span className="text-destructive">*</span></Label>
                <Input
                  id="consenter"
                  placeholder="e.g. Pa Gabriel Ogunwusi (Age 88)"
                  value={consenterName}
                  onChange={(e) => setConsenterName(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="consent-form">Form of Consent Obtained <span className="text-destructive">*</span></Label>
                <Input
                  id="consent-form"
                  placeholder="e.g. Recorded Verbal Consent at start of audio / Written Consent Form #104"
                  value={consentForm}
                  onChange={(e) => setConsentForm(e.target.value)}
                  required
                />
              </div>
            </div>

            <Button type="submit" className="w-full bg-gradient-to-r from-primary to-gold font-semibold">
              <Upload className="mr-2 h-4 w-4" />
              Save Submission (Pending Review)
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
