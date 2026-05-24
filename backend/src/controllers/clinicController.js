import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Static clinic catalogue + per-clinic doctor roster generator.
 * In production these would be Mongo collections fed by a partnerships team;
 * for the MVP they're served from this controller so the booking flow works
 * without seeding hundreds of doctors.
 */
const CLINICS = [
  {
    id: 'manipal-whitefield',
    name: 'Manipal Hospital · Whitefield',
    address: '143/2, EPIP Industrial Area, Whitefield',
    city: 'Bengaluru',
    distanceKm: 2.4,
    rating: 4.7,
    reviews: 1248,
    hours: 'Mon–Sun · 8 AM – 10 PM',
    specialties: ['General medicine', 'Cardiology', 'Paediatrics', 'Imaging'],
  },
  {
    id: 'apollo-bannerghatta',
    name: 'Apollo Clinic · Bannerghatta',
    address: '154/11, Bannerghatta Main Rd',
    city: 'Bengaluru',
    distanceKm: 6.1,
    rating: 4.8,
    reviews: 942,
    hours: 'Mon–Sat · 7 AM – 9 PM',
    specialties: ['Full body checkup', 'Gynecology', 'Endocrinology'],
  },
  {
    id: 'fortis-cunningham',
    name: 'Fortis Clinic · Cunningham Road',
    address: '14, Cunningham Rd, Vasanth Nagar',
    city: 'Bengaluru',
    distanceKm: 8.8,
    rating: 4.6,
    reviews: 612,
    hours: 'Mon–Sat · 8 AM – 8 PM',
    specialties: ['Dermatology', 'Dental', 'Diagnostics'],
  },
  {
    id: 'careplus-indiranagar',
    name: 'CarePlus Clinic · Indiranagar',
    address: '12th Main, HAL 2nd Stage',
    city: 'Bengaluru',
    distanceKm: 4.2,
    rating: 4.9,
    reviews: 386,
    hours: 'Daily · 7 AM – 11 PM',
    specialties: ['GP', 'Vaccinations', 'Mental health', 'Diet'],
  },
];

const HOME_SERVICES = [
  { id: 'phlebotomy', name: 'Lab sample at home', duration: '25 min', icon: 'bloodtype', priceFrom: 0 },
  { id: 'doctor-home', name: 'Doctor home visit', duration: '40 min', icon: 'stethoscope', priceFrom: 1499 },
  { id: 'nurse', name: 'Nurse visit (injection / wound care)', duration: '30 min', icon: 'syringe', priceFrom: 499 },
  { id: 'physio', name: 'Physiotherapy at home', duration: '45 min', icon: 'physio', priceFrom: 999 },
  { id: 'vitals', name: 'Cardio-metabolic sweep', duration: '45 min', icon: 'heart', priceFrom: 1299 },
  { id: 'iv', name: 'Recovery IV drip', duration: '60 min', icon: 'iv', priceFrom: 1999 },
];

const ONLINE_SERVICES = [
  { id: 'gp-video', name: 'General doctor video call', duration: '15 min', icon: 'stethoscope', priceFrom: 299 },
  { id: 'specialist-video', name: 'Specialist video consult', duration: '20 min', icon: 'video', priceFrom: 599 },
  { id: 'paediatric-video', name: 'Paediatrician video call', duration: '20 min', icon: 'child', priceFrom: 599 },
  { id: 'mental', name: 'Mental health counsellor', duration: '45 min', icon: 'mental', priceFrom: 999 },
  { id: 'diet', name: 'Diet & nutrition', duration: '30 min', icon: 'diet', priceFrom: 499 },
  { id: 'second-opinion', name: 'Second opinion · report review', duration: '30 min', icon: 'report', priceFrom: 1499 },
];

const CLINIC_PACKAGES = [
  { id: 'full-checkup', name: 'Full body checkup', duration: '90 min', icon: 'checkup', priceFrom: 2499 },
  { id: 'imaging-clinic', name: 'X-ray, USG or MRI', duration: '30 min', icon: 'imaging', priceFrom: 999 },
  { id: 'vaccination-clinic', name: 'Adult vaccination', duration: '15 min', icon: 'syringe', priceFrom: 799 },
];

const VISIT_TYPES = [
  { id: 'home', name: 'Home Visit', icon: 'home', subtitle: 'Doctor or lab at your door', eta: '38 min' },
  { id: 'online', name: 'Online Consult', icon: 'video', subtitle: 'Talk to a doctor over video', eta: '5 min' },
  { id: 'clinic', name: 'Clinic Visit', icon: 'clinic', subtitle: 'Visit a partner clinic near you', eta: 'Today' },
];

