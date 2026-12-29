import { api } from './api';
import { SESSION_KEY } from '@/Utils/constants';

export interface AuthUser {
  id: number | string;
  nombre: string;
  email: string;
  rol: string;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegistrationData extends LoginCredentials {
  nombre: string;
}

export const authService = {
  async login({ email, password }: LoginCredentials): Promise<AuthUser> {
    const session = await api.post('/login', {
      email: email.trim().toLowerCase(),
      password,
    });
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  },

  async register({ nombre, email, password }: RegistrationData): Promise<AuthUser> {
    const session = await api.post('/register', {
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      password,
    });
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  },

  logout() {
    localStorage.removeItem(SESSION_KEY);
  },

  getSession(): AuthUser | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  hasRole(session: AuthUser | null, roles: string[] = []) {
    if (!session) return false;
    if (!roles.length) return true;
    return roles.includes(session.rol);
  },
};