import { createContext, useCallback, useEffect, useMemo, useReducer } from 'react';
import { authService } from '@/Services/authService';

interface AuthState {
  user: import('@/Services/authService').AuthUser | null;
  initializing: boolean;
  loading: boolean;
  error: string | null;
}

type AuthAction =
  | { type: 'INIT_DONE'; payload: import('@/Services/authService').AuthUser | null }
  | { type: 'REQUEST' }
  | { type: 'SUCCESS'; payload: import('@/Services/authService').AuthUser }
  | { type: 'FAILURE'; payload: string | null }
  | { type: 'LOGOUT' };

export interface AuthContextValue extends AuthState {
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (credentials: { email: string; password: string }) => Promise<import('@/Services/authService').AuthUser>;
  register: (data: { nombre: string; email: string; password: string }) => Promise<import('@/Services/authService').AuthUser>;
  logout: () => void;
  clearError: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

const initialState = {
  user: null,
  initializing: true,
  loading: false,
  error: null,
};

function reducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'INIT_DONE':
      return { ...state, user: action.payload, initializing: false };
    case 'REQUEST':
      return { ...state, loading: true, error: null };
    case 'SUCCESS':
      return { ...state, loading: false, user: action.payload, error: null };
    case 'FAILURE':
      return { ...state, loading: false, error: action.payload };
    case 'LOGOUT':
      return { ...state, user: null, error: null, loading: false };
    default:
      return state;
  }
}

export function AuthProvider({ children }: { children: import('react').ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    dispatch({ type: 'INIT_DONE', payload: authService.getSession() });
  }, []);

  const login = useCallback(async (credenciales: { email: string; password: string }) => {
    dispatch({ type: 'REQUEST' });
    try {
      const user = await authService.login(credenciales);
      dispatch({ type: 'SUCCESS', payload: user });
      return user;
    } catch (error) {
      dispatch({ type: 'FAILURE', payload: error instanceof Error ? error.message : String(error) });
      throw error;
    }
  }, []);

  const register = useCallback(async (datos: { nombre: string; email: string; password: string }) => {
    dispatch({ type: 'REQUEST' });
    try {
      const user = await authService.register(datos);
      dispatch({ type: 'SUCCESS', payload: user });
      return user;
    } catch (error) {
      dispatch({ type: 'FAILURE', payload: error instanceof Error ? error.message : String(error) });
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    dispatch({ type: 'LOGOUT' });
  }, []);

  const value: AuthContextValue = useMemo(
    () => ({
      ...state,
      isAuthenticated: Boolean(state.user),
      isAdmin: state.user?.rol === 'admin',
      login,
      register,
      logout,
      clearError: () => dispatch({ type: 'FAILURE', payload: null }),
    }),
    [state, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}