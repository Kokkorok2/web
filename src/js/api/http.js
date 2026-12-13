import axios from 'axios';

export class ApiError extends Error {
  constructor(message, status = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// Базовий http-клієнт. Адресу API можна змінити через VITE_API_URL.
export const http = axios.create({
  baseURL: import.meta.env?.VITE_API_URL ?? 'http://localhost:3001',
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' }
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = 'Cannot reach the server. Make sure json-server is running.';
    if (error.response) {
      message = `Server error (${error.response.status}). Please try again.`;
    } else if (error.code === 'ECONNABORTED') {
      message = 'The request timed out. Please try again.';
    }
    return Promise.reject(new ApiError(message, error.response?.status ?? null));
  }
);
