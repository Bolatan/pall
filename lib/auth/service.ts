import crypto from 'crypto';
import {
  User,
  UserPublic,
  UserRole,
  Session,
  AuditLog,
  AuditCategory,
  RateLimitStatus,
} from './types';

// Constants
const ACCESS_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes (short-lived)
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_LOGIN_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes

// In-Memory Data Stores (for standard server runtime & persistent demo simulation)
interface StoredToken {
  accessToken: string;
  refreshToken: string;
  userId: string;
  accessTokenExpiresAt: number;
  refreshTokenExpiresAt: number;
}

interface RateLimitRecord {
  attempts: number;
  firstAttemptAt: number;
  blockedUntil?: number;
}

class AuthStore {
  private users: Map<string, User> = new Map();
  private sessions: Map<string, StoredToken> = new Map(); // key: accessToken
  private refreshTokens: Map<string, string> = new Map(); // key: refreshToken -> accessToken
  private auditLogs: AuditLog[] = []; // Immutable append-only list
  private rateLimits: Map<string, RateLimitRecord> = new Map();

  constructor() {
    this.seedDefaultAccounts();
  }

  // Password Hashing
  public hashPassword(password: string, salt?: string): { hash: string; salt: string } {
    const usedSalt = salt || crypto.randomBytes(16).toString('hex');
    const hash = crypto.pbkdf2Sync(password, usedSalt, 1000, 64, 'sha512').toString('hex');
    return { hash, salt: usedSalt };
  }

