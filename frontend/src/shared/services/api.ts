import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { createDemoAdapter } from './demo-api';

const configuredApiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, '');
export const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true';
const API_BASE_URL = configuredApiUrl
  ? configuredApiUrl.endsWith('/api')
    ? configuredApiUrl
    : `${configuredApiUrl}/api`
  : '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
  adapter: isDemoMode ? createDemoAdapter : undefined,
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('telematics_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; error?: string }>) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      if (!currentPath.includes('/login')) {
        localStorage.removeItem('telematics_token');
        localStorage.removeItem('telematics_user');
      }
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    return (
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      'An unexpected network error occurred'
    );
  }
  if (err instanceof Error) return err.message;
  return 'An unexpected error occurred';
}
