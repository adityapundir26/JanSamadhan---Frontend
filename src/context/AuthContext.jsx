import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

// Context API: shares the logged-in user with every component
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore an access token, rotating the HTTP-only refresh cookie if needed.
  useEffect(() => {
    const token = localStorage.getItem('token');
    const restore = token
      ? api('/api/auth/me')
      : api('/api/auth/refresh', { method: 'POST' });
    restore.then((data) => setUser(data.user))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  const authenticate = async (path, body) => {
    const data = await api(path, { method: 'POST', body });
    localStorage.setItem('token', data.token);
    setUser(data.user);
    return data.user;
  };

  const login = (email, password) => authenticate('/api/auth/login', { email, password });
  const register = (name, email, password) => authenticate('/api/auth/register', { name, email, password });
  const logout = async () => {
    try { await api('/api/auth/logout', { method: 'POST' }); } catch { /* Clear local session even offline. */ }
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
