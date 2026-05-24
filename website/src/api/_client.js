/**
 * Thin fetch-based HTTP client for the CarePlus backend.
 *
 * - Reads the access token from localStorage on every request (so a refresh
 *   inside another tab is picked up).
 * - Auto-retries one time on 401 by hitting /auth/refresh with the stored
 *   refresh token. If that also fails, we clear auth state and bubble up so
 *   the AuthProvider's interceptor can boot the user to /login.
 */

const BASE =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, '') || 'http://localhost:4000';

const STORAGE = {
  access: 'careplus:access',
  refresh: 'careplus:refresh',
  user: 'careplus:user',
};

export const tokenStore = {
  get: () => ({
    access: localStorage.getItem(STORAGE.access),
    refresh: localStorage.getItem(STORAGE.refresh),
  }),
  set: ({ access, refresh, user }) => {
    if (access !== undefined) localStorage.setItem(STORAGE.access, access);
    if (refresh !== undefined) localStorage.setItem(STORAGE.refresh, refresh);
    if (user !== undefined) localStorage.setItem(STORAGE.user, JSON.stringify(user));
  },
  user: () => {
    try {
      const raw = localStorage.getItem(STORAGE.user);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  },
  clear: () => {
    localStorage.removeItem(STORAGE.access);
    localStorage.removeItem(STORAGE.refresh);
    localStorage.removeItem(STORAGE.user);
  },
};

let refreshInFlight = null;
const refreshAccess = async () => {
  if (refreshInFlight) return refreshInFlight;
  const { refresh } = tokenStore.get();
  if (!refresh) return null;
  refreshInFlight = fetch(`${BASE}/api/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: refresh }),
  })
    .then(async (r) => {
      if (!r.ok) return null;
      const body = await r.json();
      tokenStore.set({
        access: body.accessToken,
        refresh: body.refreshToken,
        user: body.user,
      });
      return body.accessToken;
    })
    .catch(() => null)
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
};

const listeners = new Set();
export const onAuthLost = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const broadcastAuthLost = () => {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch (_) {
      /* ignore */
    }
  });
};

const buildUrl = (path, query) => {
  const url = new URL(path.startsWith('http') ? path : `${BASE}${path}`);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    }
  }
  return url.toString();
};

const send = async (method, path, { body, query, retryOn401 = true, signal } = {}) => {
  const { access } = tokenStore.get();
  const headers = { 'Content-Type': 'application/json' };
  if (access) headers.Authorization = `Bearer ${access}`;

  const res = await fetch(buildUrl(path, query), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  if (res.status === 401 && retryOn401) {
    const next = await refreshAccess();
    if (next) return send(method, path, { body, query, retryOn401: false, signal });
    tokenStore.clear();
    broadcastAuthLost();
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = data?.code || data?.error;
    err.details = data?.details;
    throw err;
  }
  return data;
};

export const api = {
  get: (path, query, opts) => send('GET', path, { query, ...opts }),
  post: (path, body, opts) => send('POST', path, { body, ...opts }),
  patch: (path, body, opts) => send('PATCH', path, { body, ...opts }),
  del: (path, opts) => send('DELETE', path, opts),
};
