export type UserRole =
  | 'USER'
  | 'MEMBER'
  | 'CHIEF'
  | 'CONTENT_EDITOR'
  | 'NEWS_AUTHOR'
  | 'UNION_OFFICER'
  | 'PALACE_ADMIN'
  | 'VENDOR'
  | 'SUPER_ADMIN';

export type AccountStatus = 'enabled' | 'disabled' | 'deleted';

export type MembershipStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type AuditCategory = 'ADMIN' | 'FINANCIAL' | 'AUTH' | 'MEMBERSHIP';

export interface User {
  id: string;
  email?: string;
  phone?: string;
  name: string;
  quarter?: string;
  passwordHash: string;
  passwordSalt: string;
  role: UserRole;
  roles?: UserRole[];
  accountStatus?: AccountStatus;
  isActive: boolean; // Must be true after OTP verification
  membershipStatus: MembershipStatus;
  membershipApprovedBy?: string;
  membershipApprovedAt?: string;
  otpCode?: string;
  otpExpiresAt?: string;
  resetToken?: string;
  resetTokenExpiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserPublic {
  id: string;
  email?: string;
  phone?: string;
  name: string;
  quarter?: string;
  role: UserRole;
  roles?: UserRole[];
  accountStatus?: AccountStatus;
  updatedAt?: string;
  isActive: boolean;
  membershipStatus: MembershipStatus;
  membershipApprovedBy?: string;
  membershipApprovedAt?: string;
  createdAt: string;
}

export interface Session {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: number; // Unix timestamp in ms
  refreshTokenExpiresAt: number; // Unix timestamp in ms
  user: UserPublic;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  category: AuditCategory;
  targetId?: string;
  details: Record<string, unknown>;
}

export interface RateLimitStatus {
  blocked: boolean;
  remainingAttempts: number;
  blockedUntilMs?: number;
  resetInSeconds?: number;
}
