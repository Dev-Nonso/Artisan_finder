/**
 * FILE PURPOSE:
 * Controller for Booking endpoints (create, list, update status, cancel/delete).
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - bookingService: Service layer handling overlap checks, role filters, and database mutations.
 */

const bookingService = require('../services/bookingService');

/**
 * @desc    Create a new service booking
 * @route   POST /api/bookings
 * @access  Private (Customer or Admin)
 */
const createBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.createBooking(req.user._id, req.body);

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking,
    });
  } catch (error) {
    res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || 'Failed to create booking',
    });
  }
};

/**
 * @desc    Get bookings for authenticated user (role aware)
 * @route   GET /api/bookings
 * @access  Private
 */
const getBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getBookings(req.user, req.query);

    res.status(200).json({
      success: true,
      message: 'Bookings retrieved successfully',
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update booking status (Accept, Complete, Cancel)
 * @route   PUT /api/bookings/:id
 * @access  Private
 */
const updateBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.updateBooking(
      req.user._id,
      req.user.role,
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: 'Booking updated successfully',
      data: booking,
    });
  } catch (error) {
    res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || 'Failed to update booking',
    });
  }
};

/**
 * @desc    Delete a booking
 * @route   DELETE /api/bookings/:id
 * @access  Private
 */
const deleteBooking = async (req, res, next) => {
  try {
    const result = await bookingService.deleteBooking(
      req.user._id,
      req.user.role,
      req.params.id
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || 'Failed to delete booking',
    });
  }
};

module.exports = {
  createBooking,
  getBookings,
  updateBooking,
  deleteBooking,
};
