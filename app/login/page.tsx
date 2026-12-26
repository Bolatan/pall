'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Lock, Mail, Phone, ShieldAlert, KeyRound, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectedFrom = searchParams.get('from') || '/dashboard';

  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(identifier, password);
      router.push(redirectedFrom);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = (demoEmail: string, demoPass: string) => {
    setIdentifier(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="container mx-auto flex min-h-[calc(100vh-10rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <Card className="border-gold/20 shadow-xl">
          <CardHeader className="space-y-1 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Lock className="h-6 w-6" />
            </div>
            <CardTitle className="font-display text-2xl font-bold">Sign In to Ile-Ife Community</CardTitle>
            <CardDescription>
              Enter your email or phone number and password to access your account.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <ShieldAlert className="h-4 w-4" />
                <AlertTitle>Authentication Error</AlertTitle>
                <AlertDescription className="text-sm">
                  {error.includes('ACCOUNT_INACTIVE') ? (
                    <div className="space-y-2">
                      <p>Your account email is not active yet.</p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-1 border-destructive/50 text-destructive hover:bg-destructive/10"
                        onClick={() => router.push(`/verify-otp?identifier=${encodeURIComponent(identifier)}`)}
                      >
                        Complete OTP Verification
                      </Button>
                    </div>
                  ) : (
                    error
                  )}
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="identifier">Email or Phone Number</Label>
                <div className="relative">
                  <Input
                    id="identifier"
                    type="text"
                    placeholder="officer@ile-ife.example or +23480..."
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    required
                    className="pl-10"
                  />
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-10"
                  />
                  <KeyRound className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-primary to-gold font-semibold shadow-md"
                disabled={loading}
              >
                {loading ? 'Authenticating...' : 'Sign In'}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4 text-center text-sm text-muted-foreground">
            <div>
              Don&apos;t have an account?{' '}
              <Link href="/register" className="font-semibold text-primary hover:underline">
                Register here
              </Link>
            </div>
          </CardFooter>
        </Card>

        {/* Demo Quick Accounts */}
        <Card className="border-dashed border-gold/30 bg-muted/40">
          <CardHeader className="py-3 text-center">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Demo Accounts Quick-Fill
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2 pb-4 pt-0 text-xs">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-gold/30 text-xs flex justify-between"
              onClick={() => fillDemoAccount('officer@ile-ife.example', 'OfficerPass123!')}
            >
              <span>Union Officer</span>
              <ArrowRight className="h-3 w-3 opacity-60" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-gold/30 text-xs flex justify-between"
              onClick={() => fillDemoAccount('admin@ile-ife.example', 'AdminPass123!')}
            >
              <span>Palace Admin</span>
              <ArrowRight className="h-3 w-3 opacity-60" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-gold/30 text-xs flex justify-between"
              onClick={() => fillDemoAccount('member@ile-ife.example', 'MemberPass123!')}
            >
              <span>Active Member</span>
              <ArrowRight className="h-3 w-3 opacity-60" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-gold/30 text-xs flex justify-between"
              onClick={() => fillDemoAccount('pending@ile-ife.example', 'PendingPass123!')}
            >
              <span>Pending Member</span>
              <ArrowRight className="h-3 w-3 opacity-60" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
