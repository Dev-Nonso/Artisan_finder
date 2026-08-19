/**
 * FILE PURPOSE:
 * Centralized Axios HTTP client instance for communicating with Node.js Express backend API endpoints.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - axios: Promise-based HTTP client for browser and Node.js.
 * 
 * HTTP-ONLY COOKIE AUTH TRANSPORT EXPLANATION:
 * `withCredentials: true` is MANDATORY when using httpOnly cookie authentication across origins (e.g. client on localhost:5173 calling backend on localhost:5000).
 * Without this option, browsers omit cookies from cross-origin HTTP requests.
 */

import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || 'https://artisan-finder-server.onrender.com/api',
  withCredentials: true, // Crucial: Transmits httpOnly JWT cookies automatically
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Authentication API Service Endpoints
 */
export const authAPI = {
  register: (userData) => API.post('/auth/register', userData),
  login: (credentials) => API.post('/auth/login', credentials),
  logout: () => API.post('/auth/logout'),
  getProfile: () => API.get('/auth/profile'),
};

/**
 * Artisan Discovery & Profile API Service Endpoints
 */
export const artisanAPI = {
  getArtisans: (params) => API.get('/artisans', { params }),
  searchArtisans: (params) => API.get('/artisans/search', { params }),
  getArtisanById: (id) => API.get(`/artisans/${id}`),
  createProfile: (formData) =>
    API.post('/artisans', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  updateProfile: (id, formData) =>
    API.put(`/artisans/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deleteProfile: (id) => API.delete(`/artisans/${id}`),
};

/**
 * Service Booking API Endpoints
 */
export const bookingAPI = {
  createBooking: (bookingData) => API.post('/bookings', bookingData),
  getBookings: (params) => API.get('/bookings', { params }),
  updateBooking: (id, statusData) => API.put(`/bookings/${id}`, statusData),
  deleteBooking: (id) => API.delete(`/bookings/${id}`),
};

/**
 * System Administration API Endpoints
 */
export const adminAPI = {
  verifyArtisan: (id, isVerified) => API.patch(`/admin/artisans/${id}/verify`, { isVerified }),
  getUsers: (params) => API.get('/admin/users', { params }),
  getUserById: (id) => API.get(`/admin/users/${id}`),
  createUser: (userData) => API.post('/admin/users', userData),
  updateUser: (id, userData) => API.put(`/admin/users/${id}`, userData),
  deleteUser: (id) => API.delete(`/admin/users/${id}`),
  getStats: () => API.get('/admin/stats'),
};

/**
 * Artisan Showcase Post API Endpoints
 */
export const postAPI = {
  createPost: (formData) =>
    API.post('/posts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getApprovedPosts: (params) => API.get('/posts', { params }),
  getMyPosts: () => API.get('/posts/my'),
  getAllPosts: (params) => API.get('/posts/admin/all', { params }),
  approvePost: (id, data) => API.patch(`/posts/${id}/approve`, data),
  updatePost: (id, formData) =>
    API.put(`/posts/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deletePost: (id) => API.delete(`/posts/${id}`),
};

export default API;
