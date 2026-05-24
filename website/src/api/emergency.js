import { api } from './_client.js';

export const fetchEmergencyContacts = () => api.get('/api/dashboard/emergency');
