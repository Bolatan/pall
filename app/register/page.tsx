'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/app-context';
import { useLanguage } from '@/components/language-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle2, KeyRound, ShieldCheck, UserCheck, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const { registerAccount, verifyAccount } = useApp();
  const { t } = useLanguage();

  const [step, setStep] = useState<'form' | 'verify' | 'complete'>('form');
  const [name, setName] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [error, setError] = useState('');

  // Password validation helper
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: '', color: 'bg-muted' };
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[a-zA-Z]/.test(pass)) score++;
    if (/\d/.test(pass)) score++;
    if (/[^a-zA-Z0-9]/.test(pass)) score++;

    if (score <= 2) return { score, label: 'Weak (Required: 8+ chars, letters & numbers)', color: 'bg-red-500' };
    if (score === 3) return { score, label: 'Good', color: 'bg-amber-500' };
    return { score, label: 'Strong', color: 'bg-emerald-500' };
  };

  const strength = getPasswordStrength(password);

  const handleSubmitRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const res = registerAccount(name, emailOrPhone, password);
    if (!res.success) {
      setError(res.message || 'Registration failed.');
      return;
    }

    setGeneratedCode(res.code || '');
    setStep('verify');
  };

  const handleSubmitVerification = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const verified = verifyAccount(emailOrPhone, code);
    if (!verified) {
      setError('Invalid verification code. Please enter the correct 6-digit code provided.');
      return;
    }

    setStep('complete');
  };

  return (
    <div className="container mx-auto px-4 py-12 lg:px-8 max-w-xl">
      <Card className="border-gold/20 shadow-xl">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-gold to-primary text-primary-foreground shadow-md">
            <UserCheck className="h-6 w-6" />
          </div>
          <CardTitle className="font-display text-2xl lg:text-3xl font-bold">
            {step === 'form' && 'Create Your Account'}
            {step === 'verify' && 'Verify Email or Phone'}
            {step === 'complete' && 'Registration & Verification Complete!'}
          </CardTitle>
          <CardDescription>
            {step === 'form' && 'Join the official digital home of Ile-Ife as an indigene, resident, or global supporter.'}
            {step === 'verify' && `A verification code was sent to ${emailOrPhone}. Enter code below to confirm.`}
            {step === 'complete' && 'Your contact is verified. Your application for Member access has been queued for review by the Development Union.'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {error && (
            <div className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400">
              <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />
              <div>
                <p className="font-semibold">Error</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          {step === 'form' && (
            <form onSubmit={handleSubmitRegistration} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="e.g. Adewale Olayinka"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="emailOrPhone">Email Address or Phone Number</Label>
                <Input
                  id="emailOrPhone"
                  placeholder="e.g. adewale@example.com or +234..."
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="At least 8 characters with letters & numbers"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                {password && (
                  <div className="space-y-1 pt-1">
                    <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full transition-all ${strength.color}`}
                        style={{ width: `${(strength.score / 4) * 100}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Password strength: <span className="font-medium text-foreground">{strength.label}</span>
                    </p>
                  </div>
                )}
              </div>

              <Button type="submit" className="w-full bg-gradient-to-r from-primary to-gold font-semibold text-primary-foreground mt-4">
                Register Account <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </form>
          )}

          {step === 'verify' && (
            <form onSubmit={handleSubmitVerification} className="space-y-4">
              <div className="rounded-lg border border-gold/30 bg-gold/5 p-4 text-center space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Simulated Verification Code</p>
                <p className="text-2xl font-mono font-bold text-primary tracking-widest">{generatedCode}</p>
                <p className="text-xs text-muted-foreground">(In production, this code is delivered via SMS or Email)</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="code">Enter 6-Digit Verification Code</Label>
                <Input
                  id="code"
                  placeholder="Enter code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="text-center font-mono text-lg tracking-widest"
                  maxLength={6}
                  required
                />
              </div>

              <Button type="submit" className="w-full bg-gradient-to-r from-primary to-gold font-semibold text-primary-foreground">
                <ShieldCheck className="mr-2 h-4 w-4" /> Verify Code
              </Button>
            </form>
          )}

          {step === 'complete' && (
            <div className="text-center space-y-4 py-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-8 w-8" />
              </div>

              <div className="space-y-2">
                <Badge variant="outline" className="bg-amber-500/10 text-amber-700 border-amber-300">
                  Status: Pending Union Approval
                </Badge>
                <p className="text-sm text-muted-foreground">
                  Your email/phone is verified. Union Officers will inspect your membership request shortly. You can now explore public content or access the Member Portal once approved.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <Button asChild variant="outline" className="flex-1">
                  <Link href="/member">Go to Member Portal</Link>
                </Button>
                <Button asChild className="flex-1 bg-gradient-to-r from-primary to-gold">
                  <Link href="/admin/approvals">View Union Approvals Queue</Link>
                </Button>
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex justify-center border-t border-border pt-4 text-xs text-muted-foreground">
          Protected by Ile-Ife Community Security Policies
        </CardFooter>
      </Card>
    </div>
  );
}
