import { api } from './api';

export interface Espacio {
  id: number | string;
  nombre: string;
  tipo: string;
  capacidad: number;
  precioHora: number;
  descripcion?: string;
  disponible?: boolean;
  [key: string]: string | number | boolean | null | undefined;
}

export const espaciosService = {
  list: (params: Record<string, string | number | boolean> = {}): Promise<Espacio[]> => {
    const qs = new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)])).toString();
    return api.get(`/espacios${qs ? `?${qs}` : ''}`);
  },
  getById: (id: number | string | undefined): Promise<Espacio> => api.get(`/espacios/${id}`),
  create: (data: Partial<Espacio>): Promise<Espacio> => api.post('/espacios', data),
  update: (id: number | string, data: Partial<Espacio>): Promise<Espacio> => api.put(`/espacios/${id}`, data),
  remove: (id: number | string): Promise<unknown> => api.delete(`/espacios/${id}`),
};