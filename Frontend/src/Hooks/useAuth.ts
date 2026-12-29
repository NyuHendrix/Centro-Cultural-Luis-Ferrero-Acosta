import { useContext } from 'react';
import { AuthContext } from '@/Context/AuthContext';

const noopAuth: import('@/Context/AuthContext').AuthContextValue = {
  user: null,
  initializing: false,
  loading: false,
  error: null,
  isAuthenticated: false,
  isAdmin: false,
  login: async () => {
    throw new Error('useAuth requiere un AuthProvider.');
  },
  register: async () => {
    throw new Error('useAuth requiere un AuthProvider.');
  },
  logout: () => undefined,
  clearError: () => undefined,
};

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    console.warn('useAuth se usó fuera de <AuthProvider>; se aplicó un fallback sin sesión.');
    return noopAuth;
  }

  return ctx;
}