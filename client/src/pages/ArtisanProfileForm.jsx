/**
 * FILE PURPOSE:
 * Artisan Profile Create/Edit Form Page.
 * Allows artisans to setup or update their trade profession, hourly rate, service coverage area, skills tags, description bio, and portfolio image uploads.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - react, useState, useEffect: React hooks for managing form state and upload previews.
 * - react-router-dom useNavigate: Page redirection after successful submit.
 * - artisanAPI: API service for profile HTTP POST/PUT operations.
 * - useAuth context: Provides authenticated user state.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { artisanAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FiBriefcase, FiDollarSign, FiMapPin, FiClock, FiFileText, FiUpload, FiCheck } from 'react-icons/fi';

const PROFESSIONS = [
  'Electrician',
  'Plumber',
  'Solar Installer',
  'AC Technician',
  'Carpenter',
  'Tailor',
  'Hair Stylist',
  'Mechanic',
  'POP Installer',
  'Bricklayer',
  'Cleaner',
  'Tiler',
];

const ArtisanProfileForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    profession: 'Electrician',
    hourlyRate: 3000,
    serviceArea: '',
    yearsOfExperience: 3,
    availability: 'Mondays - Saturdays (8:00 AM - 6:00 PM)',
    description: '',
    skills: '',
  });

  const [portfolioFiles, setPortfolioFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [existingProfileId, setExistingProfileId] = useState(null);

  useEffect(() => {
    // Check if user already has an existing profile to populate form for edit
    if (user?._id) {
      checkExistingProfile();
    }
  }, [user]);

  const checkExistingProfile = async () => {
    try {
      const res = await artisanAPI.getArtisanById(user._id);
      if (res.data && res.data.success && res.data.data) {
        const prof = res.data.data;
        setExistingProfileId(prof._id);
        setFormData({
          profession: prof.profession || 'Electrician',
          hourlyRate: prof.hourlyRate || 3000,
          serviceArea: prof.serviceArea || '',
          yearsOfExperience: prof.yearsOfExperience || 0,
          availability: prof.availability || 'Mondays - Saturdays (8:00 AM - 6:00 PM)',
          description: prof.description || '',
          skills: Array.isArray(prof.skills) ? prof.skills.join(', ') : prof.skills || '',
        });
      }
    } catch (err) {
      // Profile does not exist yet (first time creation)
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 6) {
      setError('You can upload a maximum of 6 portfolio images');
      return;
    }
    setPortfolioFiles(files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg('');

    try {
      const submitData = new FormData();
      Object.keys(formData).forEach((key) => {
        submitData.append(key, formData[key]);
      });

      portfolioFiles.forEach((file) => {
        submitData.append('portfolioImages', file);
      });

      let res;
      if (existingProfileId) {
        res = await artisanAPI.updateProfile(existingProfileId, submitData);
      } else {
        res = await artisanAPI.createProfile(submitData);
      }

      if (res.data && res.data.success) {
        setSuccessMsg(existingProfileId ? 'Profile updated successfully!' : 'Artisan profile created!');
        setTimeout(() => {
          navigate('/artisan-dashboard');
        }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save artisan profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold mb-2">
            {existingProfileId ? 'Edit Your Trade Profile' : 'Setup Your Artisan Profile'}
          </h1>
          <p className="text-gray-400 text-sm">
            Showcase your skills, service rate, and portfolio to customers across Nigeria.
          </p>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-3xl p-6 sm:p-8 shadow-2xl">
          
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 text-xs p-4 rounded-2xl mb-6">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/50 text-emerald-400 text-xs p-4 rounded-2xl mb-6 flex items-center gap-2 font-bold">
              <FiCheck /> {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Trade Profession */}
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                Primary Trade Profession *
              </label>
              <select
                name="profession"
                value={formData.profession}
                onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
              >
                {PROFESSIONS.map((prof) => (
                  <option key={prof} value={prof}>
                    {prof}
                  </option>
                ))}
              </select>
            </div>

            {/* Hourly Rate & Years Experience */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                  Hourly Rate (NGN ₦) *
                </label>
                <div className="relative">
                  <FiDollarSign className="absolute left-4 top-3.5 text-emerald-400" />
                  <input
                    type="number"
                    name="hourlyRate"
                    value={formData.hourlyRate}
                    onChange={handleChange}
                    min="500"
                    step="500"
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded-2xl pl-11 pr-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                  Years of Experience
                </label>
                <div className="relative">
                  <FiClock className="absolute left-4 top-3.5 text-emerald-400" />
                  <input
                    type="number"
                    name="yearsOfExperience"
                    value={formData.yearsOfExperience}
                    onChange={handleChange}
                    min="0"
                    className="w-full bg-slate-900 border border-slate-700 rounded-2xl pl-11 pr-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* Service Coverage Area */}
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                Service Area / Coverage *
              </label>
              <div className="relative">
                <FiMapPin className="absolute left-4 top-3.5 text-emerald-400" />
                <input
                  type="text"
                  name="serviceArea"
                  placeholder="e.g., Ikeja, Lekki, Victoria Island, Surulere"
                  value={formData.serviceArea}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-2xl pl-11 pr-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Skills Tags */}
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                Skill Tags (Comma separated)
              </label>
              <input
                type="text"
                name="skills"
                placeholder="e.g. Solar Inverter, Changeover Switches, Conduit Wiring"
                value={formData.skills}
                onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Bio / Description */}
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                Service Description & Experience Bio *
              </label>
              <textarea
                name="description"
                rows="4"
                placeholder="Describe your qualifications, safety compliance, and typical project scope..."
                value={formData.description}
                onChange={handleChange}
                required
                className="w-full bg-slate-900 border border-slate-700 rounded-2xl p-4 text-white text-sm focus:outline-none focus:border-emerald-500"
              ></textarea>
            </div>

            {/* Portfolio File Upload */}
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                Upload Portfolio Photos (Max 6 photos, 2MB limit per photo)
              </label>
              <div className="border-2 border-dashed border-slate-700 rounded-2xl p-6 text-center hover:border-emerald-500/60 transition-colors">
                <FiUpload className="text-3xl text-emerald-400 mx-auto mb-2" />
                <input
                  type="file"
                  multiple
                  accept="image/png, image/jpeg, image/jpg"
                  onChange={handleFileChange}
                  className="hidden"
                  id="portfolio-upload"
                />
                <label
                  htmlFor="portfolio-upload"
                  className="cursor-pointer text-xs font-bold text-emerald-400 hover:underline"
                >
                  Choose Images from Device
                </label>
                {portfolioFiles.length > 0 && (
                  <p className="text-xs text-gray-300 font-semibold mt-2">
                    {portfolioFiles.length} file(s) selected: {portfolioFiles.map((f) => f.name).join(', ')}
                  </p>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold py-3.5 rounded-2xl shadow-xl transition-all"
            >
              {loading ? 'Saving Profile...' : existingProfileId ? 'Update Profile' : 'Save Profile'}
            </button>

          </form>

        </div>

      </div>
    </div>
  );
};

export default ArtisanProfileForm;
