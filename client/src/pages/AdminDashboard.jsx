/**
 * FILE PURPOSE:
 * System Administrator Overview Dashboard.
 * Displays aggregate metrics (total users, customers, artisans, verified artisans, bookings) and sub-navigation links.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - react, useState, useEffect: State and data fetching hooks.
 * - react-router-dom Link: Navigates to user, artisan verification, and booking management views.
 * - adminAPI: API client to query GET /api/admin/stats.
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FiUsers, FiShield, FiBriefcase, FiCheckCircle, FiClock, FiArrowRight, FiAward, FiFileText } from 'react-icons/fi';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getStats();
      if (res.data && res.data.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load platform statistics');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-extrabold text-white">System Admin Dashboard</h1>
              {user?.role === 'superadmin' && (
                <span className="bg-amber-500/20 text-amber-400 border border-amber-500/50 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-md">
                  <FiAward /> Super Admin
                </span>
              )}
            </div>
            <p className="text-gray-400 text-sm">Monitor platform metrics, verify skilled artisans, approve posts, and manage accounts</p>
          </div>
        </div>

        {/* Stats Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-slate-800 h-32 rounded-3xl animate-pulse"></div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/40 text-red-400 p-6 rounded-2xl text-center text-sm">
            {error}
          </div>
        ) : stats ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Total Users */}
            <div className="bg-slate-800 border border-slate-700 rounded-3xl p-6 shadow-xl flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-400 font-semibold block">Total Users</span>
                <span className="text-3xl font-black text-white">{stats.users.total}</span>
                <span className="text-[10px] text-gray-500 block mt-1">
                  {stats.users.customers} Customers • {stats.users.artisans} Artisans
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center text-xl">
                <FiUsers />
              </div>
            </div>

            {/* Verified Artisans */}
            <div className="bg-slate-800 border border-slate-700 rounded-3xl p-6 shadow-xl flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-400 font-semibold block">Verified Artisans</span>
                <span className="text-3xl font-black text-emerald-400">{stats.artisans.verified}</span>
                <span className="text-[10px] text-gray-500 block mt-1">out of {stats.users.artisans} total artisans</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-xl">
                <FiShield />
              </div>
            </div>

            {/* Total Bookings */}
            <div className="bg-slate-800 border border-slate-700 rounded-3xl p-6 shadow-xl flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-400 font-semibold block">Total Bookings</span>
                <span className="text-3xl font-black text-amber-400">{stats.bookings.total}</span>
                <span className="text-[10px] text-gray-500 block mt-1">{stats.bookings.pending} pending confirmation</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-xl">
                <FiBriefcase />
              </div>
            </div>

            {/* Completed Jobs */}
            <div className="bg-slate-800 border border-slate-700 rounded-3xl p-6 shadow-xl flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-400 font-semibold block">Completed Jobs</span>
                <span className="text-3xl font-black text-emerald-400">{stats.bookings.completed}</span>
                <span className="text-[10px] text-gray-500 block mt-1">fulfilled successfully</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-xl">
                <FiCheckCircle />
              </div>
            </div>

          </div>
        ) : null}

        {/* Administration Action Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <Link
            to="/admin/artisans"
            className="bg-slate-800 hover:bg-slate-800/80 border border-slate-700 hover:border-emerald-500/50 rounded-3xl p-6 shadow-xl transition-all group flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center text-xl mb-4">
                <FiShield />
              </div>
              <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
                Verify Artisans
              </h3>
              <p className="text-gray-400 text-xs mt-1">
                Review and approve Nigerian skilled tradespeople verification credentials.
              </p>
            </div>
            <div className="mt-6 flex items-center text-emerald-400 text-xs font-bold gap-1">
              Manage Verification <FiArrowRight />
            </div>
          </Link>

          <Link
            to="/admin/users"
            className="bg-slate-800 hover:bg-slate-800/80 border border-slate-700 hover:border-emerald-500/50 rounded-3xl p-6 shadow-xl transition-all group flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-600/20 text-blue-400 flex items-center justify-center text-xl mb-4">
                <FiUsers />
              </div>
              <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
                Manage Users
              </h3>
              <p className="text-gray-400 text-xs mt-1">
                View, search, edit, or delete platform customer and artisan user accounts.
              </p>
            </div>
            <div className="mt-6 flex items-center text-emerald-400 text-xs font-bold gap-1">
              View All Users <FiArrowRight />
            </div>
          </Link>

          <Link
            to="/admin/posts"
            className="bg-slate-800 hover:bg-slate-800/80 border border-slate-700 hover:border-emerald-500/50 rounded-3xl p-6 shadow-xl transition-all group flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-purple-600/20 text-purple-400 flex items-center justify-center text-xl mb-4">
                <FiFileText />
              </div>
              <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
                Approve Posts
              </h3>
              <p className="text-gray-400 text-xs mt-1">
                Review, approve, edit, or delete artisan work posts before publishing on Home page.
              </p>
            </div>
            <div className="mt-6 flex items-center text-emerald-400 text-xs font-bold gap-1">
              Moderate Posts <FiArrowRight />
            </div>
          </Link>

          <Link
            to="/admin/bookings"
            className="bg-slate-800 hover:bg-slate-800/80 border border-slate-700 hover:border-emerald-500/50 rounded-3xl p-6 shadow-xl transition-all group flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-600/20 text-amber-400 flex items-center justify-center text-xl mb-4">
                <FiBriefcase />
              </div>
              <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
                Monitor Bookings
              </h3>
              <p className="text-gray-400 text-xs mt-1">
                Oversee all service appointments and job state transitions across Nigeria.
              </p>
            </div>
            <div className="mt-6 flex items-center text-emerald-400 text-xs font-bold gap-1">
              View Bookings <FiArrowRight />
            </div>
          </Link>

        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
