import { api } from './api';

export interface Evento {
  id: number | string;
  titulo: string;
  descripcion?: string;
  fecha: string;
  horaInicio: string;
  horaFin?: string;
  categoria: string;
  precio: number;
  aforo: number;
  publicado?: boolean;
  estado?: string;
  [key: string]: string | number | boolean | null | undefined;
}

export const eventosService = {
  list: (params: Record<string, string | number | boolean> = {}): Promise<Evento[]> => {
    const qs = new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)])).toString();
    return api.get(`/eventos${qs ? `?${qs}` : ''}`);
  },
  listPublicados: (): Promise<Evento[]> => api.get('/eventos?publicado=true'),
  getById: (id: number | string): Promise<Evento> => api.get(`/eventos/${id}`),
  create: (data: Partial<Evento>): Promise<Evento> => api.post('/eventos', data),
  update: (id: number | string, data: Partial<Evento>): Promise<Evento> => api.put(`/eventos/${id}`, data),
  remove: (id: number | string): Promise<unknown> => api.delete(`/eventos/${id}`),
};