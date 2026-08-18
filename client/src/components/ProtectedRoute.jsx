/**
 * FILE PURPOSE:
 * Higher-Order Route Protection Component restricting page access to authenticated users and specific role types.
 * 
 * WHY THIS IS NEEDED:
 * Prevents unauthenticated users or unauthorized role types (e.g. non-admins accessing admin panel) from rendering protected React views.
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Render loading spinner while checking httpOnly session cookie
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  // Redirect unauthenticated user to login view, preserving target location state
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check role authorization if allowedRoles array is specified
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4">
        <div className="bg-slate-800 p-8 rounded-2xl max-w-md w-full text-center border border-rose-500/30">
          <h2 className="text-2xl font-bold text-rose-400 mb-2">Access Denied</h2>
          <p className="text-gray-300 text-sm mb-6">
            You do not have permission to view this page. Required role: {allowedRoles.join(' or ')}.
          </p>
          <Navigate to="/" replace />
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