const FIRST = ['Aarav', 'Priya', 'Vikram', 'Anjali', 'Rohan', 'Neha', 'Karan', 'Divya'];
const LAST = ['Sharma', 'Verma', 'Iyer', 'Mehta', 'Reddy', 'Kapoor', 'Nair', 'Patel'];
const SPEC = [
  { id: 'gp', specialty: 'General medicine', icon: 'stethoscope' },
  { id: 'cardio', specialty: 'Cardiology', icon: 'heart' },
  { id: 'gyne', specialty: 'Gynecology', icon: 'female' },
  { id: 'derm', specialty: 'Dermatology', icon: 'derm' },
  { id: 'paed', specialty: 'Paediatrics', icon: 'child' },
  { id: 'endo', specialty: 'Endocrinology', icon: 'metabolic' },
  { id: 'ortho', specialty: 'Orthopaedics', icon: 'ortho' },
  { id: 'dental', specialty: 'Dental', icon: 'dental' },
];
const FEES = [399, 499, 599, 699, 799, 899, 999, 1199];

const seededAt = (seed, len) => seed % len;
const seed = (key) => {
  let h = 0;
  for (let i = 0; i < key.length; i += 1) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return h;
};

const rosterForClinic = (clinicId) =>
  SPEC.map((s, i) => {
    const k = seed(`${clinicId}-${s.id}-${i}`);
    const first = FIRST[seededAt(k, FIRST.length)];
    const last = LAST[seededAt(k >> 3, LAST.length)];
    return {
      id: `${clinicId}-${s.id}`,
      kind: 'doctor',
      name: `Dr. ${first} ${last}`,
      initials: `${first[0]}${last[0]}`,
      specialty: s.specialty,
      subtitle: `${s.specialty} · ${5 + seededAt(k, 22)} yrs · ★4.${5 + seededAt(k >> 5, 4)}`,
      icon: s.icon,
      duration: `${15 + seededAt(k >> 7, 3) * 5} min`,
      priceFrom: FEES[seededAt(k >> 9, FEES.length)],
      experienceYears: 5 + seededAt(k, 22),
      rating: 4.5 + seededAt(k >> 5, 4) / 10,
      reviews: 80 + seededAt(k >> 11, 2000),
      languages: ['English', 'Hindi'],
    };
  });

const generateSlots = (visitType, dateStr) => {
  const ranges = {
    home: { start: 9, end: 22, step: 60 },
    online: { start: 7, end: 23, step: 30 },
    clinic: { start: 9, end: 19, step: 60 },
  };
  const range = ranges[visitType] || ranges.home;
  const times = [];
  for (let m = range.start * 60; m <= range.end * 60; m += range.step) {
    const h = Math.floor(m / 60);
    const mm = m % 60;
    times.push(`${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`);
  }
  const dateSeed = seed(`${visitType}-${dateStr || 'today'}`);
  return times.map((time, idx) => {
    const k = dateSeed + idx * 17;
    const capacity = 1 + (k % (visitType === 'online' ? 5 : 3));
    const booked = k % (capacity + 1);
    return {
      id: `${visitType}-${dateStr || 'today'}-${time}`,
      time,
      capacity,
      remaining: Math.max(0, capacity - booked),
      modality: visitType === 'home' ? 'At-home' : visitType === 'online' ? 'Video call' : 'Reserved slot',
      specialist: `${FIRST[k % FIRST.length]} ${LAST[(k >> 3) % LAST.length]}`,
      isLateHome: visitType === 'home' && time >= '20:00',
    };
  });
};

export const listClinics = asyncHandler((_req, res) => res.json(CLINICS));
export const listVisitTypes = asyncHandler((_req, res) => res.json(VISIT_TYPES));

export const getBookingOptions = asyncHandler((req, res) => {
  const visitType = req.query.visitType || 'home';
  const date = req.query.date || null;
  const clinicId = req.query.clinicId || null;

  let services;
  if (visitType === 'clinic') {
    const roster = rosterForClinic(clinicId || 'default');
    services = [...roster, ...CLINIC_PACKAGES.map((p) => ({ ...p, kind: 'package' }))];
  } else {
    services = (visitType === 'online' ? ONLINE_SERVICES : HOME_SERVICES).map((s) => ({
      ...s,
      kind: 'service',
    }));
  }
  res.json({
    visitType,
    clinicId,
    date,
    services,
    slots: generateSlots(visitType, date),
  });
});
