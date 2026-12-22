import { useCallback, useEffect, useState } from 'react';
import { api, getToken, setToken } from '../api/client';
import type { User } from '../../shared/types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) { setReady(true); return; }
    api.me()
      .then(({ user: me }) => setUser(me))
      .catch(() => setToken(null))
      .finally(() => setReady(true));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await api.login(email, password);
    setToken(result.token); setUser(result.user);
    return result.user;
  }, []);
  const register = useCallback(async (name: string, email: string, password: string) => {
    const result = await api.register(name, email, password);
    setToken(result.token); setUser(result.user);
    return result.user;
  }, []);
  const logout = useCallback(async () => {
    try { await api.logout(); } finally { setToken(null); setUser(null); }
  }, []);

  return { user, ready, login, register, logout, isAdmin: user?.role === 'admin' };
}
