import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api.js';

/** Returns the signed-in admin, or null when signed out. */
export const useAuth = () =>
  useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      try {
        return (await api.get('/auth/me')).data.user;
      } catch (err) {
        if (err.response?.status === 401) return null;
        throw err;
      }
    },
    staleTime: 60 * 1000,
    retry: false,
  });
