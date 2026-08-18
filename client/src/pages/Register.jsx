/**
 * FILE PURPOSE:
 * Registration Page component allowing user signup as either a Customer or a Skilled Artisan.
 * 
 * INPUT VALIDATION FLOW:
 * Sends inputs to POST /api/auth/register. Express-validator checks Nigerian phone number regex, password strength,
 * and email format before storing user in MongoDB and setting httpOnly session cookie.
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
  FiMapPin,
  FiBriefcase,
  FiAlertCircle,
} from "react-icons/fi";

import { FaWrench } from "react-icons/fa";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [roleTab, setRoleTab] = useState('customer'); // 'customer' or 'artisan'

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'customer',
    profession: 'Electrician',
    hourlyRate: 3000,
    city: 'Lagos',
    state: 'Lagos',
    bio: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRoleTabChange = (tab) => {
    setRoleTab(tab);
    setFormData({ ...formData, role: tab });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await register(formData);
    setLoading(false);

    if (result && result.success) {
      navigate('/profile');
    } else {
      setError(result?.message || 'Registration failed. Please check your fields.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full bg-slate-800/90 border border-slate-700/80 p-8 rounded-3xl shadow-2xl backdrop-blur-md">
        
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white text-2xl mx-auto mb-3 shadow-lg shadow-emerald-950">
            <FaWrench />
          </div>
          <h2 className="text-2xl font-extrabold text-white">Create Account</h2>
          <p className="text-xs text-gray-400 mt-1">Join Nigeria’s artisan & trades network</p>
        </div>

        {/* Role Tab Selector */}
        <div className="grid grid-cols-2 gap-2 bg-slate-900 p-1.5 rounded-2xl border border-slate-700 mb-6">
          <button
            type="button"
            onClick={() => handleRoleTabChange('customer')}
            className={`py-2.5 rounded-xl font-bold text-xs transition-all ${
              roleTab === 'customer'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Hire an Artisan (Customer)
          </button>
          <button
            type="button"
            onClick={() => handleRoleTabChange('artisan')}
            className={`py-2.5 rounded-xl font-bold text-xs transition-all ${
              roleTab === 'artisan'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Offer Services (Artisan)
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 bg-rose-950/80 border border-rose-800 text-rose-300 px-4 py-3 rounded-2xl text-xs flex items-center gap-2">
            <FiAlertCircle className="text-base shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Signup Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">Full Name</label>
            <div className="relative">
              <FiUser className="absolute left-3.5 top-3 text-gray-400 text-sm" />
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Babatunde Adeyemi"
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl pl-10 pr-3 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Email Address</label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-3 text-gray-400 text-sm" />
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="babatunde@example.com"
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl pl-10 pr-3 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Phone (NGN)</label>
              <div className="relative">
                <FiPhone className="absolute left-3.5 top-3 text-gray-400 text-sm" />
                <input
                  type="text"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="08031234567"
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl pl-10 pr-3 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">Password</label>
            <div className="relative">
              <FiLock className="absolute left-3.5 top-3 text-gray-400 text-sm" />
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="At least 6 characters"
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl pl-10 pr-3 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* ARTISAN EXTRA FIELDS */}
          {roleTab === 'artisan' && (
            <div className="pt-2 border-t border-slate-700/60 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-emerald-400 mb-1">Skill Profession</label>
                  <select
                    name="profession"
                    value={formData.profession}
                    onChange={handleChange}
                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Electrician">Electrician</option>
                    <option value="Plumber">Plumber</option>
                    <option value="Solar Installer">Solar Installer</option>
                    <option value="AC Technician">AC Technician</option>
                    <option value="Carpenter">Carpenter</option>
                    <option value="Tailor">Tailor</option>
                    <option value="Hair Stylist">Hair Stylist</option>
                    <option value="Mechanic">Mechanic</option>
                    <option value="POP Installer">POP Installer</option>
                    <option value="Bricklayer">Bricklayer</option>
                    <option value="Cleaner">Cleaner</option>
                    <option value="Tiler">Tiler</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-emerald-400 mb-1">Hourly Rate (NGN ₦)</label>
                  <input
                    type="number"
                    name="hourlyRate"
                    required
                    value={formData.hourlyRate}
                    onChange={handleChange}
                    placeholder="3000"
                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">City / Neighborhood</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="e.g. Ikeja, Lekki, Garki"
                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">State</label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Lagos">Lagos</option>
                    <option value="Abuja FCT">Abuja FCT</option>
                    <option value="Rivers">Rivers</option>
                    <option value="Oyo">Oyo</option>
                    <option value="Kano">Kano</option>
                    <option value="Enugu">Enugu</option>
                    <option value="Kaduna">Kaduna</option>
                    <option value="Edo">Edo</option>
                    <option value="Ebonyi">Ebonyi</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Trade Experience Bio</label>
                <textarea
                  name="bio"
                  rows="2"
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Describe your trade tools, experience, and services..."
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-emerald-500"
                ></textarea>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-emerald-950 transition-all text-sm disabled:opacity-50 mt-4"
          >
            {loading ? 'Creating Account...' : `Register as ${roleTab === 'artisan' ? 'Artisan' : 'Customer'}`}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-gray-400">
          Already registered?{' '}
          <Link to="/login" className="text-emerald-400 font-bold hover:underline">
            Sign In Here
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Register;
