/**
 * FILE PURPOSE:
 * Service Booking Form Page.
 * Enables customers to schedule an appointment with a selected artisan by providing service details, address, and target date.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - react, useState, useEffect: React hooks for form input state and artisan detail lookup.
 * - react-router-dom useParams, useNavigate: Access target artisan ID from URL and navigate after success.
 * - bookingAPI, artisanAPI: Backend HTTP clients for creating bookings and loading artisan details.
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { bookingAPI, artisanAPI } from '../services/api';
import { FiCalendar, FiMapPin, FiFileText, FiDollarSign, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';

const BookingForm = () => {
  const { artisanId } = useParams();
  const navigate = useNavigate();

  const [artisan, setArtisan] = useState(null);
  const [formData, setFormData] = useState({
    bookingDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    service: '',
    address: '',
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [fetchingArtisan, setFetchingArtisan] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchArtisanDetails();
  }, [artisanId]);

  const fetchArtisanDetails = async () => {
    try {
      setFetchingArtisan(true);
      const res = await artisanAPI.getArtisanById(artisanId);
      if (res.data && res.data.success) {
        setArtisan(res.data.data);
      }
    } catch (err) {
      setError('Could not load artisan profile for booking');
    } finally {
      setFetchingArtisan(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg('');

    try {
      const payload = {
        artisanId: artisanId,
        bookingDate: new Date(formData.bookingDate).toISOString(),
        service: formData.service,
        address: formData.address,
        notes: formData.notes,
      };

      const res = await bookingAPI.createBooking(payload);

      if (res.data && res.data.success) {
        setSuccessMsg('Booking requested successfully! Waiting for artisan confirmation.');
        setTimeout(() => {
          navigate('/customer-dashboard');
        }, 1800);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to create booking. Please check date availability and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (fetchingArtisan) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const artisanUser = artisan?.userId || artisan || {};
  const artisanName = artisanUser.name || artisan?.name || 'Selected Artisan';
  const profession = artisan?.profession || artisanUser.profession || 'Tradesperson';
  const hourlyRate = artisan?.hourlyRate || artisanUser.hourlyRate || 3000;

  return (
    <div className="min-h-screen bg-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        
        {/* Header Summary */}
        <div className="bg-slate-800 border border-slate-700 rounded-3xl p-6 mb-8 shadow-xl flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white mb-1">Book Service Appointment</h1>
            <p className="text-emerald-400 text-sm font-semibold">{artisanName} • {profession}</p>
          </div>
          <div className="bg-slate-900 px-4 py-2 rounded-2xl border border-slate-700 text-right">
            <span className="text-xs text-gray-400 block">Rate</span>
            <span className="text-lg font-black text-emerald-400">₦{hourlyRate.toLocaleString()} <span className="text-xs font-normal">/ hr</span></span>
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-slate-800 border border-slate-700 rounded-3xl p-6 sm:p-8 shadow-2xl">
          
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 text-xs p-4 rounded-2xl mb-6 flex items-start gap-2">
              <FiAlertCircle className="text-base shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/50 text-emerald-400 text-xs p-4 rounded-2xl mb-6 flex items-center gap-2 font-bold">
              <FiCheckCircle className="text-base shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Service Description */}
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                Service Required *
              </label>
              <input
                type="text"
                name="service"
                placeholder="e.g. Inverter Installation, Pipe Leak Repair, AC Servicing"
                value={formData.service}
                onChange={handleChange}
                required
                className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Target Date */}
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                Preferred Date *
              </label>
              <div className="relative">
                <FiCalendar className="absolute left-4 top-3.5 text-emerald-400" />
                <input
                  type="date"
                  name="bookingDate"
                  value={formData.bookingDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-2xl pl-11 pr-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                Service Delivery Address *
              </label>
              <div className="relative">
                <FiMapPin className="absolute left-4 top-3.5 text-emerald-400" />
                <input
                  type="text"
                  name="address"
                  placeholder="e.g. 14 Allen Avenue, Ikeja, Lagos"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-2xl pl-11 pr-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Additional Notes */}
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                Special Instructions / Notes
              </label>
              <textarea
                name="notes"
                rows="3"
                placeholder="Provide extra details about tools, materials, or access instructions..."
                value={formData.notes}
                onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-700 rounded-2xl p-4 text-white text-sm focus:outline-none focus:border-emerald-500"
              ></textarea>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold py-3.5 rounded-2xl shadow-xl transition-all"
            >
              {loading ? 'Submitting Request...' : 'Confirm Booking Request'}
            </button>

          </form>

        </div>

      </div>
    </div>
  );
};

export default BookingForm;
