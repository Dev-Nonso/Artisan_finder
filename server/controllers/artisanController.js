/**
 * FILE PURPOSE:
 * Controller handling Artisan Profile operations (creation, updates, directory search, profile retrieval, deletion).
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - artisanProfileService: Encapsulates all database operations, query filtering, pagination, and data formatting for artisan profiles.
 * 
 * RESPONSE STRUCTURE COMPLIANCE:
 * - Success responses return: `{ success: true, message: '...', data: ... }`
 * - Error responses (handled directly or passed to next error handler) return: `{ success: false, message: '...' }`
 */

const artisanProfileService = require('../services/artisanProfileService');

/**
 * @desc    Create a new artisan profile with optional portfolio uploads
 * @route   POST /api/artisans
 * @access  Private (Artisan only)
 */
const createProfile = async (req, res, next) => {
  try {
    const files = req.files || [];
    const profile = await artisanProfileService.createProfile(req.user._id, req.body, files);

    res.status(201).json({
      success: true,
      message: 'Artisan profile created successfully',
      data: profile,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to create artisan profile',
    });
  }
};

/**
 * @desc    Get paginated artisan profiles with filters (profession, location, skill, minRating, sort)
 * @route   GET /api/artisans
 * @route   GET /api/artisans/search
 * @access  Public
 */
const getArtisans = async (req, res, next) => {
  try {
    const result = await artisanProfileService.getAllProfiles(req.query);

    res.status(200).json({
      success: true,
      message: 'Artisan profiles retrieved successfully',
      data: result.profiles,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single artisan profile details by profile ID or user ID
 * @route   GET /api/artisans/:id
 * @access  Public
 */
const getArtisanById = async (req, res, next) => {
  try {
    const profile = await artisanProfileService.getProfileById(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Artisan profile details retrieved successfully',
      data: profile,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message || 'Artisan profile not found',
    });
  }
};

/**
 * @desc    Update an existing artisan profile
 * @route   PUT /api/artisans/:id
 * @access  Private (Owner Artisan or Admin)
 */
const updateProfile = async (req, res, next) => {
  try {
    const files = req.files || [];
    const profile = await artisanProfileService.updateProfile(
      req.user._id,
      req.params.id,
      req.user.role,
      req.body,
      files
    );

    res.status(200).json({
      success: true,
      message: 'Artisan profile updated successfully',
      data: profile,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update artisan profile',
    });
  }
};

/**
 * @desc    Delete an artisan profile
 * @route   DELETE /api/artisans/:id
 * @access  Private (Owner Artisan or Admin)
 */
const deleteProfile = async (req, res, next) => {
  try {
    const result = await artisanProfileService.deleteProfile(
      req.user._id,
      req.params.id,
      req.user.role
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to delete artisan profile',
    });
  }
};

module.exports = {
  createProfile,
  getArtisans,
  getArtisanById,
  updateProfile,
  deleteProfile,
};
