import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor - Add token to requests
api.interceptors.request.use(
  (config) => {
    // Check if it's an admin route
    const isAdminRoute = config.url?.includes('/admin/');

    if (isAdminRoute) {
      // Use admin token for admin routes
      const adminToken = localStorage.getItem('adminToken');
      if (adminToken) {
        config.headers.Authorization = `Bearer ${adminToken}`;
      }
    } else {
      // Use regular user token for other routes
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      const isAdminRoute = error.config?.url?.includes('/admin/');

      if (isAdminRoute) {
        // Admin token expired or invalid
        localStorage.removeItem('adminToken');
        localStorage.removeItem('admin');
        // Don't redirect automatically, let the component handle it
        // or redirect to admin login
        if (!window.location.pathname.includes('/admin/auth/saudi/albaha/login')) {
          window.location.href = '/admin/auth/saudi/albaha/login';
        }
      } else {
        // Regular user token expired or invalid
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;