import { api } from './_client.js';

export const fetchReceptionToday = () => api.get('/api/reception/today');
export const fetchReceptionBookings = (params = {}) => api.get('/api/reception/bookings', params);
export const createReceptionBooking = (payload) => api.post('/api/reception/bookings', payload);
export const checkInBooking = (id) => api.post(`/api/reception/bookings/${id}/check-in`);
export const rescheduleBooking = (id, body) =>
  api.patch(`/api/reception/bookings/${id}/reschedule`, body);
export const cancelBooking = (id) => api.post(`/api/reception/bookings/${id}/cancel`);
export const fetchDoctorScheduleForReception = (doctorId, day) =>
  api.get(`/api/reception/doctors/${doctorId}/schedule`, { day });
