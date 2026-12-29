import { api } from './api';
import { SESSION_KEY } from '@/Utils/constants';

export const authService = {
  async login({ email, password }) {
    const session = await api.post('/login', {
      email: email.trim().toLowerCase(),
      password,
    });
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  },

  async register({ nombre, email, password }) {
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

  getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  hasRole(session, roles = []) {
    if (!session) return false;
    if (!roles.length) return true;
    return roles.includes(session.rol);
  },
};