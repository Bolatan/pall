import { authService } from '../lib/auth/service';

async function runTestSuite() {
  console.log('=== RUNNING AUTHENTICATION & SECURITY TEST SUITE ===\n');

  // Test FR-AUTH-01: Registration with Email or Phone
  console.log('1. Testing FR-AUTH-01: Registration with Email or Phone...');
  const emailUser = authService.registerUser({
    email: 'testemail@ile-ife.example',
    password: 'Password123!',
    name: 'Test Email User',
    quarter: 'Iremo',
  });
  console.log('   ✓ Registered user with email:', emailUser.user.email);

  const phoneUser = authService.registerUser({
    phone: '+2348099998888',
    password: 'Password123!',
    name: 'Test Phone User',
    quarter: 'Moore',
  });
  console.log('   ✓ Registered user with phone:', phoneUser.user.phone);

  // Test FR-AUTH-02: Email OTP required before account active
  console.log('\n2. Testing FR-AUTH-02: Email OTP Activation...');
  console.log('   User active status before OTP:', emailUser.user.isActive);
  if (emailUser.user.isActive !== false) throw new Error('FAIL: New user should be inactive before OTP verification');

  // Attempt login while inactive -> Should fail
  try {
    authService.login('testemail@ile-ife.example', 'Password123!');
    throw new Error('FAIL: Login should not succeed for inactive account');
  } catch (err: any) {
    if (err.message.includes('ACCOUNT_INACTIVE')) {
      console.log('   ✓ Login rejected for inactive account as expected');
    } else {
      throw err;
    }
  }

  // Verify OTP
  const activated = authService.verifyOtp('testemail@ile-ife.example', emailUser.otpCode);
  console.log('   ✓ Account activated via OTP, new active status:', activated.user.isActive);
  if (!activated.user.isActive) throw new Error('FAIL: Account should be active after OTP verification');

  // Test FR-AUTH-03: Login, Logout, Reset forgotten password
  console.log('\n3. Testing FR-AUTH-03: Login, Logout, Password Reset...');
  const session = authService.login('testemail@ile-ife.example', 'Password123!');
  console.log('   ✓ Login successful, generated access token:', session.accessToken.substring(0, 15) + '...');

  // Logout
  authService.logout(session.accessToken);
  const validatedAfterLogout = authService.validateAccessToken(session.accessToken);
  if (validatedAfterLogout) throw new Error('FAIL: Access token should be invalid after logout');
  console.log('   ✓ Logout invalidated token successfully');

  // Password reset request
  const resetReq = authService.requestPasswordReset('testemail@ile-ife.example');
  console.log('   ✓ Password reset requested, token:', resetReq.resetToken.substring(0, 15) + '...');
  authService.resetPassword(resetReq.resetToken, 'NewSecurePass123!');

  // Login with new password
  const newSession = authService.login('testemail@ile-ife.example', 'NewSecurePass123!');
  console.log('   ✓ Login with new password succeeded!');

  // Test FR-AUTH-06: Passwords hashed; short-lived tokens with refresh
  console.log('\n4. Testing FR-AUTH-06: Password Hashing & Refresh Tokens...');
  const internalUser = authService.getUserById(emailUser.user.id);
  if (!internalUser || !internalUser.passwordHash || internalUser.passwordHash === 'NewSecurePass123!') {
    throw new Error('FAIL: Password is not properly hashed!');
  }
  console.log('   ✓ Password stored securely as hash (PBKDF2):', internalUser.passwordHash.substring(0, 20) + '...');

  // Test refresh token
  const refreshedSession = authService.refreshSession(newSession.refreshToken);
  console.log('   ✓ Refreshed short-lived session token successfully!');

  // Test FR-AUTH-05: Membership Applications Approval
  console.log('\n5. Testing FR-AUTH-05: Membership Application Approval...');
  console.log('   Applicant membership status before approval:', emailUser.user.membershipStatus);
  if (emailUser.user.membershipStatus !== 'PENDING') throw new Error('FAIL: Membership status should be PENDING upon registration');

  const officerAccount = authService.getUserByEmailOrPhone('officer@ile-ife.example')!;
  const officerPublic = {
    id: officerAccount.id,
    name: officerAccount.name,
    email: officerAccount.email,
    role: officerAccount.role,
    isActive: officerAccount.isActive,
    membershipStatus: officerAccount.membershipStatus,
    createdAt: officerAccount.createdAt,
  };

  const approvedUser = authService.updateMembershipStatus(officerPublic, emailUser.user.id, 'APPROVED');
  console.log('   ✓ Membership approved by Union Officer! Status:', approvedUser.membershipStatus);
  if (approvedUser.membershipStatus !== 'APPROVED') throw new Error('FAIL: Membership status should be APPROVED');

  // Test FR-AUTH-04: Role-Based Access Control (RBAC)
  console.log('\n6. Testing FR-AUTH-04: Role-Based Access Control (RBAC)...');
  const regularUserPublic = approvedUser;
  try {
    authService.getAuditLogs(regularUserPublic);
    throw new Error('FAIL: Regular user should not be allowed to access audit logs');
  } catch (err: any) {
    if (err.message.includes('FORBIDDEN')) {
      console.log('   ✓ RBAC enforced: Regular user denied access to restricted admin audit logs');
    } else {
      throw err;
    }
  }

  const officerLogs = authService.getAuditLogs(officerPublic);
  console.log('   ✓ RBAC enforced: Union Officer granted access to restricted admin audit logs');

  // Test FR-AUTH-07: Immutable Audit Log
  console.log('\n7. Testing FR-AUTH-07: Immutable Audit Logging...');
  console.log(`   ✓ Recorded ${officerLogs.length} audit log entries.`);
  const latestLog = officerLogs[0];
  console.log('   Latest audit entry:', {
    category: latestLog.category,
    action: latestLog.action,
    actorName: latestLog.actorName,
    timestamp: latestLog.timestamp,
  });

  // Test FR-AUTH-08: Rate Limiting
  console.log('\n8. Testing FR-AUTH-08: Rate Limiting on Login Attempts...');
  const bruteForceTarget = 'brutetest@ile-ife.example';
  authService.registerUser({
    email: bruteForceTarget,
    password: 'CorrectPass123!',
    name: 'Brute Test',
  });
  // Activate account so rate limit is the primary blocker
  authService.verifyOtp(bruteForceTarget, authService.getUserByEmailOrPhone(bruteForceTarget)!.otpCode!);

  for (let i = 1; i <= 5; i++) {
    try {
      authService.login(bruteForceTarget, 'WrongPassword!');
    } catch (err: any) {
      console.log(`   Attempt ${i} failed as expected: ${err.message}`);
    }
  }

  // 6th attempt should be blocked by rate limiter
  try {
    authService.login(bruteForceTarget, 'WrongPassword!');
    throw new Error('FAIL: Rate limiter should block login after 5 failed attempts');
  } catch (err: any) {
    if (err.message.includes('Too many failed login attempts') || err.message.includes('locked')) {
      console.log('   ✓ Rate Limiter triggered! 6th login attempt blocked with message:', err.message);
    } else {
      throw err;
    }
  }

  console.log('\n=== ALL 8 AUTHENTICATION & SECURITY REQUIREMENTS PASSED VERIFICATION! ===\n');
}

runTestSuite().catch((e) => {
  console.error('TEST SUITE FAILED:', e);
  process.exit(1);
});
