import { api } from './_client.js';

export const fetchInsights = () => api.get('/api/dashboard/insights');
