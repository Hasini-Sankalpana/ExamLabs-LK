import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, TOKEN_KEY } from '../lib/api';
import { ROLES } from '../lib/roles';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(getToken);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getToken()));
  // Login modal: open/closed, plus where to go after a successful sign-in.
  const [loginModal, setLoginModal] = useState({ open: false, redirectTo: null });

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const startSession = useCallback(({ token: newToken, user: newUser }) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    setUser(newUser);
  }, []);

  // Restore the session on page load.
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    api
      .get('/auth/me')
      .then(({ data }) => !cancelled && setUser(data.user))
      .catch(() => !cancelled && logout())
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // Only on first load: later logins set the user directly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    window.addEventListener('auth:expired', logout);
    return () => window.removeEventListener('auth:expired', logout);
  }, [logout]);

  const openLogin = useCallback((redirectTo = null) => setLoginModal({ open: true, redirectTo }), []);
  const closeLogin = useCallback(() => setLoginModal({ open: false, redirectTo: null }), []);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAdmin: user?.role === ROLES.ADMIN,
      startSession,
      setUser,
      logout,
      loginModal,
      openLogin,
      closeLogin,
    }),
    [token, user, loading, startSession, logout, loginModal, openLogin, closeLogin],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};
