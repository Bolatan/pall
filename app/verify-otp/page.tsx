'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle2, ShieldCheck, Mail, ShieldAlert } from 'lucide-react';

export default function VerifyOtpPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialIdentifier = searchParams.get('identifier') || '';
  const prefilledCode = searchParams.get('code') || '';

  const { verifyOtp } = useAuth();
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [code, setCode] = useState(prefilledCode);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialIdentifier) setIdentifier(initialIdentifier);
    if (prefilledCode) setCode(prefilledCode);
  }, [initialIdentifier, prefilledCode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      await verifyOtp(identifier, code);
      setSuccessMsg('Email OTP verified! Your account is now active.');
      setTimeout(() => {
        router.push('/dashboard');
      }, 1200);
    } catch (err: any) {
      setError(err.message || 'Verification failed. Please check your OTP code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto flex min-h-[calc(100vh-10rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <Card className="border-gold/20 shadow-xl">
          <CardHeader className="space-y-1 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <CardTitle className="font-display text-2xl font-bold">Email OTP Verification</CardTitle>
            <CardDescription>
              Email (OTP) verification is required before your account is activated.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <ShieldAlert className="h-4 w-4" />
                <AlertTitle>Verification Error</AlertTitle>
                <AlertDescription className="text-sm">{error}</AlertDescription>
              </Alert>
            )}

            {successMsg && (
              <Alert className="mb-4 border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <AlertTitle>Verification Successful</AlertTitle>
                <AlertDescription className="text-sm">{successMsg}</AlertDescription>
              </Alert>
            )}

            {prefilledCode && (
              <Alert className="mb-4 border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200">
                <AlertTitle className="text-xs font-bold uppercase tracking-wide">Demo OTP Auto-Provided</AlertTitle>
                <AlertDescription className="text-xs">
                  Your verification code is: <strong className="font-mono text-sm underline">{prefilledCode}</strong>
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="identifier">Email / Phone</Label>
                <div className="relative">
                  <Input
                    id="identifier"
                    type="text"
                    placeholder="user@example.com"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    required
                    className="pl-10"
                  />
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="code">6-Digit Verification OTP</Label>
                <Input
                  id="code"
                  type="text"
                  maxLength={6}
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                  className="font-mono text-center text-lg tracking-widest"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-primary to-gold font-semibold shadow-md"
                disabled={loading}
              >
                {loading ? 'Verifying OTP...' : 'Activate Account'}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex justify-center text-sm text-muted-foreground">
            Back to{' '}
            <Link href="/login" className="ml-1 font-semibold text-primary hover:underline">
              Log in page
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
