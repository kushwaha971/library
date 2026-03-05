import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api',
  timeout: 10000
});

api.interceptors.request.use((config) => {
  config.headers['x-client-app'] = 'library-frontend';
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const rawMessage =
      error?.response?.data?.error?.message ??
      error?.response?.data?.message ??
      error?.message;

    const message = typeof rawMessage === 'string' && rawMessage.trim() ? rawMessage : 'Request failed';
    const normalizedError = new Error(message) as Error & {
      status?: number;
      code?: string;
      details?: unknown;
    };

    normalizedError.status = error?.response?.status;
    normalizedError.code = error?.response?.data?.error?.code;
    normalizedError.details = error?.response?.data?.error?.details;

    return Promise.reject(normalizedError);
  }
);

export default api;
