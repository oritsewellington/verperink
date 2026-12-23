import axios from "axios";

// Empty in development (Vite proxies /api). Set VITE_API_URL=https://your-api.example.com in production.
export const API_ORIGIN = (import.meta.env.VITE_API_URL || "").replace(
  /\/$/,
  "",
);

const TOKEN_KEY = "vi_admin_token";
export const getAdminToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
};
export const setAdminToken = (t) => {
  try {
    if (t) localStorage.setItem(TOKEN_KEY, t);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage blocked */
  }
};

export const api = axios.create({
  baseURL: `${API_ORIGIN}/api`,
  withCredentials: true,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = getAdminToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Turns "/uploads/x.jpg" into a full URL when the API lives on another domain. */
export const assetUrl = (url = "") =>
  url.startsWith("/uploads") ? `${API_ORIGIN}${url}` : url;

/** Friendly message from any axios error. */
export function errorMessage(
  err,
  fallback = "Something went wrong. Please try again.",
) {
  if (err?.code === "ECONNABORTED")
    return "The request timed out. Please try again.";
  if (!err?.response) return "Cannot reach the server. Check your connection.";
  return err.response.data?.message || fallback;
}

/** Field-level errors from the server (400 responses) as { field: message }. */
export const fieldErrors = (err) => err?.response?.data?.fields || {};
