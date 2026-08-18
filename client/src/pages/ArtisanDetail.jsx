/**
 * FILE PURPOSE:
 * Artisan Profile Detail Page displaying comprehensive trade bio, portfolio images gallery,
 * skills tags, location, rate, and a direct "Book Service" action button.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - react, useState, useEffect: React hooks for fetching and holding profile state.
 * - react-router-dom useParams, Link: Route parameters and page navigation.
 * - artisanAPI: API client for fetching profile details.
 * - react-icons: Icons for UI presentation.
 */

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { artisanAPI } from '../services/api';
import { getImageUrl, handleImageError } from '../utils/imageUrl';
import {
  FiCheckCircle,
  FiStar,
  FiMapPin,
  FiClock,
  FiCalendar,
  FiShield,
  FiBriefcase,
  FiPhone,
  FiMail,
  FiImage,
} from 'react-icons/fi';

const ArtisanDetail = () => {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    fetchProfileDetail();
  }, [id]);

  const fetchProfileDetail = async () => {
    try {
      setLoading(true);
      const res = await artisanAPI.getArtisanById(id);
      if (res.data && res.data.success) {
        setProfile(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load artisan profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400 text-sm">Loading artisan profile...</p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">
        <div className="bg-slate-800 border border-slate-700 rounded-3xl p-8 max-w-md text-center">
          <h2 className="text-xl font-bold text-red-400 mb-2">Profile Not Found</h2>
          <p className="text-gray-400 text-sm mb-6">{error || 'The requested artisan profile does not exist.'}</p>
          <Link
            to="/artisans"
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-2.5 rounded-xl transition-all"
          >
            Back to Directory
          </Link>
        </div>
      </div>
    );
  }

  const user = profile.userId || profile;
  const name = user.name || profile.name || 'Skilled Artisan';
  const profession = profile.profession || user.profession || 'Tradesperson';
  const avatar = user.avatar || profile.avatar;
  const isVerified = profile.isVerified ?? user.isVerified ?? false;
  const rating = profile.rating || user.rating || 0;
  const totalReviews = profile.totalReviews || user.reviewCount || 0;
  const description = profile.description || user.bio || '';
  const city = user.city || 'Lagos';
  const state = user.state || 'Lagos';
  const yearsExp = profile.yearsOfExperience || user.yearsOfExperience || 0;
  const hourlyRate = profile.hourlyRate || user.hourlyRate || 3000;
  const phone = user.phone || 'N/A';
  const email = user.email || 'N/A';
  const skills = profile.skills || [];
  const portfolioImages = profile.portfolioImages || [];
  const artisanUserId = user._id || profile._id;

  return (
    <div className="min-h-screen bg-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Main Header Card */}
        <div className="bg-slate-800/90 border border-slate-700 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-slate-700 overflow-hidden border-2 border-emerald-500/50 flex items-center justify-center text-3xl font-extrabold text-emerald-400">
                  {avatar ? (
                    <img
                      src={getImageUrl(avatar, 'avatar')}
                      onError={(e) => handleImageError(e, 'avatar')}
                      alt={name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    name.charAt(0)
                  )}
                </div>
                {isVerified && (
                  <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white rounded-full p-2 shadow-lg" title="Verified Trade Expert">
                    <FiCheckCircle className="text-base" />
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center space-x-3 mb-1">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{name}</h1>
                </div>

                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="bg-emerald-950 text-emerald-400 text-xs font-bold px-3 py-1 rounded-lg border border-emerald-800/60">
                    {profession}
                  </span>
                  {isVerified && (
                    <span className="bg-emerald-500/20 text-emerald-300 text-xs font-bold px-2.5 py-1 rounded-lg border border-emerald-500/40 flex items-center gap-1">
                      <FiShield /> Verified Expert
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-4 text-xs text-gray-400">
                  <span className="flex items-center gap-1"><FiMapPin className="text-emerald-400" /> {city}, {state}</span>
                  <span className="flex items-center gap-1"><FiClock className="text-emerald-400" /> {yearsExp}+ Years Exp</span>
                </div>
              </div>
            </div>

            {/* Rate & Hire CTA */}
            <div className="w-full sm:w-auto bg-slate-900/90 border border-slate-700/80 p-5 rounded-2xl text-center sm:text-right space-y-3">
              <div>
                <span className="text-xs text-gray-400 block">Service Rate</span>
                <span className="text-2xl font-black text-emerald-400">₦{hourlyRate.toLocaleString()} <span className="text-xs font-normal text-gray-400">/ hr</span></span>
              </div>

              <Link
                to={`/book/${artisanUserId}`}
                className="block w-full sm:w-auto text-center bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm px-6 py-3 rounded-xl transition-all shadow-lg shadow-emerald-950"
              >
                Hire This Artisan
              </Link>
            </div>

          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left / Main Column (Bio & Portfolio) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* About / Description */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-3xl p-6 shadow-xl">
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <FiBriefcase className="text-emerald-400" /> About Services
              </h2>
              <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-line">
                {description}
              </p>
            </div>

            {/* Skills & Expertise */}
            {skills.length > 0 && (
              <div className="bg-slate-800/80 border border-slate-700 rounded-3xl p-6 shadow-xl">
                <h2 className="text-lg font-bold text-white mb-4">Trade Skills & Specialties</h2>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="bg-slate-900 text-emerald-300 text-xs font-medium px-3.5 py-1.5 rounded-xl border border-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Portfolio Gallery */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-3xl p-6 shadow-xl">
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <FiImage className="text-emerald-400" /> Work Portfolio
              </h2>

              {portfolioImages.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {portfolioImages.map((imgPath, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedImage(getImageUrl(imgPath, 'post'))}
                      className="aspect-square bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 cursor-pointer hover:border-emerald-500 transition-all group relative"
                    >
                      <img
                        src={getImageUrl(imgPath, 'post')}
                        onError={(e) => handleImageError(e, 'post')}
                        alt={`Portfolio ${idx + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-xs italic">No portfolio images uploaded yet.</p>
              )}
            </div>

          </div>

          {/* Right Column (Overview Sidebar) */}
          <div className="space-y-6">
            
            {/* Service Specs Card */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-md font-bold text-white border-b border-slate-700 pb-3">Operational Info</h3>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-gray-400 block mb-0.5">Service Coverage Area:</span>
                  <span className="text-emerald-300 font-semibold">{profile.serviceArea || `${city}, ${state}`}</span>
                </div>

                <div>
                  <span className="text-gray-400 block mb-0.5">Availability Schedule:</span>
                  <span className="text-white font-medium">{profile.availability || 'Weekdays & Weekends'}</span>
                </div>

                <div>
                  <span className="text-gray-400 block mb-0.5">Completed Jobs:</span>
                  <span className="text-white font-bold">{profile.completedJobs || 0} jobs completed</span>
                </div>
              </div>
            </div>

            {/* Direct Contact Info Card */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-md font-bold text-white border-b border-slate-700 pb-3">Contact Artisan</h3>

              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-3">
                  <FiPhone className="text-emerald-400 text-base" />
                  <div>
                    <span className="text-gray-400 block">Phone</span>
                    <a href={`tel:${phone}`} className="text-white font-bold hover:underline">{phone}</a>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <FiMail className="text-emerald-400 text-base" />
                  <div className="overflow-hidden">
                    <span className="text-gray-400 block">Email</span>
                    <a href={`mailto:${email}`} className="text-white font-bold hover:underline truncate block">{email}</a>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Image Preview Modal */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <img src={selectedImage} alt="Portfolio preview" className="max-w-4xl max-h-[85vh] rounded-2xl object-contain shadow-2xl" />
        </div>
      )}
    </div>
  );
};

export default ArtisanDetail;
