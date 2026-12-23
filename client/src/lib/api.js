import axios from 'axios';

// Empty in development (Vite proxies /api). Set VITE_API_URL=https://your-api.example.com in production.
export const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export const api = axios.create({
  baseURL: `${API_ORIGIN}/api`,
  withCredentials: true,
  timeout: 20000,
});

/** Turns "/uploads/x.jpg" into a full URL when the API lives on another domain. */
export const assetUrl = (url = '') => (url.startsWith('/uploads') ? `${API_ORIGIN}${url}` : url);

/** Friendly message from any axios error. */
export function errorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (err?.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  if (!err?.response) return 'Cannot reach the server. Check your connection.';
  return err.response.data?.message || fallback;
}

/** Field-level errors from the server (400 responses) as { field: message }. */
export const fieldErrors = (err) => err?.response?.data?.fields || {};
