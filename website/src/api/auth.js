import { api, tokenStore } from './_client.js';

const persist = (response) => {
  tokenStore.set({
    access: response.accessToken,
    refresh: response.refreshToken,
    user: response.user,
  });
  return response.user;
};

export const signup = async (payload) => {
  const r = await api.post('/api/auth/signup', payload, { retryOn401: false });
  return persist(r);
};

export const login = async (email, password) => {
  const r = await api.post('/api/auth/login', { email, password }, { retryOn401: false });
  return persist(r);
};

export const logout = async () => {
  const { refresh } = tokenStore.get();
  try {
    if (refresh) await api.post('/api/auth/logout', { refreshToken: refresh }, { retryOn401: false });
  } finally {
    tokenStore.clear();
  }
};

export const fetchMe = () => api.get('/api/auth/me');
