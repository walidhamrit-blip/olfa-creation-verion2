import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { AdminUser } from '../lib/types';

type AuthContextValue = {
  admin: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<{ admin: AdminUser }>('/api/admin/me')
      .then((data) => setAdmin(data.admin))
      .catch(() => setAdmin(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const data = await api<{ admin: AdminUser; token?: string }>('/api/admin/login', {
      method: 'POST',
      body: { email, password },
      csrf: true,
    });
    if (data.token) window.localStorage.setItem('olfa_admin_token', data.token);
    setAdmin(data.admin);
  };

  const loginWithGoogle = async () => {
    const session = await import('../lib/supabase').then((m) => m.default?.auth.getSession());
    const token = session?.data.session?.access_token;
    if (!token) throw new Error('Session Google non disponible');
    const data = await api<{ admin: AdminUser; token?: string }>('/api/admin/google', {
      method: 'POST',
      body: { access_token: token },
      csrf: true,
    });
    if (data.token) window.localStorage.setItem('olfa_admin_token', data.token);
    setAdmin(data.admin);
  };

  const logout = async () => {
    try {
      await api('/api/admin/logout', { method: 'POST', body: {}, csrf: true });
    } finally {
      window.localStorage.removeItem('olfa_admin_token');
      setAdmin(null);
    }
  };

  const hasPermission = (permission: string) =>
    Boolean(admin?.permissions.includes('*') || admin?.permissions.includes(permission));

  return (
    <AuthContext.Provider value={{ admin, loading, login, loginWithGoogle, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider');
  return ctx;
}
