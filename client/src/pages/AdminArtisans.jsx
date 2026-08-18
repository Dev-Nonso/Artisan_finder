/**
 * FILE PURPOSE:
 * Admin Artisan Verification Table Page.
 * Allows administrators to toggle verification badges for registered Nigerian artisans.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - react, useState, useEffect: State management hooks.
 * - adminAPI, artisanAPI: Service API for listing profiles and calling PATCH /api/admin/artisans/:id/verify.
 * - react-icons: Visual verification icons.
 */

import React, { useState, useEffect } from 'react';
import { adminAPI, artisanAPI } from '../services/api';
import { FiShield, FiCheckCircle, FiXCircle, FiSearch } from 'react-icons/fi';

const AdminArtisans = () => {
  const [artisans, setArtisans] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchArtisans();
  }, []);

  const fetchArtisans = async () => {
    try {
      setLoading(true);
      const res = await artisanAPI.getArtisans({ limit: 50 });
      if (res.data && res.data.success) {
        setArtisans(res.data.data || []);
      }
    } catch (err) {
      console.error('Error fetching artisans for admin:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVerification = async (profileId, currentStatus) => {
    try {
      const res = await adminAPI.verifyArtisan(profileId, !currentStatus);
      if (res.data && res.data.success) {
        fetchArtisans();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update verification status');
    }
  };

  const filteredArtisans = artisans.filter((art) => {
    const name = art.userId?.name || art.name || '';
    const prof = art.profession || '';
    const query = search.toLowerCase();
    return name.toLowerCase().includes(query) || prof.toLowerCase().includes(query);
  });

  return (
    <div className="min-h-screen bg-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <div>
          <h1 className="text-3xl font-extrabold flex items-center gap-2">
            <FiShield className="text-emerald-400" /> Artisan Verification Management
          </h1>
          <p className="text-gray-400 text-sm">Review trade credentials and grant verified badges</p>
        </div>

        {/* Filter */}
        <div className="bg-slate-800 border border-slate-700 p-4 rounded-2xl">
          <div className="relative max-w-md">
            <FiSearch className="absolute left-3.5 top-3 text-emerald-400" />
            <input
              type="text"
              placeholder="Search artisan name or trade..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-slate-800 border border-slate-700 rounded-3xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="p-8 text-center text-gray-400 text-sm">Loading artisans...</div>
          ) : filteredArtisans.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-300">
                <thead className="bg-slate-900 text-xs uppercase text-gray-400 border-b border-slate-700">
                  <tr>
                    <th className="px-6 py-4">Artisan</th>
                    <th className="px-6 py-4">Profession</th>
                    <th className="px-6 py-4">Rate / Hr</th>
                    <th className="px-6 py-4">Verification Status</th>
                    <th className="px-6 py-4 text-right">Toggle Badge</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60">
                  {filteredArtisans.map((art) => {
                    const user = art.userId || art;
                    const name = user.name || art.name || 'Artisan';
                    const isVerified = art.isVerified ?? user.isVerified ?? false;

                    return (
                      <tr key={art._id} className="hover:bg-slate-700/40 transition-colors">
                        <td className="px-6 py-4 font-bold text-white flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-emerald-400 font-bold">
                            {name.charAt(0)}
                          </div>
                          <div>
                            <div>{name}</div>
                            <div className="text-xs font-normal text-gray-400">{user.email}</div>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-xs font-semibold text-emerald-400">{art.profession}</td>

                        <td className="px-6 py-4 text-xs font-bold text-white">₦{art.hourlyRate?.toLocaleString()}</td>

                        <td className="px-6 py-4">
                          {isVerified ? (
                            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/40 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 w-fit">
                              <FiCheckCircle /> Verified
                            </span>
                          ) : (
                            <span className="bg-amber-500/10 text-amber-400 border border-amber-500/40 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 w-fit">
                              <FiXCircle /> Unverified
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleToggleVerification(art._id, isVerified)}
                            className={`text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-md ${
                              isVerified
                                ? 'bg-red-600/20 hover:bg-red-600/40 text-red-400 border border-red-500/30'
                                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            }`}
                          >
                            {isVerified ? 'Revoke Verification' : 'Verify Artisan'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-gray-400 text-xs">No artisan profiles found.</div>
          )}
        </div>

      </div>
    </div>
  );
};

export default AdminArtisans;
