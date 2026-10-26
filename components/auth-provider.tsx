'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserPublic, Session } from '@/lib/auth/types';

interface AuthContextType {
  user: UserPublic | null;
  session: Session | null;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  register: (data: { email?: string; phone?: string; password: string; name: string; quarter?: string }) => Promise<{ otpCode: string }>;
  verifyOtp: (identifier: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  getAuthHeader: () => Record<string, string>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_STORAGE_SESSION_KEY = 'igbe_laara_ikorodu_auth_session';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserPublic | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize session from localStorage or verify with /api/auth/me
  const initAuth = useCallback(async () => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_SESSION_KEY);
      if (stored) {
        const parsedSession: Session = JSON.parse(stored);
        if (parsedSession.accessToken) {
          const res = await fetch('/api/auth/me', {
            headers: {
              Authorization: `Bearer ${parsedSession.accessToken}`,
            },
          });
          if (res.ok) {
            const data = await res.json();
            setUser(data.user);
            setSession(parsedSession);
            setIsLoading(false);
            return;
          } else if (parsedSession.refreshToken) {
            // Try refresh
            const refreshRes = await fetch('/api/auth/refresh', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ refreshToken: parsedSession.refreshToken }),
            });
            if (refreshRes.ok) {
              const refreshData = await refreshRes.json();
              setUser(refreshData.session.user);
              setSession(refreshData.session);
              localStorage.setItem(LOCAL_STORAGE_SESSION_KEY, JSON.stringify(refreshData.session));
              setIsLoading(false);
              return;
            }
          }
        }
      }
    } catch (e) {
      console.error('Failed to restore auth session:', e);
    }
    localStorage.removeItem(LOCAL_STORAGE_SESSION_KEY);
    setUser(null);
    setSession(null);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  const saveSession = (newSession: Session) => {
    setSession(newSession);
    setUser(newSession.user);
    localStorage.setItem(LOCAL_STORAGE_SESSION_KEY, JSON.stringify(newSession));
  };

  const login = async (identifier: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Login failed');
    }

    saveSession(data.session);
  };

  const register = async (regData: {
    email?: string;
    phone?: string;
    password: string;
    name: string;
    quarter?: string;
  }) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(regData),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Registration failed');
    }

    return { otpCode: data.otpCode };
  };

  const verifyOtp = async (identifier: string, code: string) => {
    const res = await fetch('/api/auth/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, code }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'OTP verification failed');
    }

    saveSession(data.session);
  };

  const logout = async () => {
    if (session?.accessToken) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${session.accessToken}` },
        });
      } catch (e) {
        console.error('Error during logout API call:', e);
      }
    }
    localStorage.removeItem(LOCAL_STORAGE_SESSION_KEY);
    setUser(null);
    setSession(null);
  };

  const refreshAuth = async () => {
    if (session?.accessToken) {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${session.accessToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    }
  };

  const getAuthHeader = (): Record<string, string> => {
    const headers: Record<string, string> = {};
    if (session?.accessToken) {
      headers['Authorization'] = `Bearer ${session.accessToken}`;
    }
    return headers;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        login,
        register,
        verifyOtp,
        logout,
        refreshAuth,
        getAuthHeader,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
