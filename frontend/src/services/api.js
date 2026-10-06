import axios from 'axios';

// Base API URL pointing to FastAPI backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Attach JWT token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to catch unauthorized access
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token on 401 if invalid/expired (avoid redirect loop if on login page)
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('user_role');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth Endpoints
export const authAPI = {
  register: (data) => api.post('/api/v1/auth/register', data),
  login: (data) => api.post('/api/v1/auth/login', data),
  getMe: () => api.get('/api/v1/auth/me'),
};

// Village Endpoints
export const villagesAPI = {
  getAll: () => api.get('/api/v1/villages'),
  create: (data) => api.post('/api/v1/villages', data),
};

// Citizen Profile Endpoints
export const profileAPI = {
  get: () => api.get('/api/v1/profile'),
  update: (data) => api.put('/api/v1/profile', data),
};

// Scheme Endpoints
export const schemesAPI = {
  list: (params = {}) => api.get('/api/v1/schemes', { params }),
  getById: (id) => api.get(`/api/v1/schemes/${id}`),
  getCategories: () => api.get('/api/v1/schemes/meta/categories'),
  sync: () => api.post('/api/v1/schemes/sync'),
};

// Health Check
export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;
