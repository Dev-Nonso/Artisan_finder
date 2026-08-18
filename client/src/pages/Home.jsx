/**
 * FILE PURPOSE:
 * Home Landing Page displaying hero banner, trade category grid, search bar, value propositions, and featured artisans.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { artisanAPI, postAPI } from '../services/api';
import { getImageUrl, handleImageError } from '../utils/imageUrl';
import ArtisanCard from '../components/ArtisanCard';
import {
  FiSearch,
  FiZap,
  FiSun,
  FiScissors,
  FiCheckCircle,
  FiTrendingUp,
  FiStar,
  FiMapPin,
  FiFileText,
  FiUserCheck,
} from "react-icons/fi";

import { FaShieldAlt, FaTools } from "react-icons/fa";

const NIGERIAN_TRADES = [
  { name: 'Electrician', icon: FiZap, count: '450+ Verified', color: 'from-amber-500 to-orange-600' },
  { name: 'Plumber', icon: FaTools, count: '380+ Verified', color: 'from-blue-500 to-cyan-600' },
  { name: 'Solar Installer', icon: FiSun, count: '290+ Verified', color: 'from-emerald-500 to-teal-600' },
  { name: 'AC Technician', icon: FaTools, count: '310+ Verified', color: 'from-sky-500 to-indigo-600' },
  { name: 'Carpenter', icon: FaTools, count: '240+ Verified', color: 'from-amber-600 to-yellow-700' },
  { name: 'Tailor', icon: FiScissors, count: '520+ Verified', color: 'from-pink-500 to-rose-600' },
];

const Home = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [profession, setProfession] = useState('All');
  const [featuredArtisans, setFeaturedArtisans] = useState([]);
  const [approvedPosts, setApprovedPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [artisansRes, postsRes] = await Promise.all([
        artisanAPI.getArtisans({}),
        postAPI.getApprovedPosts({ limit: 6 }).catch(() => null),
      ]);

      if (artisansRes.data && artisansRes.data.success) {
        setFeaturedArtisans(artisansRes.data.data.slice(0, 6));
      }
      if (postsRes?.data && postsRes.data.success) {
        setApprovedPosts(postsRes.data.data || []);
      }
    } catch (err) {
      console.error('Failed to load home page data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(`/directory?search=${encodeURIComponent(search)}&profession=${encodeURIComponent(profession)}`);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      
      {/* HERO SECTION */}
      <section className="relative pt-20 pb-32 px-4 sm:px-6 lg:px-8 overflow-hidden">

        {/* Background Decorative Glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-600/15 rounded-full blur-[140px] pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          
          <div className="inline-flex items-center gap-2 bg-emerald-950/80 border border-emerald-800/60 px-4 py-2 rounded-full text-emerald-400 text-xs sm:text-sm font-semibold mb-8 backdrop-blur-md">
            <FaShieldAlt className="text-emerald-400 text-base" />
            <span>Nigeria’s Most Trusted Tradespeople & Artisan Marketplace</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight mb-6">
            Find & Hire Verified <br />
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 bg-clip-text text-transparent">
              Skilled Artisans Near You
            </span>
          </h1>

          <p className="text-gray-300 text-base sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
            Connect instantly with electricians, plumbers, solar engineers, tailors, AC repairers, and carpenters across Lagos, Abuja, Port Harcourt Ibadan, Enugu, and Ebonyi.
          </p>

          {/* Interactive Search Bar Form */}
          <form
            onSubmit={handleSearchSubmit}
            className="bg-slate-800/90 border border-slate-700 p-3 sm:p-4 rounded-3xl shadow-2xl backdrop-blur-md max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-12 gap-3"
          >
            <div className="sm:col-span-6 relative flex items-center">
              <FiSearch className="absolute left-4 text-emerald-400 text-lg" />
              <input
                type="text"
                placeholder="Search trade (e.g. Electrician, Solar, Plumbing)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-900/80 text-white placeholder-gray-400 pl-11 pr-4 py-3 rounded-2xl border border-slate-700 focus:outline-none focus:border-emerald-500 text-sm"
              />
            </div>

            <div className="sm:col-span-4 flex items-center">
              <select
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                className="w-full bg-slate-900/80 text-gray-200 px-4 py-3 rounded-2xl border border-slate-700 focus:outline-none focus:border-emerald-500 text-sm"
              >
                <option value="All">All Professions</option>
                <option value="Electrician">Electrician</option>
                <option value="Plumber">Plumber</option>
                <option value="Solar Installer">Solar Installer</option>
                <option value="AC Technician">AC Technician</option>
                <option value="Carpenter">Carpenter</option>
                <option value="Tailor">Tailor</option>
                <option value="Hair Stylist">Hair Stylist</option>
                <option value="Mechanic">Mechanic</option>
                <option value="POP Installer">POP Installer</option>
                <option value="Cleaner">Cleaner</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-2xl transition-all shadow-lg shadow-emerald-950 flex items-center justify-center gap-2"
              >
                <FiSearch /> Search
              </button>
            </div>
          </form>

        </div>
      </section>

      {/* POPULAR TRADES CATEGORY GRID */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-white mb-3">Explore Popular Trades</h2>
          <p className="text-gray-400 text-sm">Select a category to quickly find verified Nigerian artisans</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {NIGERIAN_TRADES.map((trade, idx) => {
            const Icon = trade.icon;
            return (
              <div
                key={idx}
                onClick={() => navigate(`/directory?profession=${encodeURIComponent(trade.name)}`)}
                className="bg-slate-800/60 border border-slate-700/80 hover:border-emerald-500/60 p-5 rounded-2xl text-center cursor-pointer transition-all hover:-translate-y-1 group"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${trade.color} flex items-center justify-center text-white text-xl mx-auto mb-3 shadow-md`}>
                  <Icon />
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
                  {trade.name}
                </h3>
                <span className="text-[11px] text-emerald-400 font-medium block mt-1">
                  {trade.count}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* FEATURED ARTISANS SECTION */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-slate-950/40 rounded-3xl border border-slate-800/80 my-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10 gap-4">
          <div>
            <span className="text-emerald-400 font-semibold text-xs uppercase tracking-widest">Handpicked Tradespeople</span>
            <h2 className="text-3xl font-extrabold text-white">Top Rated Nigerian Artisans</h2>
          </div>
          <Link
            to="/directory"
            className="text-emerald-400 hover:text-emerald-300 font-bold text-sm flex items-center gap-1.5 bg-slate-800 px-4 py-2 rounded-xl border border-slate-700"
          >
            View All Artisans →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-slate-800 h-64 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredArtisans.map((artisan) => (
              <ArtisanCard key={artisan._id} artisan={artisan} />
            ))}
          </div>
        )}
      </section>

      {/* APPROVED ARTISAN PROJECTS & WORK SHOWCASE SECTION */}
      {approvedPosts.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-emerald-400 font-semibold text-xs uppercase tracking-widest flex items-center justify-center gap-1">
              <FiCheckCircle /> Admin Approved Standard
            </span>
            <h2 className="text-3xl font-extrabold text-white mt-1">Artisan Work Showcase</h2>
            <p className="text-gray-400 text-sm max-w-lg mx-auto mt-2">
              Verified projects and real jobs completed by skilled Nigerian tradespeople.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {approvedPosts.map((post) => {
              const artisan = post.artisanId || {};

              return (
                <div
                  key={post._id}
                  className="bg-slate-800/80 border border-slate-700 hover:border-emerald-500/50 rounded-3xl p-6 shadow-xl transition-all flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-3">
                    
                    {/* Author Header */}
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-emerald-400 font-bold overflow-hidden border border-slate-600">
                        {artisan.avatar ? (
                          <img
                            src={getImageUrl(artisan.avatar, 'avatar')}
                            onError={(e) => handleImageError(e, 'avatar')}
                            alt={artisan.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          artisan.name?.charAt(0) || 'A'
                        )}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
                          {artisan.name || 'Artisan'}
                        </h4>
                        <span className="text-xs text-emerald-400 font-medium block">
                          {artisan.profession || 'Skilled Tradesperson'} • {artisan.city || 'Lagos'}
                        </span>
                      </div>
                    </div>

                    {/* Image Attachment Preview */}
                    {post.images && post.images.length > 0 && (
                      <div className="w-full h-48 rounded-2xl overflow-hidden bg-slate-900 border border-slate-700">
                        <img
                          src={getImageUrl(post.images[0], 'post')}
                          onError={(e) => handleImageError(e, 'post')}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}

                    <div>
                      <h3 className="text-base font-bold text-white mb-1.5">{post.title}</h3>
                      <p className="text-xs text-gray-300 line-clamp-3 leading-relaxed">{post.content}</p>
                    </div>

                  </div>

                  <div className="pt-3 border-t border-slate-700/60 flex items-center justify-between text-xs">
                    <span className="text-gray-400">
                      {new Date(post.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1 bg-emerald-950/80 px-2.5 py-1 rounded-full border border-emerald-800/60">
                      <FiCheckCircle /> Verified Quality
                    </span>
                  </div>

                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* WHY CHOOSE ARTISAN FINDER NIGERIA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-extrabold text-white mb-3">Why Thousands Trust Artisan Finder</h2>
          <p className="text-gray-400 text-sm max-w-xl mx-auto">Built with strict security, identity verification, and direct artisan communication.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-slate-800/50 p-8 rounded-3xl border border-slate-700/60">
            <div className="w-14 h-14 rounded-2xl bg-emerald-950 text-emerald-400 flex items-center justify-center text-2xl mb-5 border border-emerald-800/50">
              <FaShieldAlt />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Verified Identity & Skill</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Every artisan profile undergoes NIN & trade skill evaluation to guarantee safety and professional service delivery.
            </p>
          </div>

          <div className="bg-slate-800/50 p-8 rounded-3xl border border-slate-700/60">
            <div className="w-14 h-14 rounded-2xl bg-amber-950 text-amber-400 flex items-center justify-center text-2xl mb-5 border border-amber-800/50">
              <FiStar />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Zero Middleman Fees</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Call or WhatsApp artisans directly. Negotiate transparent rates directly without inflated broker markups.
            </p>
          </div>

          <div className="bg-slate-800/50 p-8 rounded-3xl border border-slate-700/60">
            <div className="w-14 h-14 rounded-2xl bg-blue-950 text-blue-400 flex items-center justify-center text-2xl mb-5 border border-blue-800/50">
              <FiMapPin />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">36 State Nationwide Coverage</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              From Lagos Mainland and Lekki to Abuja FCT, Port Harcourt, Ibadan, Eungu, and Ebonyi, find reliable help right in your neighborhood.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;
