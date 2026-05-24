import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { fetchMe, login as apiLogin, signup as apiSignup, logout as apiLogout } from '../api/auth.js';
import { tokenStore, onAuthLost } from '../api/_client.js';

/**
 * AuthContext — single source of truth for the current session.
 *
 * - Boots from localStorage so a refresh keeps the user logged in.
 * - Validates the cached user against /auth/me on first render; if the
 *   access token is dead and the refresh token also fails, we silently
 *   log out so ProtectedRoute can send the visitor to /signup.
 * - Subscribes to the api client's "auth-lost" channel so any 401 retry
 *   that fails kicks the user out from anywhere in the app.
 */

const AuthContext = createContext({
  user: null,
  loading: true,
  signup: async () => {},
  login: async () => {},
  logout: async () => {},
  refresh: async () => {},
  hasPermission: () => false,
  hasRole: () => false,
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => tokenStore.user());
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const { access } = tokenStore.get();
    if (!access) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const { user: fresh } = await fetchMe();
      tokenStore.set({ user: fresh });
      setUser(fresh);
      return fresh;
    } catch (_) {
      tokenStore.clear();
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    return onAuthLost(() => setUser(null));
  }, [refresh]);

  const signup = useCallback(async (payload) => {
    const u = await apiSignup(payload);
    setUser(u);
    return u;
  }, []);

  const login = useCallback(async (email, password) => {
    const u = await apiLogin(email, password);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(async () => {
    await apiLogout();
    setUser(null);
  }, []);

  const value = useMemo(() => {
    const perms = new Set(user?.permissions || []);
    return {
      user,
      loading,
      signup,
      login,
      logout,
      refresh,
      hasPermission: (code) => perms.has(code),
      hasRole: (...roles) => (user ? roles.includes(user.role) : false),
    };
  }, [user, loading, signup, login, logout, refresh]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
