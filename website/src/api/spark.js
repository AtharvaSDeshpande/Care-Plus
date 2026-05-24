import { api } from './_client.js';

export const fetchDailySpark = () => api.get('/api/spark/today');
export const fetchStreak = () => api.get('/api/dashboard/streak');
