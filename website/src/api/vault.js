import { api } from './_client.js';

export const fetchVaultReports = async () => {
  const data = await api.get('/api/reports');
  // Existing pages expect an array directly, not { items }
  return Array.isArray(data) ? data : data?.items || [];
};
