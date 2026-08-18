/**
 * FILE PURPOSE:
 * Mongoose User model representing Customers, Artisans, and Admins in the database.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - mongoose: Provides Schema constructor and model compiler for database operations.
 * - bcryptjs: Hashes plaintext passwords before saving to DB and verifies password matches on login.
 * 
 * BCRYPT DYNAMICS:
 * - Passwords must NEVER be stored in plain text.
 * - bcrypt generates a cryptographic salt (random bytes) and combines it with the password before hashing.
 * - `bcrypt.genSalt(10)` creates a secure salt factor of 10 rounds.
 * - `bcrypt.compare()` compares the plain text password with the stored hash without reversing the hash.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    // Full name of user or artisan
    name: {
      type: String,
      required: [true, 'Please provide your full name'],
      trim: true,
    },
    // Unique email used as primary login credential
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Contact phone number (Nigerian format e.g., 08031234567 or +234...)
    phone: {
      type: String,
      required: [true, 'Please provide a phone number'],
      trim: true,
    },
    // Hashed password string
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters long'],
    },
    // Role-based access control discriminator: customer, artisan, admin, or superadmin
    role: {
      type: String,
      enum: ['customer', 'artisan', 'admin', 'superadmin'],
      default: 'customer',
    },
    // User profile image avatar path or Cloudinary URL
    avatar: {
      type: String,
      default: '/uploads/default-avatar.png',
    },
    // Physical address / street details
    address: {
      type: String,
      default: '',
    },
    // City location (e.g. Ikeja, Lekki, Port Harcourt, Garki)
    city: {
      type: String,
      default: 'Lagos',
    },
    // Nigerian State (e.g. Lagos, Abuja FCT, Rivers, Oyo, Kano, Enugu)
    state: {
      type: String,
      default: 'Lagos',
    },
    // Professional bio or summary statement
    bio: {
      type: String,
      default: '',
    },
    // Verification badge status for trusted Nigerian tradespeople
    isVerified: {
      type: Boolean,
      default: false,
    },

    // --- ARTISAN SPECIFIC FIELDS ---
    // Skill trade profession (e.g. Electrician, Plumber, Carpenter, AC Technician)
    profession: {
      type: String,
      default: '',
    },
    // Average hourly billing rate in Nigerian Naira (NGN)
    hourlyRate: {
      type: Number,
      default: 0,
    },
    // Years of active hands-on trade experience
    yearsOfExperience: {
      type: Number,
      default: 0,
    },
    // Average customer feedback rating out of 5 stars
    rating: {
      type: Number,
      default: 4.8,
    },
    // Total number of completed client reviews
    reviewCount: {
      type: Number,
      default: 0,
    },
  },
  {
    // Automatically creates `createdAt` and `updatedAt` timestamps
    timestamps: true,
  }
);

/**
 * PRE-SAVE HOOK FOR PASSWORD HASHING:
 * Runs automatically before every user document `.save()`.
 * If the password field was modified (new user or password reset), salt & hash the password using bcrypt.
 */
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }

  // Generate salt with cost factor 10
  const salt = await bcrypt.genSalt(10);
  // Hash the plain text password with salt
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

/**
 * INSTANCE METHOD: matchPassword
 * Compares an entered plain-text password with the stored hashed password.
 * Returns true if passwords match, false otherwise.
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;
