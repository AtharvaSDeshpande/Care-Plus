import { api } from './_client.js';

export const fetchLabSummary = () => api.get('/api/lab/summary');
export const fetchLabPending = () => api.get('/api/lab/pending');
export const fetchLabReports = () => api.get('/api/lab/reports');
