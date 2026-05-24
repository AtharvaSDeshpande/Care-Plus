import { api } from './_client.js';

export const fetchAdminStats = () => api.get('/api/admin/stats');

export const createDoctorAccount = (payload) => api.post('/api/admin/doctors', payload);
export const createNurseAccount = (payload) => api.post('/api/admin/nurses', payload);
export const createLabAccount = (payload) => api.post('/api/admin/labs', payload);

export const fetchNurses = () => api.get('/api/admin/nurses');
export const fetchAuditLogs = (params = {}) => api.get('/api/admin/audit', params);
