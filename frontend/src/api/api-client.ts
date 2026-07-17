import axios, { AxiosError, AxiosHeaders } from 'axios';
import { ApiErrorBody } from '../types/api';
import { getAccessToken } from '../utils/token-storage';

function getApiBaseUrl(): string {
  const envValue: unknown = import.meta.env.VITE_API_URL;
  return typeof envValue === 'string' && envValue.length > 0
    ? envValue
    : 'http://localhost:3000/api';
}

const apiBaseUrl = getApiBaseUrl();

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    const headers = AxiosHeaders.from(config.headers);
    headers.set('Authorization', `Bearer ${token}`);
    config.headers = headers;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      unauthorizedHandler?.();
    }

    return Promise.reject(error instanceof Error ? error : new Error('Request failed'));
  },
);

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  return typeof value === 'object' && value !== null;
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<unknown>;

    if (!axiosError.response) {
      return 'Unable to reach TeamBoard. Check that the backend is running.';
    }

    const responseData = axiosError.response.data;
    if (isApiErrorBody(responseData)) {
      const message = responseData.message;
      if (Array.isArray(message)) {
        return message.join(' ');
      }

      if (typeof message === 'string') {
        return message;
      }
    }
  }

  return 'Something went wrong. Please try again.';
}
