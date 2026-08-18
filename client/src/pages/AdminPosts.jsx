/**
 * FILE PURPOSE:
 * Admin & Super Admin Artisan Post Moderation Page (`/admin/posts`).
 * Enables administrators to view, filter, approve, edit/update, and delete artisan showcase posts.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - react, useState, useEffect: React state & lifecycle management.
 * - postAPI: API client methods for fetching, approving, editing, and deleting posts.
 * - react-icons: Visual feedback icons for actions (check, edit, trash, search, shield, filter).
 * - react-router-dom: Access URL search params (e.g. filter by artisanId).
 */

import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { postAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  FiCheckCircle,
  FiXCircle,
  FiEdit3,
  FiTrash2,
  FiSearch,
  FiClock,
  FiShield,
  FiChevronLeft,
  FiChevronRight,
  FiImage,
  FiFileText,
  FiFilter,
  FiArrowLeft,
} from 'react-icons/fi';

const AdminPosts = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialArtisanId = searchParams.get('artisanId') || '';

  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState({ totalAll: 0, pending: 0, approved: 0, rejected: 0 });
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Edit Modal state
  const [editingPost, setEditingPost] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editStatus, setEditStatus] = useState('pending');
  const [editRejectionReason, setEditRejectionReason] = useState('');
  const [editImages, setEditImages] = useState(null);
  const [submittingEdit, setSubmittingEdit] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, [page, statusFilter, initialArtisanId]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        page,
        limit: 10,
        status: statusFilter,
      };
      if (initialArtisanId) {
        params.artisanId = initialArtisanId;
      }
      if (search) {
        params.search = search;
      }

      const res = await postAPI.getAllPosts(params);
      if (res.data && res.data.success) {
        setPosts(res.data.data || []);
        if (res.data.stats) {
          setStats(res.data.stats);
        }
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch artisan posts');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchPosts();
  };

  // Quick Approval Handler
  const handleApproveStatus = async (postId, status, reason = '') => {
    try {
      const res = await postAPI.approvePost(postId, {
        status,
        rejectionReason: reason,
      });
      if (res.data && res.data.success) {
        fetchPosts();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update post approval status');
    }
  };

  // Delete Post Handler
  const handleDeletePost = async (postId, title) => {
    if (
      !window.confirm(
        `Are you sure you want to delete post "${title}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      const res = await postAPI.deletePost(postId);
      if (res.data && res.data.success) {
        fetchPosts();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete post');
    }
  };

  // Open Edit Modal
  const openEditModal = (post) => {
    setEditingPost(post);
    setEditTitle(post.title || '');
    setEditContent(post.content || '');
    setEditStatus(post.status || 'pending');
    setEditRejectionReason(post.rejectionReason || '');
    setEditImages(null);
  };

  // Submit Edit Post
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingPost) return;

    try {
      setSubmittingEdit(true);
      const formData = new FormData();
      formData.append('title', editTitle);
      formData.append('content', editContent);
      formData.append('status', editStatus);
      formData.append('rejectionReason', editRejectionReason);

      if (editImages && editImages.length > 0) {
        for (let i = 0; i < editImages.length; i++) {
          formData.append('images', editImages[i]);
        }
      }

      const res = await postAPI.updatePost(editingPost._id, formData);
      if (res.data && res.data.success) {
        setEditingPost(null);
        fetchPosts();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update post');
    } finally {
      setSubmittingEdit(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <Link
                to="/admin/users"
                className="text-gray-400 hover:text-emerald-400 transition-colors text-sm flex items-center gap-1"
              >
                <FiArrowLeft /> Back to Users
              </Link>
            </div>
            <h1 className="text-3xl font-extrabold flex items-center gap-3">
              Post Approvals & Content Moderation
              <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                <FiShield /> Super Admin / Admin
              </span>
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Review, cross-check, approve, edit, or delete posts submitted by logged-in users before taking them live on the Home page.
            </p>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          
          <div
            onClick={() => {
              setStatusFilter('all');
              setPage(1);
            }}
            className={`cursor-pointer bg-slate-800 border p-5 rounded-2xl shadow-xl transition-all ${
              statusFilter === 'all' ? 'border-emerald-500 ring-2 ring-emerald-500/30' : 'border-slate-700 hover:border-slate-600'
            }`}
          >
            <span className="text-xs text-gray-400 font-semibold block">All Submitted Posts</span>
            <span className="text-2xl sm:text-3xl font-black text-white">{stats.totalAll}</span>
          </div>

          <div
            onClick={() => {
              setStatusFilter('pending');
              setPage(1);
            }}
            className={`cursor-pointer bg-slate-800 border p-5 rounded-2xl shadow-xl transition-all ${
              statusFilter === 'pending' ? 'border-amber-500 ring-2 ring-amber-500/30' : 'border-slate-700 hover:border-slate-600'
            }`}
          >
            <span className="text-xs text-amber-400 font-semibold block flex items-center gap-1">
              <FiClock /> For Review & Cross-Checking
            </span>
            <span className="text-2xl sm:text-3xl font-black text-amber-400">{stats.pending}</span>
          </div>

          <div
            onClick={() => {
              setStatusFilter('approved');
              setPage(1);
            }}
            className={`cursor-pointer bg-slate-800 border p-5 rounded-2xl shadow-xl transition-all ${
              statusFilter === 'approved' ? 'border-emerald-500 ring-2 ring-emerald-500/30' : 'border-slate-700 hover:border-slate-600'
            }`}
          >
            <span className="text-xs text-emerald-400 font-semibold block flex items-center gap-1">
              <FiCheckCircle /> Approved Posts (Live)
            </span>
            <span className="text-2xl sm:text-3xl font-black text-emerald-400">{stats.approved}</span>
          </div>

          <div
            onClick={() => {
              setStatusFilter('rejected');
              setPage(1);
            }}
            className={`cursor-pointer bg-slate-800 border p-5 rounded-2xl shadow-xl transition-all ${
              statusFilter === 'rejected' ? 'border-red-500 ring-2 ring-red-500/30' : 'border-slate-700 hover:border-slate-600'
            }`}
          >
            <span className="text-xs text-red-400 font-semibold block flex items-center gap-1">
              <FiXCircle /> Rejected Posts
            </span>
            <span className="text-2xl sm:text-3xl font-black text-red-400">{stats.rejected}</span>
          </div>

        </div>

        {/* Filter Controls Bar */}
        <div className="bg-slate-800 border border-slate-700 p-4 rounded-2xl flex flex-col sm:flex-row gap-4 justify-between">
          
          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="flex gap-2 flex-1">
            <div className="relative flex-1">
              <FiSearch className="absolute left-3.5 top-3 text-emerald-400" />
              <input
                type="text"
                placeholder="Search post title or content..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all"
            >
              Search
            </button>
          </form>

          {/* Status Select Filter */}
          <div className="flex items-center gap-2">
            <FiFilter className="text-gray-400 text-sm" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="all">All Submitted Posts</option>
              <option value="pending">For Review & Cross-Checking (Pending)</option>
              <option value="approved">Approved Posts (Live on Home Page)</option>
              <option value="rejected">Rejected Posts</option>
            </select>
          </div>

        </div>

        {/* Posts List / Grid */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-slate-800 h-44 rounded-3xl animate-pulse"></div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/40 text-red-400 p-6 rounded-2xl text-center text-sm">
            {error}
          </div>
        ) : posts.length > 0 ? (
          <div className="space-y-6">
            {posts.map((post) => {
              const artisan = post.artisanId || {};

              return (
                <div
                  key={post._id}
                  className={`bg-slate-800 border rounded-3xl p-6 shadow-xl transition-all space-y-4 ${
                    post.status === 'pending'
                      ? 'border-amber-500/40 hover:border-amber-500'
                      : post.status === 'approved'
                      ? 'border-emerald-500/40 hover:border-emerald-500'
                      : 'border-red-500/40 hover:border-red-500'
                  }`}
                >
                  
                  {/* Author Header & Status */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-700/70">
                    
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
                        <h4 className="text-base font-bold text-white flex items-center gap-2">
                          {artisan.name || 'Artisan'}
                          <span className="text-xs font-normal text-emerald-400">
                            ({artisan.city || 'Nigeria'})
                          </span>
                        </h4>
                        <span className="text-xs text-gray-400">{artisan.email}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <FiClock /> {new Date(post.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>

                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                          post.status === 'approved'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                            : post.status === 'pending'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50'
                            : 'bg-red-500/20 text-red-400 border border-red-500/50'
                        }`}
                      >
                        {post.status}
                      </span>
                    </div>

                  </div>

                  {/* Content Body */}
                  <div>
                    <h3 className="text-lg font-bold text-white mb-2">{post.title}</h3>
                    <p className="text-gray-300 text-sm whitespace-pre-line leading-relaxed">{post.content}</p>
                  </div>

                  {/* Images Gallery Preview */}
                  {post.images && post.images.length > 0 && (
                    <div className="flex flex-wrap gap-3 pt-2">
                      {post.images.map((img, idx) => (
                        <div key={idx} className="w-24 h-24 rounded-2xl overflow-hidden border border-slate-700 bg-slate-900">
                          <img
                            src={getImageUrl(img, 'post')}
                            onError={(e) => handleImageError(e, 'post')}
                            alt={`Post attachment ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Rejection Note if present */}
                  {post.rejectionReason && (
                    <div className="bg-red-950/40 border border-red-800/60 p-3 rounded-2xl text-red-300 text-xs italic">
                      Rejection Reason: "{post.rejectionReason}"
                    </div>
                  )}

                  {/* Action Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-700/70">
                    
                    {/* Approve / Reject Buttons */}
                    <div className="flex items-center gap-2">
                      {post.status !== 'approved' && (
                        <button
                          onClick={() => handleApproveStatus(post._id, 'approved')}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-md flex items-center gap-1.5"
                        >
                          <FiCheckCircle /> Approve & Publish
                        </button>
                      )}

                      {post.status !== 'rejected' && (
                        <button
                          onClick={() => {
                            const reason = window.prompt('Enter rejection reason for artisan (optional):');
                            if (reason !== null) {
                              handleApproveStatus(post._id, 'rejected', reason);
                            }
                          }}
                          className="bg-red-600/20 hover:bg-red-600/40 text-red-400 font-bold text-xs px-4 py-2 rounded-xl border border-red-500/30 transition-all flex items-center gap-1.5"
                        >
                          <FiXCircle /> Reject Post
                        </button>
                      )}

                      {post.status === 'approved' && (
                        <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                          <FiCheckCircle /> Live on Home Page
                        </span>
                      )}
                    </div>

                    {/* Edit & Delete Action Buttons */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(post)}
                        className="bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 font-bold text-xs px-3.5 py-2 rounded-xl border border-blue-500/30 transition-all flex items-center gap-1.5"
                        title="Update Post"
                      >
                        <FiEdit3 /> Edit / Update
                      </button>

                      <button
                        onClick={() => handleDeletePost(post._id, post.title)}
                        className="bg-red-600/20 hover:bg-red-600/40 text-red-400 font-bold text-xs p-2 rounded-xl border border-red-500/30 transition-all"
                        title="Delete Post"
                      >
                        <FiTrash2 />
                      </button>
                    </div>

                  </div>

                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-slate-800 border border-slate-700 rounded-3xl p-12 text-center text-gray-400 text-sm">
            No artisan posts found matching the selected filter.
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="p-4 bg-slate-800 border border-slate-700 rounded-2xl flex items-center justify-between">
            <span className="text-xs text-gray-400">Total: {pagination.total} posts</span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="bg-slate-900 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"
              >
                <FiChevronLeft /> Prev
              </button>
              <span className="text-xs font-bold text-emerald-400">
                {page} / {pagination.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(p + 1, pagination.totalPages))}
                disabled={page >= pagination.totalPages}
                className="bg-slate-900 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"
              >
                Next <FiChevronRight />
              </button>
            </div>
          </div>
        )}

        {/* EDIT / UPDATE POST MODAL */}
        {editingPost && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-slate-800 border border-slate-700 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
              
              <div className="flex items-center justify-between border-b border-slate-700 pb-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <FiEdit3 className="text-emerald-400" /> Update Artisan Post
                </h3>
                <button
                  onClick={() => setEditingPost(null)}
                  className="text-gray-400 hover:text-white text-lg"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="space-y-4">
                
                {/* Title */}
                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase mb-1">
                    Post Title
                  </label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Content */}
                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase mb-1">
                    Post Content
                  </label>
                  <textarea
                    rows={5}
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 resize-none"
                  />
                </div>

                {/* Status Dropdown */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-300 uppercase mb-1">
                      Approval Status
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="pending">Pending Review</option>
                      <option value="approved">Approved & Live</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-300 uppercase mb-1">
                      Rejection Reason (If Rejected)
                    </label>
                    <input
                      type="text"
                      placeholder="Reason for rejection..."
                      value={editRejectionReason}
                      onChange={(e) => setEditRejectionReason(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Optional Image Replacement */}
                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase mb-1">
                    Replace Attachments / Images (Optional)
                  </label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => setEditImages(e.target.files)}
                    className="w-full text-xs text-gray-400 bg-slate-900 border border-slate-700 rounded-xl p-2 focus:outline-none"
                  />
                </div>

                {/* Modal Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700">
                  <button
                    type="button"
                    onClick={() => setEditingPost(null)}
                    className="bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingEdit}
                    className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs px-6 py-2.5 rounded-xl transition-all shadow-md"
                  >
                    {submittingEdit ? 'Saving Changes...' : 'Save Post Updates'}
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

export default AdminPosts;
