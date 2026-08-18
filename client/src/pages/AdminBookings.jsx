/**
 * FILE PURPOSE:
 * Admin Booking Monitoring Table Page.
 * Displays system-wide appointments, status filters, and service details.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - react, useState, useEffect: State lifecycle hooks.
 * - bookingAPI: API service querying GET /api/bookings.
 * - react-icons: Icons for UI status indicators.
 */

import React, { useState, useEffect } from 'react';
import { bookingAPI } from '../services/api';
import { FiBriefcase, FiCalendar, FiClock, FiCheckCircle, FiXCircle } from 'react-icons/fi';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;

      const res = await bookingAPI.getBookings(params);
      if (res.data && res.data.success) {
        setBookings(res.data.data || []);
      }
    } catch (err) {
      console.error('Error fetching admin bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending':
        return <span className="bg-amber-500/10 text-amber-400 border border-amber-500/40 text-xs font-bold px-2.5 py-0.5 rounded-full">Pending</span>;
      case 'Accepted':
        return <span className="bg-blue-500/10 text-blue-400 border border-blue-500/40 text-xs font-bold px-2.5 py-0.5 rounded-full">Accepted</span>;
      case 'Completed':
        return <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/40 text-xs font-bold px-2.5 py-0.5 rounded-full">Completed</span>;
      case 'Cancelled':
        return <span className="bg-red-500/10 text-red-400 border border-red-500/40 text-xs font-bold px-2.5 py-0.5 rounded-full">Cancelled</span>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold flex items-center gap-2">
              <FiBriefcase className="text-amber-400" /> Platform Booking Monitoring
            </h1>
            <p className="text-gray-400 text-sm">System-wide log of scheduled appointments</p>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Accepted">Accepted</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Table */}
        <div className="bg-slate-800 border border-slate-700 rounded-3xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="p-8 text-center text-gray-400 text-sm">Loading platform bookings...</div>
          ) : bookings.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-300">
                <thead className="bg-slate-900 text-xs uppercase text-gray-400 border-b border-slate-700">
                  <tr>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Artisan</th>
                    <th className="px-6 py-4">Service</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60">
                  {bookings.map((b) => {
                    const cust = b.customer || {};
                    const art = b.artisan || {};

                    return (
                      <tr key={b._id} className="hover:bg-slate-700/40 transition-colors">
                        <td className="px-6 py-4 font-bold text-white">
                          <div>{cust.name || 'Customer'}</div>
                          <div className="text-xs font-normal text-gray-400">{cust.phone}</div>
                        </td>

                        <td className="px-6 py-4 font-bold text-emerald-400">
                          <div>{art.name || 'Artisan'}</div>
                          <div className="text-xs font-normal text-gray-400">{art.profession}</div>
                        </td>

                        <td className="px-6 py-4 text-xs font-medium text-white max-w-xs truncate">
                          {b.service}
                        </td>

                        <td className="px-6 py-4 text-xs">
                          {new Date(b.bookingDate).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>

                        <td className="px-6 py-4 text-xs font-bold text-white">
                          ₦{(b.price || 3000).toLocaleString()}
                        </td>

                        <td className="px-6 py-4">{getStatusBadge(b.status)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-gray-400 text-xs">No bookings found.</div>
          )}
        </div>

      </div>
    </div>
  );
};

export default AdminBookings;
