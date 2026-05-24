import { api } from './_client.js';

export const fetchVisitTypes = () => api.get('/api/catalogue/visit-types');

export const fetchBookingOptions = ({ visitType = 'home', date, clinicId } = {}) =>
  api.get('/api/catalogue/booking-options', { visitType, date, clinicId });

// Legacy alias kept for any older callers
export const fetchNightSlots = (date) => fetchBookingOptions({ visitType: 'home', date });

export const fetchUpcomingAppointments = async () => {
  const data = await api.get('/api/bookings');
  return data?.items || [];
};

export const submitBooking = async (payload) => {
  const created = await api.post('/api/bookings', {
    visitType: payload.visitType,
    service: payload.service,
    serviceKind: payload.serviceKind || 'service',
    fee: payload.fee || 0,
    clinicName: payload.clinic || payload.clinicName,
    scheduledFor: payload.scheduledFor || new Date(`${payload.date}T${payload.time}:00`).toISOString(),
    timeSlot: payload.time || payload.timeSlot,
    notes: payload.notes,
  });
  return {
    confirmationId: created.confirmationId,
    confirmedAt: created.createdAt,
    ...created,
  };
};
