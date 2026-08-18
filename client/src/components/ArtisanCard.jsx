/**
 * FILE PURPOSE:
 * Reusable UI card component presenting an artisan's profile summary, trade skills, rating, hourly rate, location, and navigation link.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - react, useState: React UI rendering and modal toggle state.
 * - react-router-dom Link: Navigation to detail page.
 * - react-icons: Visual indicator icons.
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCheckCircle, FiStar, FiMapPin, FiClock, FiPhone, FiMail, FiX, FiArrowRight } from 'react-icons/fi';

import { getImageUrl, handleImageError } from '../utils/imageUrl';

const ArtisanCard = ({ artisan }) => {
  const [showContactModal, setShowContactModal] = useState(false);

  // Normalize data whether passed from ArtisanProfile or populated User object
  const user = artisan.userId || artisan;
  const name = user.name || artisan.name || 'Skilled Artisan';
  const profession = artisan.profession || user.profession || 'Tradesperson';
  const avatar = user.avatar || artisan.avatar;
  const isVerified = artisan.isVerified ?? user.isVerified ?? false;
  const rating = artisan.rating || user.rating || 0;
  const totalReviews = artisan.totalReviews || user.reviewCount || 0;
  const description = artisan.description || user.bio || 'Experienced Nigerian artisan dedicated to high-quality craftsmanship, safety standards, and timely delivery.';
  const city = user.city || 'Abakaliki';
  const state = user.state || 'Ebonyi';
  const yearsExp = artisan.yearsOfExperience || user.yearsOfExperience || 0;
  const hourlyRate = artisan.hourlyRate || user.hourlyRate || 3000;
  const phone = user.phone || '08000000000';
  const email = user.email || 'artisan@artisanfinder.ng';
  const skills = artisan.skills || [];
  const profileId = artisan._id || user._id;
  const artisanUserId = user._id || profileId;

  return (
    <>
      <div className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-emerald-500/50 rounded-2xl p-6 transition-all duration-300 shadow-xl flex flex-col justify-between group hover:shadow-emerald-950/40">
        <div>
          {/* Header & Verification Badge */}
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-slate-700 overflow-hidden flex items-center justify-center text-xl font-bold text-emerald-400 border border-slate-600">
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
                  <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-1 shadow-md" title="Verified Trade Expert">
                    <FiCheckCircle className="text-xs" />
                  </div>
                )}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
                  {name}
                </h3>
                <span className="inline-block bg-emerald-950 text-emerald-400 text-xs font-semibold px-2.5 py-0.5 rounded-md border border-emerald-800/50 mt-1">
                  {profession}
                </span>
              </div>
            </div>

            {/* Rating */}
            <div className="flex items-center space-x-1 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-700">
              <FiStar className="text-amber-400 fill-amber-400 text-sm" />
              <span className="text-sm font-bold text-white">{rating > 0 ? rating.toFixed(1) : 'New'}</span>
              <span className="text-xs text-gray-400">({totalReviews})</span>
            </div>
          </div>

          {/* Description */}
          <p className="text-gray-300 text-xs leading-relaxed line-clamp-3 mb-4">
            {description}
          </p>

          {/* Skill Badges */}
          {skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {skills.slice(0, 3).map((skill, idx) => (
                <span key={idx} className="bg-slate-900 text-slate-300 text-[10px] px-2 py-0.5 rounded border border-slate-700">
                  {skill}
                </span>
              ))}
              {skills.length > 3 && (
                <span className="text-[10px] text-gray-400 flex items-center">+{skills.length - 3} more</span>
              )}
            </div>
          )}

          {/* Details Pill Row */}
          <div className="grid grid-cols-2 gap-2 text-xs mb-4">
            <div className="flex items-center text-gray-400 bg-slate-900/60 p-2 rounded-lg">
              <FiMapPin className="text-emerald-400 mr-1.5 shrink-0" />
              <span className="truncate">{city}, {state}</span>
            </div>
            <div className="flex items-center text-gray-400 bg-slate-900/60 p-2 rounded-lg">
              <FiClock className="text-emerald-400 mr-1.5 shrink-0" />
              <span>{yearsExp}+ yrs exp</span>
            </div>
          </div>
        </div>

        {/* Card Footer Rate & Actions */}
        <div className="pt-4 border-t border-slate-700/60 flex items-center justify-between gap-2">
          <div>
            <span className="text-xs text-gray-400 block">Rate / Hour</span>
            <span className="text-lg font-extrabold text-emerald-400">
              ₦{hourlyRate ? hourlyRate.toLocaleString() : '3,000'}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <Link
              to={`/artisans/${profileId}`}
              className="bg-slate-700 hover:bg-slate-600 text-emerald-300 font-semibold text-xs px-3 py-2.5 rounded-xl transition-all flex items-center gap-1"
            >
              View <FiArrowRight />
            </Link>

            <Link
              to={`/book/${artisanUserId}`}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-3.5 py-2.5 rounded-xl transition-all shadow-md shadow-emerald-950"
            >
              Hire Now
            </Link>
          </div>
        </div>
      </div>

      {/* Contact Details Modal */}
      {showContactModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-800 border border-slate-700 rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowContactModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white text-xl p-2"
            >
              <FiX />
            </button>

            <div className="text-center mb-6">
              <div className="w-20 h-20 rounded-full bg-emerald-600/20 border-2 border-emerald-500 text-emerald-400 text-3xl flex items-center justify-center mx-auto mb-3">
                <FiPhone />
              </div>
              <h3 className="text-xl font-bold text-white">{name}</h3>
              <p className="text-emerald-400 text-sm font-semibold">{profession}</p>
              <p className="text-xs text-gray-400 mt-1">{city}, {state} State</p>
            </div>

            <div className="space-y-3 bg-slate-900/80 p-4 rounded-2xl border border-slate-700/60 mb-6">
              <div className="flex items-center justify-between text-sm py-1 border-b border-slate-800">
                <span className="text-gray-400 flex items-center gap-2"><FiPhone className="text-emerald-400" /> Direct Call:</span>
                <a href={`tel:${phone}`} className="text-emerald-300 font-bold hover:underline">
                  {phone}
                </a>
              </div>
              <div className="flex items-center justify-between text-sm py-1 border-b border-slate-800">
                <span className="text-gray-400 flex items-center gap-2"><FiMail className="text-emerald-400" /> Email:</span>
                <a href={`mailto:${email}`} className="text-emerald-300 font-bold hover:underline truncate max-w-[180px]">
                  {email}
                </a>
              </div>
              <div className="flex items-center justify-between text-sm py-1">
                <span className="text-gray-400">Hourly Fee:</span>
                <span className="text-white font-extrabold">₦{hourlyRate?.toLocaleString()} / hr</span>
              </div>
            </div>

            <Link
              to={`/book/${artisanUserId}`}
              onClick={() => setShowContactModal(false)}
              className="block text-center w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl shadow-lg transition-all"
            >
              Book Service
            </Link>
          </div>
        </div>
      )}
    </>
  );
};

export default ArtisanCard;
