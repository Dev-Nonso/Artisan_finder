/**
 * FILE PURPOSE:
 * Express-Validator Chains for Booking Endpoints.
 * Validates request input before creating or updating a booking.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - body: express-validator function to validate request payload.
 * - validationResult: express-validator function to collect validation errors.
 */

const { body, validationResult } = require('express-validator');

/**
 * Validation rules for creating a booking
 */
const validateBooking = [
  body('artisanId')
    .notEmpty()
    .withMessage('Artisan ID is required')
    .isMongoId()
    .withMessage('Invalid Artisan ID format'),

  body('bookingDate')
    .notEmpty()
    .withMessage('Booking date is required')
    .isISO8601()
    .withMessage('Booking date must be a valid ISO 8601 date string'),

  body('service')
    .notEmpty()
    .withMessage('Service description is required')
    .trim(),

  body('address')
    .notEmpty()
    .withMessage('Service address is required')
    .trim(),

  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters')
    .trim(),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array(),
      });
    }
    next();
  },
];

/**
 * Validation rules for updating booking status
 */
const validateBookingStatus = [
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['Pending', 'Accepted', 'Completed', 'Cancelled'])
    .withMessage('Status must be one of: Pending, Accepted, Completed, Cancelled'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array(),
      });
    }
    next();
  },
];

module.exports = {
  validateBooking,
  validateBookingStatus,
};
