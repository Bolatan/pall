'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp, UserRole } from '@/lib/app-context';
import { useLanguage } from '@/components/language-provider';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserCheck, Shield, KeyRound, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';

export default function AuthPage() {
  const { t } = useLanguage();
  const { currentUser, switchRole, registerAccount, verifyAccountCode, users } = useApp();

  // Registration state
  const [regName, setRegName] = useState('');
  const [regContact, setRegContact] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regError, setRegError] = useState('');
  const [verificationPending, setVerificationPending] = useState(false);
  const [pendingEmailOrPhone, setPendingEmailOrPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [verifySuccess, setVerifySuccess] = useState(false);
  const [verifyError, setVerifyError] = useState('');

  // Login state
  const [loginContact, setLoginContact] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');

    const res = registerAccount({
      name: regName,
      emailOrPhone: regContact,
      password: regPassword,
    });

    if (!res.success) {
      setRegError(res.error || 'Registration failed');
      return;
    }

    setPendingEmailOrPhone(regContact);
    setVerificationPending(true);
  };

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError('');

    const res = verifyAccountCode(pendingEmailOrPhone, otpCode);
    if (!res.success) {
      setVerifyError(res.error || 'Verification failed');
      return;
    }

    setVerifySuccess(true);
    setVerificationPending(false);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const found = users.find(
      (u) => u.emailOrPhone.toLowerCase() === loginContact.toLowerCase(),
    );

    if (!found) {
      setLoginError('No account found with this email or phone number.');
      return;
    }

    if (found.password !== loginPassword) {
      setLoginError('Incorrect password. Please check and try again.');
      return;
    }

    switchRole(found.role);
  };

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

  return (
    <div className="container mx-auto px-4 py-12 lg:px-8 max-w-4xl">
      <div className="text-center mb-8">
        <Badge variant="outline" className="mb-2 border-primary/30 text-primary">
          <UserCheck className="mr-1.5 h-3.5 w-3.5" />
          Community Access Portal
        </Badge>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Account & Role Management
        </h1>
        <p className="mt-2 text-muted-foreground">
          Register an account, log in, or test platform features as different roles.
        </p>
      </div>

      {/* Active User Card */}
      <Card className="p-6 mb-8 bg-muted/30 border-gold/30">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase text-muted-foreground">Current Active User</span>
            <div className="flex items-center gap-2 mt-1">
              <h2 className="font-display text-xl font-bold">{currentUser?.name || 'Guest'}</h2>
              <Badge className="bg-primary text-primary-foreground">{currentUser?.role || 'Visitor'}</Badge>
              {currentUser?.isVerified ? (
                <Badge variant="outline" className="border-green-600 text-green-700 bg-green-50">
                  <CheckCircle2 className="mr-1 h-3 w-3" /> Verified
                </Badge>
              ) : (
                <Badge variant="outline" className="border-amber-600 text-amber-700 bg-amber-50">
                  Unverified
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Contact: {currentUser?.emailOrPhone}</p>
          </div>

          <div>
            <Label className="text-xs font-bold uppercase text-muted-foreground mb-1 block">Quick Switch Role for Testing</Label>
            <div className="flex flex-wrap gap-1.5 max-w-md">
              {rolesList.map((r) => (
                <Button
                  key={r}
                  size="sm"
                  variant={currentUser?.role === r ? 'default' : 'outline'}
                  onClick={() => switchRole(r)}
                  className="text-xs h-7 px-2.5"
                >
                  {r}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="register" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="register">Register Account (US-01)</TabsTrigger>
          <TabsTrigger value="login">Log In</TabsTrigger>
        </TabsList>

        <TabsContent value="register">
          <Card className="p-6">
            {!verificationPending && !verifySuccess && (
              <form onSubmit={handleRegister} className="space-y-4">
                <h3 className="font-display text-lg font-bold">Create New Account</h3>
                <p className="text-xs text-muted-foreground">
                  Sign up with your name, email/phone, and a strong password.
                </p>

                {regError && (
                  <div className="p-3 text-xs bg-destructive/10 border border-destructive/30 rounded-md text-destructive flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <div>{regError}</div>
                  </div>
                )}

                <div className="space-y-1">
                  <Label htmlFor="reg-name">Full Name</Label>
                  <Input
                    id="reg-name"
                    placeholder="e.g. Oluwaseun Adeleke"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="reg-contact">Email address or Phone number</Label>
                  <Input
                    id="reg-contact"
                    placeholder="e.g. seun@example.com or +234..."
                    value={regContact}
                    onChange={(e) => setRegContact(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="reg-password">Password</Label>
                  <Input
                    id="reg-password"
                    type="password"
                    placeholder="Min 8 chars, 1 uppercase, 1 number, 1 special char"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    required
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Must include min 8 characters, uppercase letter, number, and special character (@$!%*?&).
                  </p>
                </div>

                <Button type="submit" className="w-full bg-primary font-semibold">
                  Create Account
                </Button>
              </form>
            )}

            {verificationPending && (
              <form onSubmit={handleVerifyCode} className="space-y-4">
                <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                  <div className="flex items-center gap-2 font-display text-base font-bold text-primary mb-1">
                    <KeyRound className="h-5 w-5" />
                    Verification Code Sent
                  </div>
                  <p className="text-xs text-muted-foreground">
                    An account was created in a pending state. A verification code has been sent to{' '}
                    <strong className="text-foreground">{pendingEmailOrPhone}</strong>.
                  </p>
                  <p className="text-[11px] text-primary/80 mt-1">
                    (For testing, enter verification code: <code className="font-mono bg-muted px-1.5 py-0.5 rounded">123456</code>)
                  </p>
                </div>

                {verifyError && (
                  <div className="p-3 text-xs bg-destructive/10 border border-destructive/30 rounded-md text-destructive">
                    {verifyError}
                  </div>
                )}

                <div className="space-y-1">
                  <Label htmlFor="otp">Enter 6-Digit Verification Code</Label>
                  <Input
                    id="otp"
                    placeholder="123456"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    maxLength={6}
                    required
                  />
                </div>

                <Button type="submit" className="w-full bg-gold text-gold-foreground font-semibold">
                  Verify & Complete Registration
                </Button>
              </form>
            )}

            {verifySuccess && (
              <div className="p-6 text-center space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="font-display text-xl font-bold">Account Verified!</h3>
                <p className="text-sm text-muted-foreground">
                  Your email or phone number has been verified. Your application is now in the pending approval queue for Union Officers.
                </p>
                <Button
                  onClick={() => {
                    setVerifySuccess(false);
                    switchRole('PendingMember');
                  }}
                  className="bg-primary"
                >
                  View Application Status
                </Button>
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="login">
          <Card className="p-6">
            <form onSubmit={handleLogin} className="space-y-4">
              <h3 className="font-display text-lg font-bold">Sign In to Your Account</h3>

              {loginError && (
                <div className="p-3 text-xs bg-destructive/10 border border-destructive/30 rounded-md text-destructive">
                  {loginError}
                </div>
              )}

              <div className="space-y-1">
                <Label htmlFor="login-contact">Email address or Phone number</Label>
                <Input
                  id="login-contact"
                  placeholder="e.g. ade@example.com"
                  value={loginContact}
                  onChange={(e) => setLoginContact(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="login-password">Password</Label>
                <Input
                  id="login-password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" className="w-full">
                Sign In
              </Button>
            </form>

            <div className="mt-6 border-t pt-4">
              <p className="text-xs text-muted-foreground font-medium mb-2">Available Demo Test Accounts:</p>
              <div className="space-y-1 text-xs font-mono bg-muted p-3 rounded-md">
                <div>ade@example.com (Member)</div>
                <div>officer@ileife.ng (UnionOfficer)</div>
                <div>palaceadmin@ileife.ng (PalaceAdmin)</div>
                <div>admin@ileife.ng (SuperAdmin)</div>
                <div className="text-muted-foreground font-sans text-[11px] mt-1">Default Password: <code>Password123!</code></div>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
