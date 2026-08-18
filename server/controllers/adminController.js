/**
 * FILE PURPOSE:
 * Admin Controller handling system administration endpoints.
 * Includes user creation, role modification, hierarchy-restricted deletion, artisan verification, and dashboard analytics.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - adminService: Encapsulates business logic for admin actions, database aggregation, and user updates.
 */

const adminService = require('../services/adminService');

/**
 * @desc    Toggle/Set artisan verification status
 * @route   PATCH /api/admin/artisans/:id/verify
 * @access  Private (Admin or Super Admin)
 */
const verifyArtisan = async (req, res, next) => {
  try {
    const { isVerified } = req.body;
    const profile = await adminService.verifyArtisan(req.params.id, isVerified !== undefined ? isVerified : true);

    res.status(200).json({
      success: true,
      message: `Artisan verification status set to ${profile.isVerified}`,
      data: profile,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update artisan verification status',
    });
  }
};

/**
 * @desc    Get list of all registered users
 * @route   GET /api/admin/users
 * @access  Private (Admin or Super Admin)
 */
const getAllUsers = async (req, res, next) => {
  try {
    const result = await adminService.getAllUsers(req.query);

    res.status(200).json({
      success: true,
      message: 'Users retrieved successfully',
      data: result.users,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user details by ID
 * @route   GET /api/admin/users/:id
 * @access  Private (Admin or Super Admin)
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await adminService.getUserById(req.params.id);

    res.status(200).json({
      success: true,
      message: 'User details retrieved successfully',
      data: user,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message || 'User not found',
    });
  }
};

/**
 * @desc    Create a new user account (Admin, Artisan, Customer)
 * @route   POST /api/admin/users
 * @access  Private (Admin or Super Admin)
 */
const createUser = async (req, res, next) => {
  try {
    const user = await adminService.createUser(req.user.role, req.body);

    res.status(201).json({
      success: true,
      message: 'User account created successfully',
      data: user,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to create user account',
    });
  }
};

/**
 * @desc    Update user details or reassign user role
 * @route   PUT /api/admin/users/:id
 * @access  Private (Admin or Super Admin)
 */
const updateUser = async (req, res, next) => {
  try {
    const user = await adminService.updateUser(
      req.user._id,
      req.user.role,
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: user,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update user',
    });
  }
};

/**
 * @desc    Delete user account (Restricted: No one can delete Super Admin; Admins cannot delete Admins)
 * @route   DELETE /api/admin/users/:id
 * @access  Private (Admin or Super Admin)
 */
const deleteUser = async (req, res, next) => {
  try {
    const result = await adminService.deleteUser(
      req.user._id,
      req.user.role,
      req.params.id
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to delete user',
    });
  }
};

/**
 * @desc    Get platform aggregate dashboard metrics
 * @route   GET /api/admin/stats
 * @access  Private (Admin or Super Admin)
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const stats = await adminService.getDashboardStats();

    res.status(200).json({
      success: true,
      message: 'Dashboard statistics retrieved successfully',
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  verifyArtisan,
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getDashboardStats,
};
