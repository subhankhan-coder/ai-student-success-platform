import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import authService from '../services/authService';
import { getErrorMessage } from '../services/api';

export const AuthContext = createContext(null);

const readStoredUser = () => {
  const raw = localStorage.getItem('user') || sessionStorage.getItem('user');
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(true);

  const persist = (token, userData, rememberMe) => {
    const store = rememberMe ? localStorage : sessionStorage;
    const other = rememberMe ? sessionStorage : localStorage;
    store.setItem('token', token);
    store.setItem('user', JSON.stringify(userData));
    other.removeItem('token');
    other.removeItem('user');
  };

  const clearStorage = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
  };

  useEffect(() => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    authService
      .me()
      .then((res) => setUser(res.data.user))
      .catch(() => {
        clearStorage();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async ({ email, password, role, rememberMe }) => {
    try {
      const res = await authService.login({ email, password, role, rememberMe });
      const { token, user: userData } = res.data;
      persist(token, userData, rememberMe);
      setUser(userData);
      return { success: true, user: userData };
    } catch (err) {
      return { success: false, message: getErrorMessage(err), errors: err?.response?.data?.details };
    }
  }, []);

  const register = useCallback(async (payload) => {
    try {
      const res = await authService.register(payload);
      const { token, user: userData } = res.data;
      persist(token, userData, false);
      setUser(userData);
      return { success: true, user: userData };
    } catch (err) {
      return { success: false, message: getErrorMessage(err), errors: err?.response?.data?.details };
    }
  }, []);

  const logout = useCallback(() => {
    clearStorage();
    setUser(null);
    authService.logout().catch(() => {});
  }, []);

  const updateUser = useCallback((partial) => {
    setUser((prev) => {
      const next = { ...prev, ...partial };
      const store = localStorage.getItem('user') ? localStorage : sessionStorage;
      store.setItem('user', JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, updateUser, isAuthenticated: !!user }),
    [user, loading, login, register, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
