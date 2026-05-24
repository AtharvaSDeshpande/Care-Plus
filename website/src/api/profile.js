import { api } from './_client.js';

export const fetchProfile = () => api.get('/api/dashboard/profile');
