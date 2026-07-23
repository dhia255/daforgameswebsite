'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiClient } from './api';

export type User = {
  id: string;
  username: string;
  email: string;
  role: 'user' | 'moderator' | 'admin';
  avatar_url?: string;
  preferred_language?: string;
};

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  accessToken: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiClient.get<{ user: User }>('/auth/me', accessToken);
      setUser(data.user);
    } catch {
      setUser(null);
    }
  }, [accessToken]);

  useEffect(() => {
    // Attempt a silent refresh on load using the httpOnly refresh cookie.
    (async () => {
      try {
        const data = await apiClient.post<{ accessToken: string }>('/auth/refresh');
        setAccessToken(data.accessToken);
        const me = await apiClient.get<{ user: User }>('/auth/me', data.accessToken);
        setUser(me.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (email: string, password: string) => {
    const data = await apiClient.post<{ accessToken: string; user: User }>('/auth/login', { email, password });
    setAccessToken(data.accessToken);
    setUser(data.user);
  };

  const logout = async () => {
    await apiClient.post('/auth/logout', undefined, accessToken);
    setAccessToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, accessToken, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
