import axios from 'axios';

/**
 * Central Axios instance.
 * All API calls go through this — no raw fetch() calls elsewhere.
 * - Automatically attaches JWT from localStorage
 * - Redirects to /login on 401
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30_000,
});

// ─── Request Interceptor — attach JWT ──────────────────────────────────────
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('codity_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Response Interceptor — handle auth errors ────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('codity_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
