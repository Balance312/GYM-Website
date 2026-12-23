import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8088';

export const AUTH_TOKEN_STORAGE_KEY = 'gym.auth.token';
export const AUTH_USER_STORAGE_KEY = 'gym.auth.user';

export class ApiError extends Error {
  constructor(message, { status = 0, fieldErrors, cause } = {}) {
    super(message, { cause });
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

const STATUS_FALLBACKS = {
  400: 'The request contained invalid data.',
  401: 'Your session is no longer valid. Sign in again.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested resource was not found.',
  409: 'The request conflicts with the current state. Refresh and try again.',
  500: 'The server could not process the request. Try again shortly.',
  503: 'The service is temporarily unavailable. Try again shortly.',
};

function normalizeFieldErrors(data) {
  const raw = data?.fieldError ?? data?.fieldErrors ?? data?.errors;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;

  const entries = Object.entries(raw).filter(([, message]) => typeof message === 'string');
  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      return Promise.reject(
        new ApiError('Could not reach the server. Check your connection and try again.', {
          status: 0,
          cause: error,
        }),
      );
    }

    const { status, data } = error.response;
    const message =
      typeof data?.message === 'string' && data.message.trim()
        ? data.message
        : STATUS_FALLBACKS[status] || 'The request failed unexpectedly. Try again.';

    if (status === 401) {
      localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
      localStorage.removeItem(AUTH_USER_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent('gym:unauthorized'));
    }

    return Promise.reject(
      new ApiError(message, { status, fieldErrors: normalizeFieldErrors(data), cause: error }),
    );
  },
);

export default api;
