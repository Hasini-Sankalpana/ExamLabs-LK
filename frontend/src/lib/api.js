import axios from 'axios';
import { API_URL } from '../config';

export const TOKEN_KEY = 'token';
export const getToken = () => localStorage.getItem(TOKEN_KEY);

/** Shared API client: base URL and auth header in one place. */
export const api = axios.create({ baseURL: `${API_URL}/api` });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && getToken()) {
      // Session expired or revoked: tell AuthContext to sign out.
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(error);
  },
);

export const errorMessage = (error, fallback = 'Something went wrong. Please try again.') =>
  error?.response?.data?.message || fallback;
