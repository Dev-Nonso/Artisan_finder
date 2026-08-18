/**
 * FILE PURPOSE:
 * Express-Validator Chains for Artisan Profile endpoints.
 * Validates input parameters for artisan profile creation and updates before hitting controllers/services.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - body: express-validator function to construct validation chains for body fields.
 * - validationResult: express-validator function to collect and check validation errors in controller or custom middleware.
 */

const { body, validationResult } = require('express-validator');

/**
 * Validation rules for creating or updating an Artisan Profile
 */
const validateArtisanProfile = [
  body('profession')
    .notEmpty()
    .withMessage('Profession is required')
    .trim(),

  body('hourlyRate')
    .notEmpty()
    .withMessage('Hourly rate is required')
    .isNumeric()
    .withMessage('Hourly rate must be a valid number')
    .custom((val) => val >= 0)
    .withMessage('Hourly rate cannot be negative'),

  body('serviceArea')
    .notEmpty()
    .withMessage('Service area is required')
    .trim(),

  body('description')
    .notEmpty()
    .withMessage('Description/bio is required')
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters')
    .trim(),

  body('skills')
    .optional()
    .custom((value) => {
      if (typeof value === 'string') return true; // Can be JSON parsed or comma-separated string
      if (Array.isArray(value)) return true;
      throw new Error('Skills must be an array or comma-separated string');
    }),

  body('yearsOfExperience')
    .optional()
    .isNumeric()
    .withMessage('Years of experience must be a number'),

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
  validateArtisanProfile,
};
