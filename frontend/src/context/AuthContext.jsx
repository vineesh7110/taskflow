import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setSessionExpiredHandler, tokenStore } from '../api/client.js';
import { authApi } from '../api/index.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

/** status: 'loading' | 'guest' | 'signed-out' | 'authenticated' | 'unreachable' */
export function AuthProvider({ children }) {
  const showToast = useToast();
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(() => (tokenStore.get() ? 'loading' : 'guest'));

  const endSession = useCallback((nextStatus) => {
    tokenStore.clear();
    setUser(null);
    setStatus(nextStatus);
  }, []);
  const logout = useCallback(() => endSession('signed-out'), [endSession]);

  const restoreSession = useCallback(async () => {
    setStatus('loading');
    try {
      const { data } = await authApi.profile();
      setUser(data.user);
      setStatus('authenticated');
    } catch (err) {
      // Keep the token when the server is only unreachable, so a retry can succeed.
      if (err.status !== 401) setStatus('unreachable');
    }
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      endSession('guest');
      showToast('Your session has expired. Please log in again.', 'error');
    });
    if (tokenStore.get()) restoreSession();
  }, [endSession, restoreSession, showToast]);

  const login = useCallback(async (credentials) => {
    const { data } = await authApi.login(credentials);
    tokenStore.set(data.token);
    setUser(data.user);
    setStatus('authenticated');
  }, []);

  const value = useMemo(
    () => ({ user, status, login, logout, retry: restoreSession }),
    [user, status, login, logout, restoreSession],
  );
  return <AuthContext value={value}>{children}</AuthContext>;
}
