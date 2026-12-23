import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api.js';

/** Public studio settings: timezone, weekly hours, contact details, payment instructions. */
export const useSettings = () =>
  useQuery({
    queryKey: ['settings', 'public'],
    queryFn: async () => (await api.get('/settings/public')).data.settings,
    staleTime: 5 * 60 * 1000,
  });

export const useServices = () =>
  useQuery({
    queryKey: ['services'],
    queryFn: async () => (await api.get('/services')).data.items,
    staleTime: 5 * 60 * 1000,
  });

export const useTestimonials = () =>
  useQuery({
    queryKey: ['testimonials'],
    queryFn: async () => (await api.get('/testimonials')).data.items,
    staleTime: 5 * 60 * 1000,
  });

export const useFeaturedGallery = (limit = 8) =>
  useQuery({
    queryKey: ['gallery', 'featured', limit],
    queryFn: async () => (await api.get('/gallery', { params: { featured: true, limit } })).data.items,
    staleTime: 5 * 60 * 1000,
  });
