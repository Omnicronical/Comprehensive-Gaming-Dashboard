import axios, { AxiosInstance, AxiosError } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any;

    // If error is 401 and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/api/auth/refresh`, {
            refreshToken,
          });

          const { token, refreshToken: newRefreshToken } = response.data;

          localStorage.setItem('accessToken', token);
          localStorage.setItem('refreshToken', newRefreshToken);

          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, clear tokens and redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// API helper functions
export const apiClient = {
  // Auth
  register: (data: { email: string; password: string; displayName: string }) =>
    api.post('/api/auth/register', data),
  login: (data: { email: string; password: string }) => api.post('/api/auth/login', data),
  logout: () => api.post('/api/auth/logout'),
  getMe: () => api.get('/api/auth/me'),
  refreshToken: (refreshToken: string) => api.post('/api/auth/refresh', { refreshToken }),
  requestPasswordReset: (email: string) => api.post('/api/auth/reset-password', { email }),
  confirmPasswordReset: (token: string, newPassword: string) =>
    api.post('/api/auth/reset-password/confirm', { token, newPassword }),

  // Platforms
  getPlatforms: () => api.get('/api/platforms'),
  getPlatformAuthUrl: (platform: string) => api.get(`/api/platforms/${platform}/auth-url`),
  linkPlatform: (platform: string, code: string, state: string) =>
    api.post(`/api/platforms/${platform}/callback`, { code, state }),
  disconnectPlatform: (platform: string) => api.delete(`/api/platforms/${platform}/disconnect`),
  deletePlatform: (platform: string) => api.delete(`/api/platforms/${platform}`),

  // Sync
  triggerSync: (platformAccountId: string) =>
    api.post('/api/sync/trigger', { platformAccountId }),
  getSyncStatus: (jobId: string) => api.get(`/api/sync/status/${jobId}`),
  getSyncHistory: (limit?: number) => api.get('/api/sync/history', { params: { limit } }),
  getQueueStats: () => api.get('/api/sync/queue-stats'),
};
