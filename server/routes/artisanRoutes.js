/**
 * FILE PURPOSE:
 * Router for Artisan Profile endpoints (discovery, creation, update, deletion, search).
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - express: Node framework used to build route handlers.
 * - artisanController: Contains HTTP handler functions for artisan profiles.
 * - verifyJWT: Middleware ensuring request includes valid httpOnly JWT authentication cookie.
 * - isArtisan: Authorization middleware verifying user has 'artisan' role.
 * - upload: Multer middleware handling file uploads for portfolio images.
 * - validateArtisanProfile: Express-validator middleware for request input validation.
 */

const express = require('express');
const router = express.Router();
const {
  createProfile,
  getArtisans,
  getArtisanById,
  updateProfile,
  deleteProfile,
} = require('../controllers/artisanController');
const { verifyJWT, isArtisan } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { validateArtisanProfile } = require('../validators/artisanValidator');

/**
 * @route   POST /api/artisans
 * @desc    Create a new artisan profile with optional portfolio uploads
 * @access  Private (Authenticated Artisan)
 */
router.post(
  '/',
  verifyJWT,
  isArtisan,
  upload.array('portfolioImages', 6),
  validateArtisanProfile,
  createProfile
);

/**
 * @route   GET /api/artisans
 * @desc    Get all artisan profiles with optional search parameters
 * @access  Public
 */
router.get('/', getArtisans);

/**
 * @route   GET /api/artisans/search
 * @desc    Search artisan profiles (alias route)
 * @access  Public
 */
router.get('/search', getArtisans);

/**
 * @route   GET /api/artisans/:id
 * @desc    Get single artisan profile by profile ID or user ID
 * @access  Public
 */
router.get('/:id', getArtisanById);

/**
 * @route   PUT /api/artisans/:id
 * @desc    Update an existing artisan profile
 * @access  Private (Owner Artisan or Admin)
 */
router.put(
  '/:id',
  verifyJWT,
  upload.array('portfolioImages', 6),
  validateArtisanProfile,
  updateProfile
);

/**
 * @route   DELETE /api/artisans/:id
 * @desc    Delete an artisan profile
 * @access  Private (Owner Artisan or Admin)
 */
router.delete('/:id', verifyJWT, deleteProfile);

module.exports = router;
