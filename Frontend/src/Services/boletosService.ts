import { api } from './api';
import { ESTADOS_BOLETO } from '@/Utils/constants';

export interface Boleto {
  id: number | string;
  eventoId: number | string;
  usuarioId: number | string | null;
  codigo: string;
  precio: number;
  estado: string;
  [key: string]: string | number | boolean | null | undefined;
}

const generarCodigo = (eventoId: number | string) =>
  `ORO-${String(eventoId).padStart(3, '0')}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

export const boletosService = {
  list: (params: Record<string, string | number | boolean> = {}): Promise<Boleto[]> => {
    const qs = new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)])).toString();
    return api.get(`/boletos${qs ? `?${qs}` : ''}`);
  },

  listByUsuario: (usuarioId: number | string): Promise<Boleto[]> => api.get(`/boletos?usuarioId=${usuarioId}`),

  listDisponiblesPorEvento: (eventoId: number | string): Promise<Boleto[]> =>
    api.get(`/boletos?eventoId=${eventoId}&estado=${ESTADOS_BOLETO.DISPONIBLE}`),

  async reservar(eventoId: number | string, usuarioId: number | string, precio: number): Promise<Boleto> {
    void precio;
    const disponibles = await boletosService.listDisponiblesPorEvento(eventoId);

    if (disponibles.length === 0) {
      const error = Object.assign(new Error('No hay boletos disponibles para este evento.'), { status: 409 });
      throw error;
    }

    return api.patch(`/boletos/${disponibles[0].id}`, {
      estado: ESTADOS_BOLETO.RESERVADO,
      usuarioId,
    });
  },

  async emitir(eventoId: number | string, precio = 0): Promise<Boleto> {
    return api.post('/boletos', {
      eventoId,
      codigo: generarCodigo(eventoId),
      precio,
      estado: ESTADOS_BOLETO.DISPONIBLE,
      usuarioId: null,
    });
  },

  update: (id: number | string, data: Partial<Boleto>): Promise<Boleto> => api.patch(`/boletos/${id}`, data),
  remove: (id: number | string): Promise<unknown> => api.delete(`/boletos/${id}`),
};