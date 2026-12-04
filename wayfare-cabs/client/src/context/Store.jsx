import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../api';

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState(null);
  const timer = useRef();

  const notify = useCallback((msg) => {
    clearTimeout(timer.current);
    setToast(msg);
    timer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      // Ensure CSRF cookie exists
      await api('/auth/csrf');
      const d = await api('/auth/me');
      setUser(d.user);
    } catch { setUser(null); }
    finally { setReady(true); }
  }, []);

  const logout = useCallback(async () => {
    await api('/auth/logout', { method: 'POST' });
    setUser(null);
  }, []);

  useEffect(() => { refreshUser(); }, [refreshUser]);

  return (
    <Ctx.Provider value={{ user, setUser, ready, refreshUser, logout, notify }}>
      {children}
      {toast && <div className="toast" role="status">{toast}</div>}
    </Ctx.Provider>
  );
}

export const useStore = () => useContext(Ctx);
