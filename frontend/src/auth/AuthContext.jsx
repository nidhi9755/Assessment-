import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('gather_access_token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    let active = true;
    if (!token) {
      setUser(null);
      setLoading(false);
      return () => { active = false; };
    }
    authApi.me(token)
      .then((profile) => { if (active) setUser(profile); })
      .catch(() => {
        if (active) {
          localStorage.removeItem('gather_access_token');
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token]);

  const value = useMemo(() => ({
    token,
    user,
    loading,
    async login(credentials) {
      const result = await authApi.login(credentials);
      localStorage.setItem('gather_access_token', result.access_token);
      setToken(result.access_token);
      const profile = await authApi.me(result.access_token);
      setUser(profile);
      return profile;
    },
    async register(credentials) {
      return authApi.register(credentials);
    },
    logout() {
      localStorage.removeItem('gather_access_token');
      setToken(null);
      setUser(null);
    },
  }), [token, user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
