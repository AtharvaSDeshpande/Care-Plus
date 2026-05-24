import { api } from './_client.js';

export const fetchDoctors = async () => {
  const data = await api.get('/api/doctors');
  return (data?.items || []).map((d) => ({
    id: d.id,
    name: d.name,
    initials: d.name?.split(' ').filter(Boolean).slice(-2).map((p) => p[0]).join('').toUpperCase() || '',
    specialty: d.specialty,
    specialtyId: (d.specialty || '').toLowerCase().split(/\s+/)[0],
    experienceYears: d.experienceYears,
    rating: d.rating,
    reviews: d.reviews || 0,
    consultsCompleted: 0,
    languages: d.languages || [],
    onlineNow: Boolean(d.onlineNow),
    etaMinutes: d.etaMinutes || 12,
    feeINR: d.consultFee,
    hospital: d.hospital,
  }));
};

export const fetchSpecialties = async () => {
  const data = await api.get('/api/doctors');
  const set = new Map();
  for (const d of data?.items || []) {
    if (d.specialty && !set.has(d.specialty)) {
      set.set(d.specialty, {
        id: d.specialty.toLowerCase().split(/\s+/)[0],
        name: d.specialty,
        icon: 'MedicalServicesRounded',
      });
    }
  }
  return Array.from(set.values());
};
