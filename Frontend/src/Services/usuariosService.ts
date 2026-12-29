import { api } from './api';

export interface Usuario {
  id: number | string;
  nombre: string;
  email: string;
  rol: string;
  [key: string]: string | number | boolean | null | undefined;
}

export const usuariosService = {
  list: (): Promise<Usuario[]> => api.get('/usuarios'),
  getById: (id: number | string): Promise<Usuario> => api.get(`/usuarios/${id}`),
  create: (data: Partial<Usuario>): Promise<Usuario> => api.post('/usuarios', data),
  update: (id: number | string, data: Partial<Usuario>): Promise<Usuario> => api.put(`/usuarios/${id}`, data),
  remove: (id: number | string): Promise<unknown> => api.delete(`/usuarios/${id}`),
};