/**
 * FILE PURPOSE:
 * Router for System Administrator endpoints (user management, verification, stats).
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - express: Web framework router.
 * - adminController: Controller handlers for admin actions.
 * - verifyJWT: Ensures request is authenticated via httpOnly cookie.
 * - isAdmin: Role guard restricting route access strictly to users with role === 'admin'.
 */

const express = require('express');
const router = express.Router();
const {
  verifyArtisan,
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getDashboardStats,
} = require('../controllers/adminController');
const { verifyJWT, isAdmin } = require('../middleware/authMiddleware');

// Protect all admin routes with authentication and admin role verification
router.use(verifyJWT, isAdmin);

/**
 * @route   PATCH /api/admin/artisans/:id/verify
 * @desc    Toggle artisan verification status
 * @access  Private (Admin only)
 */
router.patch('/artisans/:id/verify', verifyArtisan);

/**
 * @route   GET /api/admin/stats
 * @desc    Get aggregate platform metrics
 * @access  Private (Admin only)
 */
router.get('/stats', getDashboardStats);

/**
 * @route   GET /api/admin/users
 * @desc    Get list of all registered users
 * @access  Private (Admin only)
 */
router.get('/users', getAllUsers);

/**
 * @route   POST /api/admin/users
 * @desc    Create a new user account (Admin, Artisan, Customer)
 * @access  Private (Admin or Super Admin)
 */
router.post('/users', createUser);

/**
 * @route   GET /api/admin/users/:id
 * @desc    Get details of a single user
 * @access  Private (Admin only)
 */
router.get('/users/:id', getUserById);

/**
 * @route   PUT /api/admin/users/:id
 * @desc    Update a user document
 * @access  Private (Admin only)
 */
router.put('/users/:id', updateUser);

/**
 * @route   DELETE /api/admin/users/:id
 * @desc    Delete a user account
 * @access  Private (Admin only)
 */
router.delete('/users/:id', deleteUser);

module.exports = router;
