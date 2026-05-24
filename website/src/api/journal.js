import { api } from './_client.js';

export const fetchJournalPosts = async () => {
  const data = await api.get('/api/journal');
  return data?.items || [];
};

export const fetchJournalPost = async (slug) => api.get(`/api/journal/${slug}`);
