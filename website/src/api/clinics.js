import { api } from './_client.js';

// Frontend pages import this as `fetchClinics`. Kept as the canonical name.
export const fetchClinics = () => api.get('/api/catalogue/clinics');
// Backwards-compatible alias.
export const fetchClinicsCatalogue = fetchClinics;
