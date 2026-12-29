import { api } from './api';

export interface Contenido {
  id: number | string;
  seccion: string;
  orden: number;
  titulo?: string;
  cuerpo?: string;
  imagen?: string;
  contenido?: string;
  [key: string]: string | number | boolean | null | undefined;
}

export const contenidoService = {
  list: (): Promise<Contenido[]> => api.get('/contenido?_sort=orden'),
  bySeccion: (seccion: string): Promise<Contenido[]> => api.get(`/contenido?seccion=${seccion}&_sort=orden`),
  create: (data: Partial<Contenido>): Promise<Contenido> => api.post('/contenido', data),
  update: (id: number | string, data: Partial<Contenido>): Promise<Contenido> => api.put(`/contenido/${id}`, data),
  remove: (id: number | string): Promise<unknown> => api.delete(`/contenido/${id}`),
};