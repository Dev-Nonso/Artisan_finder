/**
 * FILE PURPOSE:
 * Artisan Dashboard Page.
 * Displays incoming service booking requests, allows status transitions (Accept, Complete, Cancel),
 * provides profile management controls, and enables artisans to create and manage showcase posts.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - react, useState, useEffect: State management hooks.
 * - react-router-dom Link: Link to ArtisanProfileForm for setup/edits.
 * - bookingAPI, artisanAPI, postAPI: Backend HTTP endpoints for bookings, profile data, and posts.
 * - useAuth context: Authenticated artisan user reference.
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingAPI, artisanAPI, postAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getImageUrl, handleImageError } from '../utils/imageUrl';
import {
  FiBriefcase,
  FiCalendar,
  FiClock,
  FiMapPin,
  FiCheckCircle,
  FiXCircle,
  FiEdit3,
  FiUserCheck,
  FiPhone,
  FiMail,
  FiPlus,
  FiFileText,
  FiTrash2,
  FiImage,
} from 'react-icons/fi';

const ArtisanDashboard = () => {
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [myPosts, setMyPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Post creation modal state
  const [showPostModal, setShowPostModal] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postImages, setPostImages] = useState(null);
  const [submittingPost, setSubmittingPost] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [profileRes, bookingsRes, postsRes] = await Promise.all([
        artisanAPI.getArtisanById(user._id).catch(() => null),
        bookingAPI.getBookings().catch(() => null),
        postAPI.getMyPosts().catch(() => null),
      ]);

      if (profileRes?.data?.success) {
        setProfile(profileRes.data.data);
      }

      if (bookingsRes?.data?.success) {
        setBookings(bookingsRes.data.data || []);
      }

      if (postsRes?.data?.success) {
        setMyPosts(postsRes.data.data || []);
      }
    } catch (err) {
      setError('Failed to load artisan dashboard details');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (bookingId, status) => {
    try {
      const res = await bookingAPI.updateBooking(bookingId, { status });
      if (res.data && res.data.success) {
        fetchDashboardData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update booking status');
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!postTitle.trim() || !postContent.trim()) {
      alert('Please fill in both title and content for your post');
      return;
    }

    try {
      setSubmittingPost(true);
      const formData = new FormData();
      formData.append('title', postTitle);
      formData.append('content', postContent);

      if (postImages && postImages.length > 0) {
        for (let i = 0; i < postImages.length; i++) {
          formData.append('images', postImages[i]);
        }
      }

      const res = await postAPI.createPost(formData);
      if (res.data && res.data.success) {
        alert('Post submitted successfully! An Admin will review and approve it before it goes live on the main page.');
        setPostTitle('');
        setPostContent('');
        setPostImages(null);
        setShowPostModal(false);
        fetchDashboardData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit post');
    } finally {
      setSubmittingPost(false);
    }
  };

  const handleDeletePost = async (postId, title) => {
    if (!window.confirm(`Are you sure you want to delete your post "${title}"?`)) {
      return;
    }

    try {
      const res = await postAPI.deletePost(postId);
      if (res.data && res.data.success) {
        fetchDashboardData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete post');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header & Quick Profile Banner */}
        <div className="bg-slate-800 border border-slate-700 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold">{user?.name || 'Artisan'}</h1>
              {profile?.isVerified && (
                <span className="bg-emerald-500/20 text-emerald-400 text-xs font-bold px-2.5 py-1 rounded-full border border-emerald-500/30 flex items-center gap-1">
                  <FiUserCheck /> Verified Expert
                </span>
              )}
            </div>
            <p className="text-emerald-400 font-semibold text-sm">
              {profile?.profession || user?.profession || 'Skilled Tradesperson'} • ₦{profile?.hourlyRate?.toLocaleString() || '3,000'} / hr
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowPostModal(true)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-5 py-3 rounded-2xl transition-all shadow-md flex items-center gap-2"
            >
              <FiPlus className="text-base" /> Create Showcase Post
            </button>

            <Link
              to="/edit-artisan-profile"
              className="bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs px-5 py-3 rounded-2xl transition-all shadow-md flex items-center gap-2"
            >
              <FiEdit3 /> {profile ? 'Edit Trade Profile' : 'Setup Profile'}
            </Link>
          </div>
        </div>

        {/* Incoming Bookings Section */}
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <FiBriefcase className="text-emerald-400" /> Incoming Service Requests ({bookings.length})
          </h2>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="bg-slate-800 h-28 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : bookings.length > 0 ? (
            <div className="space-y-4">
              {bookings.map((booking) => {
                const customer = booking.customer || {};

                return (
                  <div
                    key={booking._id}
                    className="bg-slate-800/90 border border-slate-700 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-slate-600 transition-all"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-lg font-bold text-white">{customer.name || 'Customer'}</h3>
                        <span className="bg-slate-900 text-gray-300 text-xs px-2.5 py-0.5 rounded border border-slate-700">
                          {booking.status}
                        </span>
                      </div>

                      <p className="text-emerald-300 text-sm font-medium">{booking.service}</p>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <FiCalendar className="text-emerald-400" /> Scheduled Date:{' '}
                          <strong className="text-white">
                            {new Date(booking.bookingDate).toLocaleDateString('en-GB', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </strong>
                        </span>

                        <span className="flex items-center gap-1">
                          <FiMapPin className="text-emerald-400" /> Address: {booking.address}
                        </span>

                        {customer.phone && (
                          <span className="flex items-center gap-1 text-emerald-400">
                            <FiPhone /> Call: {customer.phone}
                          </span>
                        )}
                      </div>

                      {booking.notes && (
                        <p className="text-xs text-gray-300 italic bg-slate-900/60 p-2.5 rounded-xl border border-slate-700/60">
                          Notes: "{booking.notes}"
                        </p>
                      )}
                    </div>

                    {/* Status Action Buttons */}
                    <div className="w-full md:w-auto flex flex-wrap md:flex-col items-center md:items-end justify-between gap-2 border-t md:border-t-0 border-slate-700/80 pt-4 md:pt-0">
                      {booking.status === 'Pending' && (
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleStatusUpdate(booking._id, 'Accepted')}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-md flex items-center gap-1"
                          >
                            <FiCheckCircle /> Accept Job
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(booking._id, 'Cancelled')}
                            className="bg-red-600/20 hover:bg-red-600/40 text-red-400 font-bold text-xs px-4 py-2 rounded-xl border border-red-500/30 transition-all"
                          >
                            Reject
                          </button>
                        </div>
                      )}

                      {booking.status === 'Accepted' && (
                        <button
                          onClick={() => handleStatusUpdate(booking._id, 'Completed')}
                          className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-md flex items-center gap-1"
                        >
                          <FiCheckCircle /> Mark Completed
                        </button>
                      )}

                      {booking.status === 'Completed' && (
                        <span className="text-xs text-emerald-400 font-bold flex items-center gap-1 bg-emerald-950 p-2 rounded-xl border border-emerald-800">
                          <FiCheckCircle /> Job Completed
                        </span>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-slate-800/60 border border-slate-700 rounded-3xl p-8 text-center max-w-md mx-auto">
              <h3 className="text-base font-bold text-white mb-1">No Booking Requests</h3>
              <p className="text-gray-400 text-xs">You have no incoming job bookings at the moment.</p>
            </div>
          )}
        </div>

        {/* My Posts & Project Showcase Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <FiFileText className="text-emerald-400" /> My Showcase Posts ({myPosts.length})
            </h2>
            <button
              onClick={() => setShowPostModal(true)}
              className="text-emerald-400 hover:text-emerald-300 font-bold text-xs flex items-center gap-1"
            >
              <FiPlus /> New Post
            </button>
          </div>

          {myPosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {myPosts.map((post) => (
                <div
                  key={post._id}
                  className="bg-slate-800/80 border border-slate-700 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-white line-clamp-1">{post.title}</h3>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${
                          post.status === 'approved'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                            : post.status === 'pending'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                            : 'bg-red-500/20 text-red-400 border border-red-500/40'
                        }`}
                      >
                        {post.status === 'pending'
                          ? 'Pending Review'
                          : post.status === 'approved'
                          ? 'Approved (Live)'
                          : 'Rejected'}
                      </span>
                    </div>

                    <p className="text-xs text-gray-300 line-clamp-3 leading-relaxed">{post.content}</p>

                    {post.images && post.images.length > 0 && (
                      <div className="flex gap-2 pt-2">
                        {post.images.map((img, idx) => (
                          <div key={idx} className="w-16 h-16 rounded-xl overflow-hidden bg-slate-900 border border-slate-700">
                            <img
                              src={getImageUrl(img, 'post')}
                              onError={(e) => handleImageError(e, 'post')}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {post.rejectionReason && (
                      <p className="text-xs text-red-400 italic bg-red-950/40 p-2 rounded-xl border border-red-800/40">
                        Admin Note: "{post.rejectionReason}"
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-700/60 text-xs text-gray-400">
                    <span>
                      {new Date(post.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    <button
                      onClick={() => handleDeletePost(post._id, post.title)}
                      className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-950/50 transition-colors"
                      title="Delete Post"
                    >
                      <FiTrash2 />
                    </button>
                  </div>

                </div>
              ))}
            </div>
          ) : (
            <div className="bg-slate-800/60 border border-slate-700 rounded-3xl p-8 text-center max-w-md mx-auto">
              <h3 className="text-base font-bold text-white mb-1">No Showcase Posts Yet</h3>
              <p className="text-gray-400 text-xs mb-4">Post photos and updates of your trade projects for Admin approval and site feature.</p>
              <button
                onClick={() => setShowPostModal(true)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all"
              >
                Create Your First Post
              </button>
            </div>
          )}
        </div>

        {/* CREATE POST MODAL */}
        {showPostModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-800 border border-slate-700 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
              
              <div className="flex items-center justify-between border-b border-slate-700 pb-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <FiFileText className="text-emerald-400" /> Create Artisan Work Showcase Post
                </h3>
                <button
                  onClick={() => setShowPostModal(false)}
                  className="text-gray-400 hover:text-white text-lg"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreatePost} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase mb-1">
                    Post Title / Project Headline
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 5KVA Solar Inverter & Battery Installation in Lekki"
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase mb-1">
                    Description / Project Details
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Describe the work done, materials used, time taken, or trade service offered..."
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase mb-1 flex items-center gap-1">
                    <FiImage /> Attach Project Photos (Max 5)
                  </label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => setPostImages(e.target.files)}
                    className="w-full text-xs text-gray-400 bg-slate-900 border border-slate-700 rounded-xl p-2 focus:outline-none"
                  />
                </div>

                <div className="bg-amber-950/40 border border-amber-800/40 p-3 rounded-2xl text-amber-300 text-xs">
                  ℹ️ Note: Your post will be sent to the Admin / Super Admin dashboard for review. Once approved, it will be displayed publicly on the Home page feed.
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700">
                  <button
                    type="button"
                    onClick={() => setShowPostModal(false)}
                    className="bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingPost}
                    className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs px-6 py-2.5 rounded-xl transition-all shadow-md"
                  >
                    {submittingPost ? 'Submitting...' : 'Submit for Admin Approval'}
                  </button>
                </div>
              </form>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default ArtisanDashboard;
