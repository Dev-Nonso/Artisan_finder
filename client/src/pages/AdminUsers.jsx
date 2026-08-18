/**
 * FILE PURPOSE:
 * Admin User Management Table Page.
 * Allows administrators to list, search, filter, and delete user accounts (customers & artisans).
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - react, useState, useEffect: State & data lifecycle hooks.
 * - adminAPI: API client for GET /api/admin/users and DELETE /api/admin/users/:id.
 * - react-icons: Icons for search and delete actions.
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../services/api';
import { FiSearch, FiTrash2, FiUser, FiChevronLeft, FiChevronRight, FiFileText, FiCheckSquare } from 'react-icons/fi';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, [page, roleFilter]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;

      const res = await adminAPI.getUsers(params);
      if (res.data && res.data.success) {
        setUsers(res.data.data || []);
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        }
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const handleDeleteUser = async (userId, name) => {
    if (!window.confirm(`Are you sure you want to delete user account "${name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const res = await adminAPI.deleteUser(userId);
      if (res.data && res.data.success) {
        fetchUsers();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold">User Management</h1>
            <p className="text-gray-400 text-sm">View, search, and manage registered customers and artisans</p>
          </div>
          
          {/* Post Approval Management Header Button */}
          <Link
            to="/admin/posts"
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs px-5 py-3 rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2"
          >
            <FiCheckSquare className="text-base" /> Approve & Manage Posts
          </Link>
        </div>

        {/* Filter Controls */}
        <div className="bg-slate-800 border border-slate-700 p-4 rounded-2xl flex flex-col sm:flex-row gap-4 justify-between">
          <form onSubmit={handleSearchSubmit} className="flex gap-2 flex-1">
            <div className="relative flex-1">
              <FiSearch className="absolute left-3.5 top-3 text-emerald-400" />
              <input
                type="text"
                placeholder="Search name, email, phone..."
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

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="">All Roles</option>
            <option value="customer">Customers</option>
            <option value="artisan">Artisans</option>
            <option value="admin">Admins</option>
            <option value="superadmin">Super Admins</option>
          </select>
        </div>

        {/* Table Container */}
        <div className="bg-slate-800 border border-slate-700 rounded-3xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="p-8 text-center text-gray-400 text-sm">Loading users...</div>
          ) : users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-300">
                <thead className="bg-slate-900 text-xs uppercase text-gray-400 border-b border-slate-700">
                  <tr>
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Contact</th>
                    <th className="px-6 py-4">Location</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-700/40 transition-colors">
                      <td className="px-6 py-4 font-bold text-white flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-emerald-400 font-bold">
                          {u.name?.charAt(0)}
                        </div>
                        <div>
                          <div>{u.name}</div>
                          <div className="text-xs font-normal text-gray-400">{u.email}</div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                            u.role === 'superadmin'
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50'
                              : u.role === 'admin'
                              ? 'bg-purple-500/10 text-purple-400 border border-purple-500/40'
                              : u.role === 'artisan'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/40'
                              : 'bg-blue-500/10 text-blue-400 border border-blue-500/40'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-xs">{u.phone || 'N/A'}</td>

                      <td className="px-6 py-4 text-xs">{u.city || 'Lagos'}, {u.state || 'Lagos'}</td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {u.role === 'artisan' && (
                            <Link
                              to={`/admin/posts?artisanId=${u._id}`}
                              className="bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 text-xs font-bold px-3 py-1.5 rounded-xl border border-emerald-500/30 transition-all flex items-center gap-1"
                              title="View & Approve Artisan Posts"
                            >
                              <FiFileText /> Posts
                            </Link>
                          )}
                          {u.role !== 'superadmin' && (
                            <button
                              onClick={() => handleDeleteUser(u._id, u.name)}
                              className="bg-red-600/20 hover:bg-red-600/40 text-red-400 p-2 rounded-xl border border-red-500/30 transition-all"
                              title="Delete User"
                            >
                              <FiTrash2 />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-gray-400 text-xs">No users found.</div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="p-4 border-t border-slate-700 flex items-center justify-between">
              <span className="text-xs text-gray-400">Total: {pagination.total} users</span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  className="bg-slate-900 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"
                >
                  <FiChevronLeft /> Prev
                </button>
                <span className="text-xs font-bold text-emerald-400">{page} / {pagination.totalPages}</span>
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
        </div>

      </div>
    </div>
  );
};

export default AdminUsers;
