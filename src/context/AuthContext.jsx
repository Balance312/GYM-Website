import { useCallback, useEffect, useMemo, useState } from 'react';
import AuthContext from './authContext';
import { clearSession, login as requestLogin, readStoredUser } from '../services/authService';
import { AUTH_USER_STORAGE_KEY } from '../services/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredUser());

  useEffect(() => {
    function handleUnauthorized() {
      setUser(null);
    }

    window.addEventListener('gym:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('gym:unauthorized', handleUnauthorized);
  }, []);

  const signIn = useCallback(async (credentials) => {
    const session = await requestLogin(credentials);
    setUser(readStoredUser() ?? session);
    return session;
  }, []);

  const signOut = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const updateUser = useCallback((partial) => {
    setUser((current) => {
      const next = { ...current, ...partial };
      localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      role: user?.role ?? null,
      signIn,
      signOut,
      updateUser,
    }),
    [user, signIn, signOut, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
