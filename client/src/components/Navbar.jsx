/**
 * FILE PURPOSE:
 * Navigation Header bar displaying branding logo, role-based navigation links, user profile menu, and authentication buttons.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - Link & useNavigate: React Router navigation components.
 * - useAuth: Custom hook to read current user authentication state and trigger logout.
 * - React Icons: Visual iconography for Nigerian trades and UI navigation.
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiLogOut, FiSearch, FiMenu, FiX, FiBriefcase, FiShield, FiCalendar } from 'react-icons/fi';
import { FaWrench } from 'react-icons/fa';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* Brand Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-900/30 group-hover:scale-105 transition-transform">
              <FaWrench className="text-white text-2xl" />
            </div>
            <div>
              <span className="text-2xl font-extrabold text-white tracking-tight">
                Artisan<span className="text-emerald-500">Finder</span>
              </span>
              <span className="block text-xs font-semibold text-emerald-400 tracking-wider uppercase">
                Nigeria 🇳🇬
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-300 hover:text-emerald-400 font-medium transition-colors">
              Home
            </Link>
            <Link to="/directory" className="text-gray-300 hover:text-emerald-400 font-medium transition-colors flex items-center gap-1.5">
              <FiSearch className="text-emerald-500" /> Browse Artisans
            </Link>
            
            {user && user.role === 'customer' && (
              <Link to="/customer-dashboard" className="text-gray-300 hover:text-emerald-400 font-medium transition-colors flex items-center gap-1.5">
                <FiCalendar className="text-emerald-500" /> My Bookings
              </Link>
            )}

            {user && user.role === 'artisan' && (
              <Link to="/artisan-dashboard" className="text-gray-300 hover:text-emerald-400 font-medium transition-colors flex items-center gap-1.5">
                <FiBriefcase className="text-emerald-500" /> Artisan Dashboard
              </Link>
            )}

            {user && (user.role === 'admin' || user.role === 'superadmin') && (
              <Link to="/admin-dashboard" className="text-gray-300 hover:text-emerald-400 font-medium transition-colors flex items-center gap-1.5">
                <FiShield className="text-emerald-500" /> Admin Dashboard
              </Link>
            )}

            {user ? (
              <div className="flex items-center space-x-4">
                <Link
                  to="/profile"
                  className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-xl border border-slate-700 text-gray-200 transition-colors"
                >
                  <FiUser className="text-emerald-400" />
                  <span className="font-semibold text-sm">{user.name.split(' ')[0]}</span>
                  <span className="text-xs bg-emerald-900/60 text-emerald-300 px-2 py-0.5 rounded-full capitalize">
                    {user.role}
                  </span>
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1.5 text-gray-400 hover:text-rose-400 font-medium text-sm transition-colors px-3 py-2"
                  title="Logout"
                >
                  <FiLogOut className="text-lg" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-gray-300 hover:text-emerald-400 font-medium px-4 py-2 rounded-xl transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-emerald-900/40 hover:shadow-emerald-600/40 transition-all scale-100 hover:scale-[1.02]"
                >
                  Join / Hire Trade
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-300 text-2xl p-2 rounded-lg bg-slate-800"
            >
              {mobileMenuOpen ? <FiX /> : <FiMenu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-6 space-y-4">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-gray-300 hover:text-emerald-400 font-medium py-2"
          >
            Home
          </Link>
          <Link
            to="/directory"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-gray-300 hover:text-emerald-400 font-medium py-2"
          >
            Browse Artisans
          </Link>

          {user && user.role === 'customer' && (
            <Link
              to="/customer-dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-gray-300 hover:text-emerald-400 font-medium py-2"
            >
              My Bookings
            </Link>
          )}

          {user && user.role === 'artisan' && (
            <Link
              to="/artisan-dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-gray-300 hover:text-emerald-400 font-medium py-2"
            >
              Artisan Dashboard
            </Link>
          )}

          {user && (user.role === 'admin' || user.role === 'superadmin') && (
            <Link
              to="/admin-dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-gray-300 hover:text-emerald-400 font-medium py-2"
            >
              Admin Dashboard
            </Link>
          )}

          {user ? (
            <>
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-emerald-400 font-medium py-2"
              >
                My Profile ({user.name})
              </Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="block text-rose-400 font-medium py-2"
              >
                Logout
              </button>
            </>
          ) : (
            <div className="pt-2 space-y-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center text-gray-200 bg-slate-800 py-2.5 rounded-xl"
              >
                Log In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center text-white bg-emerald-600 py-2.5 rounded-xl font-bold"
              >
                Join Platform
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
