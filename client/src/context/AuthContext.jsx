/**
 * FILE PURPOSE:
 * Global React Authentication Context provider managing user session state across the application.
 * 
 * WHY REACT CONTEXT IS NEEDED:
 * Avoids prop-drilling authentication state (`user`, `login`, `logout`, `loading`) down through multiple component levels.
 * 
 * SESSION HYDRATION FLOW:
 * When app mounts (`useEffect`), calls `authAPI.getProfile()`. Since cookies are sent automatically (`withCredentials: true`),
 * if a valid httpOnly cookie exists, user session is instantly restored without needing local storage tokens!
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // On App initialization, verify if active session cookie exists
  useEffect(() => {
    checkUserLoggedIn();
  }, []);

  const checkUserLoggedIn = async () => {
    try {
      setLoading(true);
      const response = await authAPI.getProfile();
      if (response.data && response.data.success) {
        setUser(response.data.data);
      }
    } catch (err) {
      // 401 response means no valid session cookie; clear user state silently
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // Login handler
  const login = async (credentials) => {
    setError(null);
    try {
      const response = await authAPI.login(credentials);
      if (response.data && response.data.success) {
        setUser(response.data.data);
        return { success: true, user: response.data.data };
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      setError(msg);
      return { success: false, message: msg };
    }
  };

  // Registration handler
  const register = async (userData) => {
    setError(null);
    try {
      const response = await authAPI.register(userData);
      if (response.data && response.data.success) {
        setUser(response.data.data);
        return { success: true, user: response.data.data };
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      setError(msg);
      return { success: false, message: msg };
    }
  };

  // Logout handler
  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        checkUserLoggedIn,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to consume AuthContext cleanly
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
