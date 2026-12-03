import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  useEffect(() => {
    if (localStorage.getItem('studyflow_token')) {
      api.get('/auth/me').then(r => setUser(r.data.user)).catch(() => {
        localStorage.removeItem('studyflow_token');
      }).finally(() => setChecking(false));
    } else setChecking(false);
  }, []);
  const authenticate = data => {
    localStorage.setItem('studyflow_token', data.token);
    setUser(data.user);
  };
  const logout = () => { localStorage.removeItem('studyflow_token'); setUser(null); };
  return <AuthContext.Provider value={{ user, checking, authenticate, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
