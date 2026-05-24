import { api } from './_client.js';

export const fetchUsers = (params = {}) => api.get('/api/users', params);
export const createUser = (payload) => api.post('/api/users', payload);
export const updateUser = (id, payload) => api.patch(`/api/users/${id}`, payload);
export const setUserRole = (id, role) => api.patch(`/api/users/${id}/role`, { role });
export const deactivateUser = (id) => api.del(`/api/users/${id}`);

export const fetchRoles = () => api.get('/api/roles');
