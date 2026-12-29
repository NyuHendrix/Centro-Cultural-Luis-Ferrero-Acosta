import { api } from './api';
import { ESTADOS_RESERVA } from '@/Utils/constants';

export interface Reserva {
  id: number | string;
  usuarioId: number | string;
  espacioId: number | string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  estado: string;
  [key: string]: string | number | boolean | null | undefined;
}

interface ReservaData {
  usuarioId: number | string;
  espacioId: number | string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  [key: string]: string | number | boolean | null | undefined;
}

export const reservasService = {
  list: (params: Record<string, string | number | boolean> = {}): Promise<Reserva[]> => {
    const qs = new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)])).toString();
    return api.get(`/reservas${qs ? `?${qs}` : ''}`);
  },

  listByUsuario: (usuarioId: number | string): Promise<Reserva[]> => api.get(`/reservas?usuarioId=${usuarioId}&_sort=fecha&_order=desc`),

  listByEspacioYFecha: (espacioId: number | string | undefined, fecha: string): Promise<Reserva[]> =>
    api.get(`/reservas?espacioId=${espacioId}&fecha=${fecha}`),

  async create(data: ReservaData): Promise<Reserva> {
    const existentes: Reserva[] = await api.get(`/reservas?espacioId=${data.espacioId}&fecha=${data.fecha}`);
    const solapada = existentes.some(
      (r) =>
        r.estado !== ESTADOS_RESERVA.RECHAZADA &&
        r.estado !== ESTADOS_RESERVA.CANCELADA &&
        data.horaInicio < r.horaFin &&
        data.horaFin > r.horaInicio,
    );

    if (solapada) {
      const error = Object.assign(new Error('El espacio ya está reservado en ese horario.'), { status: 409 });
      throw error;
    }

    return api.post('/reservas', {
      ...data,
      estado: ESTADOS_RESERVA.PENDIENTE,
      creadoEn: new Date().toISOString(),
    });
  },

  update: (id: number | string, data: Partial<Reserva>): Promise<Reserva> => api.patch(`/reservas/${id}`, data),
  aprobar: (id: number | string): Promise<Reserva> => api.patch(`/reservas/${id}`, { estado: ESTADOS_RESERVA.APROBADA }),
  rechazar: (id: number | string): Promise<Reserva> => api.patch(`/reservas/${id}`, { estado: ESTADOS_RESERVA.RECHAZADA }),
  cancelar: (id: number | string): Promise<Reserva> => api.patch(`/reservas/${id}`, { estado: ESTADOS_RESERVA.CANCELADA }),
  remove: (id: number | string): Promise<unknown> => api.delete(`/reservas/${id}`),
};