  public verifyPassword(password: string, hash: string, salt: string): boolean {
    const computed = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
    return crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(hash));
  }

  // Rate Limiting (FR-AUTH-08)
  public checkRateLimit(identifier: string): RateLimitStatus {
    const key = identifier.toLowerCase().trim();
    const now = Date.now();
    const record = this.rateLimits.get(key);

    if (!record) {
      return { blocked: false, remainingAttempts: MAX_LOGIN_ATTEMPTS };
    }

    if (record.blockedUntil && record.blockedUntil > now) {
      const remainingMs = record.blockedUntil - now;
      return {
        blocked: true,
        remainingAttempts: 0,
        blockedUntilMs: record.blockedUntil,
        resetInSeconds: Math.ceil(remainingMs / 1000),
      };
    }

    // Reset window if expired
    if (now - record.firstAttemptAt > RATE_LIMIT_WINDOW_MS) {
      this.rateLimits.delete(key);
      return { blocked: false, remainingAttempts: MAX_LOGIN_ATTEMPTS };
    }

    const remaining = Math.max(0, MAX_LOGIN_ATTEMPTS - record.attempts);
    return {
      blocked: remaining === 0,
      remainingAttempts: remaining,
    };
  }

  public recordFailedLoginAttempt(identifier: string): RateLimitStatus {
    const key = identifier.toLowerCase().trim();
    const now = Date.now();
    let record = this.rateLimits.get(key);

    if (!record || (now - record.firstAttemptAt > RATE_LIMIT_WINDOW_MS)) {
      record = { attempts: 1, firstAttemptAt: now };
    } else {
      record.attempts += 1;
    }

    if (record.attempts >= MAX_LOGIN_ATTEMPTS) {
      record.blockedUntil = now + RATE_LIMIT_WINDOW_MS;
    }

    this.rateLimits.set(key, record);
    return this.checkRateLimit(identifier);
  }

  public clearRateLimit(identifier: string): void {
    const key = identifier.toLowerCase().trim();
    this.rateLimits.delete(key);
  }

  // User Management
  public getUserById(id: string): User | undefined {
    return this.users.get(id);
  }

  public getUserByEmailOrPhone(identifier: string): User | undefined {
    const clean = identifier.trim().toLowerCase();
    for (const user of Array.from(this.users.values())) {
      if (user.email?.toLowerCase() === clean || user.phone === clean) {
        return user;
      }
    }
    return undefined;
  }

  public getAllUsers(): UserPublic[] {
    return Array.from(this.users.values()).map(toPublicUser);
  }

  public getPendingMembershipApplications(): UserPublic[] {
    return Array.from(this.users.values())
      .filter((u) => u.membershipStatus === 'PENDING')
      .map(toPublicUser);
  }

  // Registration & Verification
  public registerUser(params: {
    email?: string;
    phone?: string;
    password: string;
    name: string;
    quarter?: string;
  }): { user: UserPublic; otpCode: string } {
    const { email, phone, password, name, quarter } = params;

    if (!email && !phone) {
      throw new Error('Either email or phone number is required for registration.');
    }

    // Check uniqueness
    if (email && this.getUserByEmailOrPhone(email)) {
      throw new Error('An account with this email already exists.');
    }
    if (phone && this.getUserByEmailOrPhone(phone)) {
      throw new Error('An account with this phone number already exists.');
    }

    const { hash, salt } = this.hashPassword(password);
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
    const userId = `usr_${crypto.randomBytes(8).toString('hex')}`;
    const nowStr = new Date().toISOString();

    const user: User = {
      id: userId,
      email: email?.trim().toLowerCase(),
      phone: phone?.trim(),
      name: name.trim(),
      quarter: quarter?.trim(),
      passwordHash: hash,
      passwordSalt: salt,
      role: 'USER',
      isActive: false, // Inactive until OTP verification (FR-AUTH-02)
      membershipStatus: 'PENDING', // Pending approval by Officer or Admin (FR-AUTH-05)
      otpCode,
      otpExpiresAt: new Date(Date.now() + OTP_TTL_MS).toISOString(),
      createdAt: nowStr,
      updatedAt: nowStr,
    };

    this.users.set(user.id, user);

    this.recordAuditLog({
      id: user.id,
      name: user.name,
      role: user.role,
    }, 'AUTH', 'USER_REGISTERED', user.id, {
      email: user.email,
      phone: user.phone,
      membershipStatus: user.membershipStatus,
    });

    return { user: toPublicUser(user), otpCode };
  }

  // OTP Verification (FR-AUTH-02)
  public verifyOtp(identifier: string, code: string): { user: UserPublic; session: Session } {
    const user = this.getUserByEmailOrPhone(identifier);
    if (!user) {
      throw new Error('Account not found.');
    }

    if (user.isActive) {
      // Already active, just return session if code matches or already verified
    } else {
      if (!user.otpCode || user.otpCode !== code.trim()) {
        throw new Error('Invalid OTP code.');
      }
      if (user.otpExpiresAt && new Date(user.otpExpiresAt).getTime() < Date.now()) {
        throw new Error('OTP code has expired. Please request a new code.');
      }

      user.isActive = true;
      user.otpCode = undefined;
      user.otpExpiresAt = undefined;
      user.updatedAt = new Date().toISOString();

      this.recordAuditLog({
        id: user.id,
        name: user.name,
        role: user.role,
      }, 'AUTH', 'ACCOUNT_ACTIVATED', user.id, {
        method: 'EMAIL_OTP',
      });
    }

    const session = this.createSession(user);
    return { user: toPublicUser(user), session };
  }

  // Resend OTP
  public resendOtp(identifier: string): { otpCode: string } {
    const user = this.getUserByEmailOrPhone(identifier);
    if (!user) {
      throw new Error('Account not found.');
    }
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    user.otpCode = otpCode;
    user.otpExpiresAt = new Date(Date.now() + OTP_TTL_MS).toISOString();
    user.updatedAt = new Date().toISOString();
    return { otpCode };
  }

  // Login
  public login(identifier: string, password: string): Session {
    const rateStatus = this.checkRateLimit(identifier);
    if (rateStatus.blocked) {
      throw new Error(
        `Too many failed login attempts. Please try again in ${rateStatus.resetInSeconds || 900} seconds.`
      );
    }

    const user = this.getUserByEmailOrPhone(identifier);
    if (!user) {
      this.recordFailedLoginAttempt(identifier);
      throw new Error('Invalid email/phone or password.');
    }

    const isValid = this.verifyPassword(password, user.passwordHash, user.passwordSalt);
    if (!isValid) {
      const updatedRate = this.recordFailedLoginAttempt(identifier);
      if (updatedRate.blocked) {
        throw new Error(
          `Too many failed login attempts. Account temporarily locked for 15 minutes.`
        );
      }
      throw new Error(`Invalid email/phone or password. (${updatedRate.remainingAttempts} attempts remaining)`);
    }

    if (!user.isActive) {
      throw new Error('ACCOUNT_INACTIVE: Your account is not active yet. Please complete email OTP verification.');
    }

    this.clearRateLimit(identifier);

    const session = this.createSession(user);

    this.recordAuditLog({
      id: user.id,
      name: user.name,
      role: user.role,
    }, 'AUTH', 'USER_LOGIN', user.id, {
      ip: '127.0.0.1',
    });

    return session;
  }

  // Session Token Creation & Refresh (FR-AUTH-06)
  private createSession(user: User): Session {
    const accessToken = `access_${crypto.randomBytes(24).toString('hex')}`;
    const refreshToken = `refresh_${crypto.randomBytes(32).toString('hex')}`;
    const now = Date.now();
    const accessTokenExpiresAt = now + ACCESS_TOKEN_TTL_MS;
    const refreshTokenExpiresAt = now + REFRESH_TOKEN_TTL_MS;

    const storedToken: StoredToken = {
      accessToken,
      refreshToken,
      userId: user.id,
      accessTokenExpiresAt,
      refreshTokenExpiresAt,
    };

    this.sessions.set(accessToken, storedToken);
    this.refreshTokens.set(refreshToken, accessToken);

    return {
      accessToken,
      refreshToken,
      accessTokenExpiresAt,
      refreshTokenExpiresAt,
      user: toPublicUser(user),
    };
  }

  public validateAccessToken(accessToken: string): UserPublic | undefined {
    const session = this.sessions.get(accessToken);
    if (!session) return undefined;
    if (Date.now() > session.accessTokenExpiresAt) return undefined;

    const user = this.getUserById(session.userId);
    return user ? toPublicUser(user) : undefined;
  }

  public refreshSession(refreshToken: string): Session {
    const existingAccessToken = this.refreshTokens.get(refreshToken);
    if (!existingAccessToken) {
      throw new Error('Invalid refresh token.');
    }

    const session = this.sessions.get(existingAccessToken);
    if (!session || session.refreshToken !== refreshToken) {
      throw new Error('Invalid refresh token.');
    }

    if (Date.now() > session.refreshTokenExpiresAt) {
      this.sessions.delete(existingAccessToken);
      this.refreshTokens.delete(refreshToken);
      throw new Error('Refresh token expired. Please log in again.');
    }

    const user = this.getUserById(session.userId);
    if (!user) {
      throw new Error('User not found.');
    }

    // Revoke old session and issue new tokens
    this.sessions.delete(existingAccessToken);
    this.refreshTokens.delete(refreshToken);

    const newSession = this.createSession(user);

    this.recordAuditLog({
      id: user.id,
      name: user.name,
      role: user.role,
    }, 'AUTH', 'TOKEN_REFRESH', user.id, {});

    return newSession;
  }

  public logout(accessToken: string): void {
    const session = this.sessions.get(accessToken);
    if (session) {
      this.refreshTokens.delete(session.refreshToken);
      this.sessions.delete(accessToken);
      const user = this.getUserById(session.userId);
      if (user) {
        this.recordAuditLog({
          id: user.id,
          name: user.name,
          role: user.role,
        }, 'AUTH', 'USER_LOGOUT', user.id, {});
      }
    }
  }

  // Password Reset (FR-AUTH-03)
  public requestPasswordReset(identifier: string): { resetToken: string } {
    const user = this.getUserByEmailOrPhone(identifier);
    if (!user) {
      // Return dummy success to prevent account enumeration, or token if test env
      return { resetToken: 'reset_simulated_sent' };
    }

    const resetToken = `rst_${crypto.randomBytes(16).toString('hex')}`;
    user.resetToken = resetToken;
    user.resetTokenExpiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString(); // 30 min
    user.updatedAt = new Date().toISOString();

    this.recordAuditLog({
      id: user.id,
      name: user.name,
      role: user.role,
    }, 'AUTH', 'PASSWORD_RESET_REQUESTED', user.id, {});

    return { resetToken };
  }

  public resetPassword(token: string, newPassword: string): void {
    let targetUser: User | undefined;
    for (const user of Array.from(this.users.values())) {
      if (user.resetToken === token) {
        targetUser = user;
        break;
      }
    }

    if (!targetUser || !targetUser.resetTokenExpiresAt || new Date(targetUser.resetTokenExpiresAt).getTime() < Date.now()) {
      throw new Error('Invalid or expired password reset token.');
    }

    const { hash, salt } = this.hashPassword(newPassword);
    targetUser.passwordHash = hash;
    targetUser.passwordSalt = salt;
    targetUser.resetToken = undefined;
    targetUser.resetTokenExpiresAt = undefined;
    targetUser.updatedAt = new Date().toISOString();

    this.recordAuditLog({
      id: targetUser.id,
      name: targetUser.name,
      role: targetUser.role,
    }, 'AUTH', 'PASSWORD_RESET_SUCCESS', targetUser.id, {});
  }

  // Role Assignment & Revocation Workflow (FR-ADM-02)
  public updateUserRole(
    actor: UserPublic,
    targetUserId: string,
    newRole: UserRole
  ): UserPublic {
    const isAuthorized =
      actor.role === 'UNION_OFFICER' ||
      actor.role === 'PALACE_ADMIN' ||
      actor.role === 'SUPER_ADMIN';

    if (!isAuthorized) {
      throw new Error('FORBIDDEN: Only Admins and Union Officers can assign or revoke user roles.');
    }

    const target = this.getUserById(targetUserId);
    if (!target) {
      throw new Error('Target user not found.');
    }

    const previousRole = target.role;
    target.role = newRole;
    target.updatedAt = new Date().toISOString();

    this.recordAuditLog(
      {
        id: actor.id,
        name: actor.name,
        role: actor.role,
      },
      'ADMIN',
      'USER_ROLE_UPDATED',
      target.id,
      {
        targetName: target.name,
        targetEmail: target.email,
        previousRole,
        newRole,
      }
    );

    return toPublicUser(target);
  }

  // Membership Approval Workflow (FR-AUTH-05)
  public updateMembershipStatus(
    actor: UserPublic,
    targetUserId: string,
    status: 'APPROVED' | 'REJECTED'
  ): UserPublic {
    if (
      actor.role !== 'UNION_OFFICER' &&
      actor.role !== 'PALACE_ADMIN' &&
      actor.role !== 'SUPER_ADMIN'
    ) {
      throw new Error('FORBIDDEN: Only Union Officers and Palace Admins can review membership applications.');
    }

    const target = this.getUserById(targetUserId);
    if (!target) {
      throw new Error('Target user not found.');
    }

    target.membershipStatus = status;
    target.membershipApprovedBy = actor.id;
    target.membershipApprovedAt = new Date().toISOString();
    target.updatedAt = new Date().toISOString();

    this.recordAuditLog({
      id: actor.id,
      name: actor.name,
      role: actor.role,
    }, 'MEMBERSHIP', `MEMBERSHIP_${status}`, target.id, {
      targetName: target.name,
      targetEmail: target.email,
      targetPhone: target.phone,
    });

    return toPublicUser(target);
  }

  // Immutable Audit Logging (FR-AUTH-07)
  public recordAuditLog(
    actor: { id: string; name: string; role: UserRole },
    category: AuditCategory,
    action: string,
    targetId?: string,
    details: Record<string, unknown> = {}
  ): AuditLog {
    const log: AuditLog = {
      id: `audit_${crypto.randomBytes(8).toString('hex')}`,
      timestamp: new Date().toISOString(),
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      category,
      action,
      targetId,
      details,
    };

    // Append to immutable log
    this.auditLogs.push(log);
    return log;
  }

  public getAuditLogs(actor: UserPublic): AuditLog[] {
    if (
      actor.role !== 'UNION_OFFICER' &&
      actor.role !== 'PALACE_ADMIN' &&
      actor.role !== 'SUPER_ADMIN' &&
      actor.role !== 'CONTENT_EDITOR'
    ) {
      throw new Error('FORBIDDEN: Only Union Officers and Palace Admins can access audit logs.');
    }
    // Return copy sorted by latest timestamp
    return [...this.auditLogs].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  // Default Seed Accounts
  private seedDefaultAccounts(): void {
    const defaultAccounts = [
      {
        id: 'usr_officer_01',
        email: 'officer@ile-ife.example',
        phone: '+2348011112222',
        password: 'OfficerPass123!',
        name: 'Chief Adewale (Union Officer)',
        quarter: 'Iremo Quarter',
        role: 'UNION_OFFICER' as UserRole,
        isActive: true,
        membershipStatus: 'APPROVED' as const,
      },
      {
        id: 'usr_admin_01',
        email: 'admin@ile-ife.example',
        phone: '+2348022223333',
        password: 'AdminPass123!',
        name: 'Palace Administrator',
        quarter: 'Iremo Quarter',
        role: 'PALACE_ADMIN' as UserRole,
        isActive: true,
        membershipStatus: 'APPROVED' as const,
      },
      {
        id: 'usr_member_01',
        email: 'member@ile-ife.example',
        phone: '+2348033334444',
        password: 'MemberPass123!',
        name: 'Oluwaseun Adebayo',
        quarter: 'Ilare Quarter',
        role: 'USER' as UserRole,
        isActive: true,
        membershipStatus: 'APPROVED' as const,
      },
      {
        id: 'usr_pending_01',
        email: 'pending@ile-ife.example',
        phone: '+2348044445555',
        password: 'PendingPass123!',
        name: 'Folake Ogundele',
        quarter: 'Moore Quarter',
        role: 'USER' as UserRole,
        isActive: true,
        membershipStatus: 'PENDING' as const,
      },
    ];

    const nowStr = new Date().toISOString();

    for (const acc of defaultAccounts) {
      const { hash, salt } = this.hashPassword(acc.password);
      const u: User = {
        id: acc.id,
        email: acc.email,
        phone: acc.phone,
        passwordHash: hash,
        passwordSalt: salt,
        name: acc.name,
        quarter: acc.quarter,
        role: acc.role,
        isActive: acc.isActive,
        membershipStatus: acc.membershipStatus,
        createdAt: nowStr,
        updatedAt: nowStr,
      };
      this.users.set(u.id, u);
    }

    // Seed initial audit log
    this.recordAuditLog(
      { id: 'usr_admin_01', name: 'Palace Administrator', role: 'PALACE_ADMIN' },
      'ADMIN',
      'SYSTEM_INITIALIZED',
      undefined,
      { systemVersion: '1.0.0-phase1' }
    );
  }
}

function toPublicUser(user: User): UserPublic {
  return {
    id: user.id,
    email: user.email,
    phone: user.phone,
    name: user.name,
    quarter: user.quarter,
    role: user.role,
    isActive: user.isActive,
    membershipStatus: user.membershipStatus,
    membershipApprovedBy: user.membershipApprovedBy,
    membershipApprovedAt: user.membershipApprovedAt,
    createdAt: user.createdAt,
  };
}

// Singleton global instance for server-side persistence during app runtime
const globalForAuth = globalThis as unknown as { authService?: AuthStore };
export const authService = globalForAuth.authService ?? new AuthStore();
if (process.env.NODE_ENV !== 'production') {
  globalForAuth.authService = authService;
}
