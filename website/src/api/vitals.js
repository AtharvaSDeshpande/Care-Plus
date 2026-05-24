import { api } from './_client.js';

export const fetchDailyVitals = () => api.get('/api/dashboard/vitals');
export const fetchHealthScore = () => api.get('/api/dashboard/health-score');
export const fetchBodySystems = () => api.get('/api/dashboard/body-systems');
