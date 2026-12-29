import { api } from './api';

export interface Noticia {
  id: number | string;
  titulo: string;
  fecha: string;
  resumen?: string;
  contenido?: string;
  imagen?: string;
  autor?: string;
  [key: string]: string | number | boolean | null | undefined;
}

export const noticiasService = {
  list: (params: Record<string, string | number | boolean> = {}): Promise<Noticia[]> => {
    const qs = new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)])).toString();
    return api.get(`/noticias${qs ? `?${qs}` : ''}`);
  },
  latest: (n = 3): Promise<Noticia[]> => api.get(`/noticias?_sort=fecha&_order=desc&_limit=${n}`),
  getById: (id: number | string | undefined): Promise<Noticia> => api.get(`/noticias/${id}`),
  create: (data: Partial<Noticia>): Promise<Noticia> => api.post('/noticias', data),
  update: (id: number | string, data: Partial<Noticia>): Promise<Noticia> => api.put(`/noticias/${id}`, data),
  remove: (id: number | string): Promise<unknown> => api.delete(`/noticias/${id}`),
};