import axios from 'axios';
import { appConfig } from '../config/appConfig';

const axiosInstance = axios.create({
  baseURL: appConfig.apiBaseUrl,
  timeout: 10000,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Prepare CSRF token before unsafe requests
axiosInstance.interceptors.request.use(async (config) => {
  const method = config.method?.toUpperCase();

  if (
    method === 'POST' ||
    method === 'PUT' ||
    method === 'PATCH' ||
    method === 'DELETE'
  ) {
    await axiosInstance.get('/api/auth/csrf');
  }

  return config;
});

// Handle unauthorized responses
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url;

    const isPublicAuthRequest =
      url === '/api/auth/login' ||
      url === '/api/auth/register' ||
      url === '/api/auth/csrf' ||
      url === '/api/auth/logout';

    if (
      error.response?.status === 401 &&
      !isPublicAuthRequest
    ) {
      window.dispatchEvent(new Event('auth:unauthorized'));
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
