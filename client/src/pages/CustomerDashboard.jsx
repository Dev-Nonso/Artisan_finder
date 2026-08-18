/**
 * FILE PURPOSE:
 * Customer Dashboard Page.
 * Displays active and historical service bookings created by the customer, status badges, cancel options,
 * and enables customers to post reviews/updates for Admin review and cross-checking.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - react, useState, useEffect: React hooks for managing state and fetching user bookings & posts.
 * - bookingAPI, postAPI: Service API for listing bookings and submitting posts.
 * - react-icons: Visual icons for actions and status indicators.
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingAPI, postAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getImageUrl, handleImageError } from '../utils/imageUrl';
import {
  FiCalendar,
  FiClock,
  FiMapPin,
  FiCheckCircle,
  FiXCircle,
  FiAlertCircle,
  FiPlus,
  FiFileText,
  FiTrash2,
  FiImage,
} from 'react-icons/fi';

const CustomerDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [myPosts, setMyPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Post modal state
  const [showPostModal, setShowPostModal] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postImages, setPostImages] = useState(null);
  const [submittingPost, setSubmittingPost] = useState(false);

  useEffect(() => {
    fetchCustomerData();
  }, []);

  const fetchCustomerData = async () => {
    try {
      setLoading(true);
      const [bookingsRes, postsRes] = await Promise.all([
        bookingAPI.getBookings().catch(() => null),
        postAPI.getMyPosts().catch(() => null),
      ]);

      if (bookingsRes?.data?.success) {
        setBookings(bookingsRes.data.data || []);
      }
      if (postsRes?.data?.success) {
        setMyPosts(postsRes.data.data || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking request?')) return;

    try {
      const res = await bookingAPI.updateBooking(bookingId, { status: 'Cancelled' });
      if (res.data && res.data.success) {
        fetchCustomerData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel booking');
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
        alert('Post submitted successfully! An Admin will review and approve it before it appears on the Home page feed.');
        setPostTitle('');
        setPostContent('');
        setPostImages(null);
        setShowPostModal(false);
        fetchCustomerData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit post');
    } finally {
      setSubmittingPost(false);
    }
  };

  const handleDeletePost = async (postId, title) => {
    if (!window.confirm(`Are you sure you want to delete your post "${title}"?`)) return;

    try {
      const res = await postAPI.deletePost(postId);
      if (res.data && res.data.success) {
        fetchCustomerData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete post');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending':
        return (
          <span className="bg-amber-500/10 text-amber-400 border border-amber-500/40 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
            <FiClock /> Pending Confirmation
          </span>
        );
      case 'Accepted':
        return (
          <span className="bg-blue-500/10 text-blue-400 border border-blue-500/40 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
            <FiCheckCircle /> Accepted
          </span>
        );
      case 'Completed':
        return (
          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/40 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
            <FiCheckCircle /> Completed
          </span>
        );
      case 'Cancelled':
        return (
          <span className="bg-red-500/10 text-red-400 border border-red-500/40 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
            <FiXCircle /> Cancelled
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold">Customer Dashboard</h1>
            <p className="text-gray-400 text-sm">Manage your scheduled appointments, service history, and community posts</p>
          </div>

          <button
            onClick={() => setShowPostModal(true)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-5 py-3 rounded-2xl transition-all shadow-md flex items-center gap-2"
          >
            <FiPlus className="text-base" /> Create Post / Review
          </button>
        </div>

        {/* Bookings List */}
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <FiCalendar className="text-emerald-400" /> Scheduled Appointments ({bookings.length})
          </h2>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="bg-slate-800 h-28 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : error ? (
            <div className="bg-red-500/10 border border-red-500/40 text-red-400 p-6 rounded-2xl text-center text-sm">
              {error}
            </div>
          ) : bookings.length > 0 ? (
            <div className="space-y-4">
              {bookings.map((booking) => {
                const artisanUser = booking.artisan || {};
                const profile = booking.artisanProfile || {};

                return (
                  <div
                    key={booking._id}
                    className="bg-slate-800/90 border border-slate-700 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-slate-600 transition-all"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-lg font-bold text-white">{artisanUser.name || 'Artisan'}</h3>
                        <span className="bg-emerald-950 text-emerald-400 text-xs font-semibold px-2.5 py-0.5 rounded-md border border-emerald-800/50">
                          {profile.profession || artisanUser.profession || 'Tradesperson'}
                        </span>
                        {getStatusBadge(booking.status)}
                      </div>

                      <p className="text-gray-300 text-sm font-medium">{booking.service}</p>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400 pt-1">
                        <span className="flex items-center gap-1">
                          <FiCalendar className="text-emerald-400" /> Date:{' '}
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
                      </div>

                      {booking.notes && (
                        <p className="text-xs text-gray-400 italic bg-slate-900/60 p-2.5 rounded-xl border border-slate-700/60">
                          Notes: "{booking.notes}"
                        </p>
                      )}
                    </div>

                    <div className="w-full md:w-auto flex flex-row md:flex-col items-center md:items-end justify-between gap-4 border-t md:border-t-0 border-slate-700/80 pt-4 md:pt-0">
                      <div className="text-left md:text-right">
                        <span className="text-xs text-gray-400 block">Est. Cost</span>
                        <span className="text-xl font-black text-emerald-400">
                          ₦{(booking.price || profile.hourlyRate || 3000).toLocaleString()}
                        </span>
                      </div>

                      {(booking.status === 'Pending' || booking.status === 'Accepted') && (
                        <button
                          onClick={() => handleCancelBooking(booking._id)}
                          className="bg-red-600/20 hover:bg-red-600/40 text-red-400 font-bold text-xs px-4 py-2 rounded-xl transition-all border border-red-500/30"
                        >
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-slate-800/60 border border-slate-700 rounded-3xl p-8 text-center max-w-md mx-auto">
              <FiAlertCircle className="text-emerald-400 text-4xl mx-auto mb-3" />
              <h3 className="text-lg font-bold text-white mb-1">No Bookings Found</h3>
              <p className="text-gray-400 text-xs">You haven't requested any artisan services yet.</p>
            </div>
          )}
        </div>

        {/* My Posts & Reviews Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <FiFileText className="text-emerald-400" /> My Submitted Posts ({myPosts.length})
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
                          ? 'Pending Admin Review'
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
              <h3 className="text-base font-bold text-white mb-1">No Posts Yet</h3>
              <p className="text-gray-400 text-xs mb-4">Share service experiences or project updates for Admin approval and site display.</p>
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
                  <FiFileText className="text-emerald-400" /> Create Post / Service Feedback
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
                    Post Title / Topic
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Excellent Solar Installation Experience in Ikeja"
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase mb-1">
                    Post Content / Review Details
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Share your experience, project notes, or trade service details..."
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase mb-1 flex items-center gap-1">
                    <FiImage /> Attach Photos (Max 5)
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
                  ℹ️ Note: Your post will be sent to the Admin / Super Admin dashboard for review & cross-checking before going live on the home page.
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

export default CustomerDashboard;
