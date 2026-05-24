import { api } from './_client.js';

export const fetchForgePlan = () => api.get('/api/dashboard/forge');
