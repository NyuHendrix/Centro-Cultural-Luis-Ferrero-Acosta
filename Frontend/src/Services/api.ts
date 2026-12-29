import { getEnv } from '@/Utils/env';

const BASE_URL = getEnv('VITE_API_URL', 'http://127.0.0.1:8000/api');

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

async function request(path: string, { method = 'GET', body, headers, signal }: RequestOptions = {}) {
  const url = path.startsWith('http') ? path : `${BASE_URL}${path}`;

  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  if (!res.ok) {
    let payload: unknown = null;
    try {
      payload = await res.json();
    } catch {
      /* respuesta sin cuerpo */
    }
    const message = payload && typeof payload === 'object' && 'message' in payload
      ? payload.message
      : undefined;
    throw new ApiError(typeof message === 'string' ? message : `Error ${res.status}`, res.status, payload);
  }

  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  get: (path: string, opts?: RequestOptions) => request(path, opts),
  post: (path: string, body: unknown, opts?: RequestOptions) => request(path, { method: 'POST', body, ...opts }),
  put: (path: string, body: unknown, opts?: RequestOptions) => request(path, { method: 'PUT', body, ...opts }),
  patch: (path: string, body: unknown, opts?: RequestOptions) => request(path, { method: 'PATCH', body, ...opts }),
  delete: (path: string, opts?: RequestOptions) => request(path, { method: 'DELETE', ...opts }),
};
