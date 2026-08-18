/**
 * FILE PURPOSE:
 * User Profile Dashboard displaying authenticated account details, verification status, and security metrics.
 */

import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCheckCircle,
  FiBriefcase,
  FiLogOut,
} from "react-icons/fi";

import { FaShieldAlt } from "react-icons/fa";

const Profile = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Profile Card Header */}
        <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-8 shadow-2xl relative overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row items-center gap-6 relative z-10">
            <div className="w-24 h-24 rounded-3xl bg-slate-700 border-2 border-emerald-500 flex items-center justify-center text-4xl font-extrabold text-emerald-400 shadow-xl shrink-0">
              {user.name.charAt(0)}
            </div>

            <div className="text-center sm:text-left flex-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mb-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{user.name}</h1>
                {user.isVerified && (
                  <span className="bg-emerald-950 text-emerald-400 text-xs font-bold px-3 py-1 rounded-full border border-emerald-800 flex items-center gap-1">
                    <FiCheckCircle /> Verified {user.role === 'artisan' ? 'Trade Expert' : 'Member'}
                  </span>
                )}
                <span className="bg-slate-700 text-gray-200 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
                  {user.role}
                </span>
              </div>

              <p className="text-gray-400 text-sm flex items-center justify-center sm:justify-start gap-2">
                <FiMapPin className="text-emerald-400" />
                {user.city || 'Lagos'}, {user.state || 'Lagos'} State, Nigeria
              </p>
            </div>

            <button
              onClick={logout}
              className="bg-rose-950/80 hover:bg-rose-900 text-rose-300 px-5 py-2.5 rounded-2xl border border-rose-800 text-sm font-bold transition-all flex items-center gap-2"
            >
              <FiLogOut /> Logout
            </button>
          </div>
        </div>

        {/* User Account Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Contact Details */}
          <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6 shadow-xl">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2 border-b border-slate-700/60 pb-3">
              <FiUser className="text-emerald-400" /> Account Contact Info
            </h3>

            <div className="space-y-4 text-sm">
              <div>
                <span className="text-xs text-gray-400 block">Email Address</span>
                <span className="text-gray-200 font-semibold flex items-center gap-2">
                  <FiMail className="text-emerald-400" /> {user.email}
                </span>
              </div>

              <div>
                <span className="text-xs text-gray-400 block">Phone Number</span>
                <span className="text-gray-200 font-semibold flex items-center gap-2">
                  <FiPhone className="text-emerald-400" /> {user.phone}
                </span>
              </div>

              <div>
                <span className="text-xs text-gray-400 block">Location</span>
                <span className="text-gray-200 font-semibold">
                  {user.address ? `${user.address}, ` : ''}{user.city}, {user.state} State
                </span>
              </div>
            </div>
          </div>

          {/* Artisan Professional Specs (If Role === Artisan) */}
          {user.role === 'artisan' ? (
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2 border-b border-slate-700/60 pb-3">
                <FiBriefcase className="text-emerald-400" /> Trade Specifications
              </h3>

              <div className="space-y-4 text-sm">
                <div>
                  <span className="text-xs text-gray-400 block">Trade Profession</span>
                  <span className="text-emerald-400 font-bold text-base">{user.profession || 'Artisan'}</span>
                </div>

                <div>
                  <span className="text-xs text-gray-400 block">Hourly Fee</span>
                  <span className="text-white font-extrabold text-lg">₦{user.hourlyRate?.toLocaleString() || '3,000'} / hr</span>
                </div>

                <div>
                  <span className="text-xs text-gray-400 block">Rating & Feedback</span>
                  <span className="text-amber-400 font-bold">★ {user.rating || 4.8} / 5.0 ({user.reviewCount || 0} customer reviews)</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2 border-b border-slate-700/60 pb-3">
                <FaShieldAlt className="text-emerald-400" /> Trusted & Secure Platform
              </h3>

              <div className="space-y-3 text-xs text-gray-300 leading-relaxed">
                <div className="bg-emerald-950/60 border border-emerald-800/50 p-3 rounded-2xl text-emerald-300">
                  <span className="font-bold block mb-1">🔐 Safe & Secure Login</span>
                  We take your security seriously so you can focus on finding trusted artisans or growing your business.
                </div>
                <p>
                  •  Secure authentication protects your account.<br />
                  •  Your personal data is encrypted during transmission.<br />
                  •  Your login remains private and protected.
                </p>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default Profile;
