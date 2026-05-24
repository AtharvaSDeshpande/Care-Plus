import { api } from './_client.js';

export const fetchDoctorSummary = () => api.get('/api/doctor/summary');
export const fetchDoctorAppointmentsToday = () => api.get('/api/doctor/appointments/today');
export const fetchDoctorAppointmentsUpcoming = () => api.get('/api/doctor/appointments/upcoming');
export const fetchDoctorAppointmentsPast = () => api.get('/api/doctor/appointments/past');
export const fetchDoctorPatients = () => api.get('/api/doctor/patients');
export const fetchDoctorPatient = (id) => api.get(`/api/doctor/patients/${id}`);
export const writeBookingNotes = (id, body) =>
  api.post(`/api/doctor/bookings/${id}/notes`, body);
