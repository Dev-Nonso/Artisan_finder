/**
 * FILE PURPOSE:
 * Searchable, filterable, and paginated Nigerian Artisan Directory Page.
 * 
 * QUERY PARAMETERS DYNAMICS:
 * Reads and syncs search params with backend GET /api/artisans endpoint.
 * Supports filtering by profession, location, skill tag, min rating, sorting, and page controls.
 */

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { artisanAPI } from '../services/api';
import ArtisanCard from '../components/ArtisanCard';
import { FiSearch, FiFilter, FiRefreshCw, FiAlertTriangle, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const PROFESSIONS = [
  'All',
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

const STATES = ['All', 'Lagos', 'Abuja FCT', 'Rivers', 'Oyo', 'Kano', 'Enugu', 'Kaduna', 'Edo', 'Abia', 'Ebonyi'];

const ArtisanDirectory = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [profession, setProfession] = useState(searchParams.get('profession') || 'All');
  const [state, setState] = useState(searchParams.get('state') || 'All');
  const [sort, setSort] = useState(searchParams.get('sort') || 'rating_desc');
  const [page, setPage] = useState(parseInt(searchParams.get('page'), 10) || 1);

  const [artisans, setArtisans] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, limit: 9 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchArtisans();
  }, [profession, state, sort, page]);

  const fetchArtisans = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 9,
        sort,
      };

      if (search) params.location = search;
      if (profession && profession !== 'All') params.profession = profession;
      if (state && state !== 'All') params.location = state;

      const res = await artisanAPI.getArtisans(params);
      if (res.data && res.data.success) {
        setArtisans(res.data.data || []);
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        }
      }
    } catch (err) {
      console.error('Error fetching artisans:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchArtisans();
  };

  const handleResetFilters = () => {
    setSearch('');
    setProfession('All');
    setState('All');
    setSort('rating_desc');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">
            Find Skilled <span className="text-emerald-400">Nigerian Artisans</span>
          </h1>
          <p className="text-gray-400 text-sm">
            Search verified electricians, plumbers, solar engineers, mechanics, and tailors across Nigeria.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-slate-800/90 border border-slate-700 p-6 rounded-3xl shadow-xl backdrop-blur-md">
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            
            <div className="sm:col-span-4 relative flex items-center">
              <FiSearch className="absolute left-4 text-emerald-400 text-base" />
              <input
                type="text"
                placeholder="Search trade, area or city..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-700 rounded-2xl pl-11 pr-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="sm:col-span-3">
              <select
                value={profession}
                onChange={(e) => {
                  setProfession(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-slate-900/90 border border-slate-700 rounded-2xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
              >
                {PROFESSIONS.map((prof) => (
                  <option key={prof} value={prof}>
                    {prof === 'All' ? 'All Trade Professions' : prof}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <select
                value={state}
                onChange={(e) => {
                  setState(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-slate-900/90 border border-slate-700 rounded-2xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500"
              >
                {STATES.map((st) => (
                  <option key={st} value={st}>
                    {st === 'All' ? 'All States' : st}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3 flex gap-2">
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-slate-900/90 border border-slate-700 rounded-2xl px-3 py-3 text-white text-xs focus:outline-none focus:border-emerald-500"
              >
                <option value="rating_desc">Highest Rated</option>
                <option value="price_asc">Rate: Low to High</option>
                <option value="price_desc">Rate: High to Low</option>
                <option value="experience_desc">Most Experienced</option>
              </select>

              <button
                type="button"
                onClick={handleResetFilters}
                className="bg-slate-700 hover:bg-slate-600 text-gray-300 p-3 rounded-2xl transition-all"
                title="Reset Filters"
              >
                <FiRefreshCw />
              </button>
            </div>

          </form>
        </div>

        {/* Directory Results Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="bg-slate-800 h-64 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : artisans.length > 0 ? (
          <div>
            <div className="flex justify-between items-center mb-6">
              <span className="text-gray-400 text-sm font-medium">
                Showing <strong className="text-emerald-400">{artisans.length}</strong> of{' '}
                <strong className="text-emerald-400">{pagination.total}</strong> available artisans
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {artisans.map((artisan) => (
                <ArtisanCard key={artisan._id} artisan={artisan} />
              ))}
            </div>

            {/* Pagination Controls */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center space-x-3 pt-6 border-t border-slate-800">
                <button
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                  disabled={page === 1}
                  className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1 transition-all"
                >
                  <FiChevronLeft /> Previous
                </button>

                <span className="text-xs text-gray-400 font-semibold px-3">
                  Page <span className="text-emerald-400 font-bold">{page}</span> of {pagination.totalPages}
                </span>

                <button
                  onClick={() => setPage((prev) => Math.min(prev + 1, pagination.totalPages))}
                  disabled={page >= pagination.totalPages}
                  className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1 transition-all"
                >
                  Next <FiChevronRight />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-slate-800/60 border border-slate-700/80 rounded-3xl p-12 text-center max-w-md mx-auto">
            <FiAlertTriangle className="text-amber-400 text-4xl mx-auto mb-3" />
            <h3 className="text-xl font-bold text-white mb-1">No Artisans Found</h3>
            <p className="text-gray-400 text-xs mb-6">
              No registered tradespeople matched your search filters. Try resetting filters or searching another state.
            </p>
            <button
              onClick={handleResetFilters}
              className="bg-emerald-600 text-white font-bold text-xs px-6 py-3 rounded-xl hover:bg-emerald-500 transition-all"
            >
              Reset All Filters
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default ArtisanDirectory;
