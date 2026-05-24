import { api } from './_client.js';

export const fetchPlateLog = () => api.get('/api/dashboard/plate');
