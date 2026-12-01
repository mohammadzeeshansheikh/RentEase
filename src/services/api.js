import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    try {
      const rawUser = window.localStorage.getItem('rentease-auth-user');
      if (rawUser) {
        const parsed = JSON.parse(rawUser);
        if (parsed?.id) {
          config.headers['X-RentEase-User'] = parsed.id;
        }
      }
    } catch {
      // Ignore storage access errors
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      (error?.code === 'ERR_NETWORK'
        ? 'Unable to reach the RentEase API server. Please try again in a moment.'
        : error?.message || 'An unexpected API error occurred.');

    return Promise.reject(new Error(message));
  }
);

export default api;
