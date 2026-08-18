/**
 * FILE PURPOSE:
 * Application Routing Definition module mapping path URLs to pages and wrapping protected routes.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - Routes, Route: React Router DOM navigation components.
 * - ProtectedRoute: Component enforcing user authentication state and role permissions.
 * - Pages: All public, artisan, customer, and admin page components.
 */

import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Profile from '../pages/Profile';
import ArtisanDirectory from '../pages/ArtisanDirectory';
import ArtisanDetail from '../pages/ArtisanDetail';
import ArtisanProfileForm from '../pages/ArtisanProfileForm';
import BookingForm from '../pages/BookingForm';
import CustomerDashboard from '../pages/CustomerDashboard';
import ArtisanDashboard from '../pages/ArtisanDashboard';
import AdminDashboard from '../pages/AdminDashboard';
import AdminUsers from '../pages/AdminUsers';
import AdminArtisans from '../pages/AdminArtisans';
import AdminBookings from '../pages/AdminBookings';
import AdminPosts from '../pages/AdminPosts';
import ProtectedRoute from '../components/ProtectedRoute';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/directory" element={<ArtisanDirectory />} />
      <Route path="/artisans" element={<ArtisanDirectory />} />
      <Route path="/artisans/:id" element={<ArtisanDetail />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Profile Route */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      {/* Customer Routes */}
      <Route
        path="/book/:artisanId"
        element={
          <ProtectedRoute allowedRoles={['customer', 'admin', 'superadmin']}>
            <BookingForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer-dashboard"
        element={
          <ProtectedRoute allowedRoles={['customer', 'admin', 'superadmin']}>
            <CustomerDashboard />
          </ProtectedRoute>
        }
      />

      {/* Artisan Routes */}
      <Route
        path="/artisan-dashboard"
        element={
          <ProtectedRoute allowedRoles={['artisan', 'admin', 'superadmin']}>
            <ArtisanDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/edit-artisan-profile"
        element={
          <ProtectedRoute allowedRoles={['artisan', 'admin', 'superadmin']}>
            <ArtisanProfileForm />
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin-dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
            <AdminUsers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/posts"
        element={
          <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
            <AdminPosts />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/artisans"
        element={
          <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
            <AdminArtisans />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/bookings"
        element={
          <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
            <AdminBookings />
          </ProtectedRoute>
        }
      />

      {/* Fallback Route */}
      <Route path="*" element={<Home />} />
    </Routes>
  );
};

export default AppRoutes;
