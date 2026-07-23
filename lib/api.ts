'use client';

const BASE = '/api';

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

interface ApiOptions extends RequestInit {
  json?: unknown;
  auth?: string | null; // bearer access token, if managed client-side
}

async function api<T = any>(path: string, options: ApiOptions = {}): Promise<T> {
  const { json, auth, headers, ...rest } = options;
  const csrfToken = getCookie('csrfToken');

  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: {
      ...(json ? { 'Content-Type': 'application/json' } : {}),
      ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
      ...(auth ? { Authorization: `Bearer ${auth}` } : {}),
      ...headers,
    },
    body: json ? JSON.stringify(json) : options.body,
    ...rest,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    throw new Error((data && data.error) || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export const apiClient = {
  get: <T = any>(path: string, auth?: string | null) => api<T>(path, { method: 'GET', auth }),
  post: <T = any>(path: string, json?: unknown, auth?: string | null) => api<T>(path, { method: 'POST', json, auth }),
  put: <T = any>(path: string, json?: unknown, auth?: string | null) => api<T>(path, { method: 'PUT', json, auth }),
  patch: <T = any>(path: string, json?: unknown, auth?: string | null) => api<T>(path, { method: 'PATCH', json, auth }),
  delete: <T = any>(path: string, auth?: string | null) => api<T>(path, { method: 'DELETE', auth }),
  upload: <T = any>(path: string, formData: FormData, auth?: string | null) =>
    api<T>(path, { method: 'POST', body: formData, auth }),
};

export function formatFileSize(mb: number): string {
  if (!mb) return '—';
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`;
  return `${mb.toFixed(0)} MB`;
}

export function formatPrice(cents: number): string {
  if (!cents) return 'Free';
  return `$${(cents / 100).toFixed(2)}`;
}
