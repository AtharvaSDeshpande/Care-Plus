import { api } from './_client.js';

export const fetchSettings = () => api.get('/api/dashboard/settings');
export const updateSubscriptionTier = (tier) => api.patch('/api/dashboard/subscription', { tier });
