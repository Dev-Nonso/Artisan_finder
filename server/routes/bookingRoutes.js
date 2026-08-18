/**
 * FILE PURPOSE:
 * Router for Booking endpoints.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - express: Web framework.
 * - bookingController: Handler methods for booking operations.
 * - verifyJWT: Ensures request is authenticated via httpOnly cookie.
 * - validateBooking: express-validator middleware for booking creation.
 * - validateBookingStatus: express-validator middleware for status updates.
 */

const express = require('express');
const router = express.Router();
const {
  createBooking,
  getBookings,
  updateBooking,
  deleteBooking,
} = require('../controllers/bookingController');
const { verifyJWT } = require('../middleware/authMiddleware');
const { validateBooking, validateBookingStatus } = require('../validators/bookingValidator');

// Protect all booking endpoints with JWT authentication
router.use(verifyJWT);

/**
 * @route   POST /api/bookings
 * @desc    Create a new service booking
 * @access  Private
 */
router.post('/', validateBooking, createBooking);

/**
 * @route   GET /api/bookings
 * @desc    Get user's bookings (role aware)
 * @access  Private
 */
router.get('/', getBookings);

/**
 * @route   PUT /api/bookings/:id
 * @desc    Update booking status (Accept, Complete, Cancel)
 * @access  Private
 */
router.put('/:id', validateBookingStatus, updateBooking);

/**
 * @route   DELETE /api/bookings/:id
 * @desc    Delete a booking
 * @access  Private
 */
router.delete('/:id', deleteBooking);

module.exports = router;
