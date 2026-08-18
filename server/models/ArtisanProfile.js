/**
 * FILE PURPOSE:
 * Mongoose Schema and Model for Artisan Profiles.
 * Represents detailed professional trade profiles linked to User accounts (role: 'artisan').
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - mongoose: Required to define Schema, field validations, types, indexes, and compile the model.
 * 
 * HOW THIS MODEL FITS INTO AUTH AND APP ARCHITECTURE:
 * - `userId` references the User model (which handles authentication credentials like email, password hash, and role).
 * - Separating ArtisanProfile from User keeps authentication lean and decouples account identity from trade details.
 * 
 * FIELD PURPOSE EXPLANATIONS:
 * - userId: References the auth User document. Unique index ensures 1:1 relationship between an artisan User and their ArtisanProfile.
 * - profession: Primary trade (e.g. Electrician, Plumber, Welder, Carpenter). Required for search and filtering.
 * - skills: Array of granular skill keywords (e.g., ['Solar Inverter', 'House Wiring', 'Generator Repairs']).
 * - yearsOfExperience: Number of years practicing trade.
 * - hourlyRate: Service charge rate in Nigerian Naira (NGN).
 * - serviceArea: Text describing geographic operational reach (e.g., "Lagos Mainland, Ikeja, Surulere").
 * - availability: Working schedule description (e.g., "Mondays - Saturdays, 8:00 AM - 6:00 PM").
 * - description: Detailed bio, expertise description, and trade background.
 * - portfolioImages: Array of image URLs/filepaths representing past project work (max 6 images).
 * - rating: Average star rating (0-5). Default 0.
 * - totalReviews: Total review count. Default 0.
 * - completedJobs: Count of successfully fulfilled bookings on platform. Default 0.
 * - isVerified: Admin approval flag indicating verified identity and trade competence.
 */

const mongoose = require('mongoose');

const artisanProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Artisan profile must belong to a valid User ID'],
      unique: true,
      index: true,
    },
    profession: {
      type: String,
      required: [true, 'Profession/trade category is required'],
      trim: true,
      index: true,
    },
    skills: {
      type: [String],
      default: [],
      validate: {
        validator: function (val) {
          return Array.isArray(val);
        },
        message: 'Skills must be an array of strings',
      },
    },
    yearsOfExperience: {
      type: Number,
      default: 0,
      min: [0, 'Years of experience cannot be negative'],
    },
    hourlyRate: {
      type: Number,
      required: [true, 'Hourly rate is required'],
      min: [0, 'Hourly rate cannot be negative'],
    },
    serviceArea: {
      type: String,
      required: [true, 'Service area is required'],
      trim: true,
      index: true,
    },
    availability: {
      type: String,
      default: 'Weekdays & Weekends (8:00 AM - 6:00 PM)',
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description/bio of your services is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    portfolioImages: {
      type: [String],
      default: [],
      validate: {
        validator: function (val) {
          return val.length <= 6;
        },
        message: 'Portfolio can contain a maximum of 6 images',
      },
    },
    rating: {
      type: Number,
      default: 0,
      min: [0, 'Rating cannot be below 0'],
      max: [5, 'Rating cannot exceed 5'],
    },
    totalReviews: {
      type: Number,
      default: 0,
      min: [0, 'Total reviews count cannot be negative'],
    },
    completedJobs: {
      type: Number,
      default: 0,
      min: [0, 'Completed jobs count cannot be negative'],
    },
    isVerified: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for fast filtered searching by profession & serviceArea
artisanProfileSchema.index({ profession: 1, serviceArea: 1 });
artisanProfileSchema.index({ rating: -1 });

const ArtisanProfile = mongoose.model('ArtisanProfile', artisanProfileSchema);

module.exports = ArtisanProfile;
