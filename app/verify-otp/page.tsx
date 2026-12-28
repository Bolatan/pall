'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
import {safeReturnPath} from '@/lib/auth/return-path';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle2, ShieldCheck, Mail, ShieldAlert } from '@/components/icons';

export default function VerifyOtpPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialIdentifier = searchParams.get('identifier') || '';
  const purpose=searchParams.get('purpose'), activation=purpose==='activation', mfa=purpose==='mfa';
  const returnPath=safeReturnPath(searchParams.get('from'));
  const back='/login?from='+encodeURIComponent(returnPath);
  const { verifyOtp,user,isLoading } = useAuth();
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending,setResending]=useState(false);

  useEffect(() => {
    if (initialIdentifier) setIdentifier(initialIdentifier);

  }, [initialIdentifier]);

  // A verified session for this account should never be sent through activation again.
  useEffect(()=>{
    if(!isLoading&&user?.isActive&&initialIdentifier&&[user.email,user.phone].some(v=>v?.toLowerCase()===initialIdentifier.trim().toLowerCase()))window.location.replace(returnPath);
  },[isLoading,user,initialIdentifier,returnPath]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const verifiedPurpose=await verifyOtp(identifier, code);
      setSuccessMsg(verifiedPurpose==='activation'?'Account activated successfully.':'Sign-in verified successfully.');
      window.location.replace(returnPath);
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
            <CardTitle className="font-display text-2xl font-bold">{activation?'Activate your account':mfa?'Verify administrator sign-in':'Verify your identity'}</CardTitle>
            <CardDescription>
              {mfa?'Your account is already active. Enter the security code sent to your registered contact to complete this sign-in.':activation?'Enter the one-time code sent to your registered contact to activate your account.':'Enter the security code sent to your registered email or phone.'}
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

            {activation?<Button type="button" variant="outline" className="mb-4 w-full" disabled={loading||resending||!identifier} onClick={async()=>{setResending(true);setError(null);setSuccessMsg(null);try{const r=await fetch('/api/auth/resend-otp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({identifier})});const j=await r.json();if(!r.ok)throw new Error(j.error);setSuccessMsg(j.message);}catch(e:any){setError(e.message||'Unable to resend');}finally{setResending(false);}}}>{resending?'Sending…':'Resend activation code'}</Button>:<p className="mb-4 text-sm text-muted-foreground">Code expired or not received? <Link href={back} className="font-semibold text-primary underline">Return to sign-in to request a new security code.</Link></p>}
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
                  inputMode="numeric"
                  autoComplete="one-time-code"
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
                disabled={loading||resending||isLoading}
              >
                {loading?'Verifying code…':activation?'Activate account':mfa?'Complete sign-in':'Verify code'}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex justify-center text-sm text-muted-foreground">
            Back to{' '}
            <Link href={back} className="ml-1 font-semibold text-primary hover:underline">
              Log in page
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
