import { api } from './_client.js';

export const fetchFamilyHub = () => api.get('/api/dashboard/family-hub');
