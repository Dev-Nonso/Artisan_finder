/**
 * FILE PURPOSE:
 * Authentication Service layer containing pure business logic for user management and authentication.
 * 
 * WHY A SERVICE LAYER IS USED (MVC PATTERN):
 * Separates core database queries and business logic from controller HTTP request/response code.
 * Keeps code modular, readable, reusable, and easy to unit test.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - User: Mongoose model for executing user database operations.
 * - ArtisanProfile: Mongoose model to automatically create linked profile for artisan accounts.
 */

const User = require('../models/User');
const ArtisanProfile = require('../models/ArtisanProfile');

/**
 * registerUser:
 * Registers a new user or artisan in the database. Automatically initializes an ArtisanProfile document for artisan accounts.
 * 
 * @param {Object} userData - User registration parameters (name, email, phone, password, role, etc.)
 * @returns {Object} user - Created user document without password field
 */
const registerUser = async (userData) => {
  const { name, email, phone, password, role, profession, hourlyRate, state, city, address, bio } = userData;

  // Check if email already exists in database
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    const error = new Error('An account with this email address already exists');
    error.statusCode = 400;
    throw error;
  }

  // Create new user (pre-save hook in User model automatically hashes password)
  const newUser = await User.create({
    name,
    email: email.toLowerCase(),
    phone,
    password,
    role: role || 'customer',
    profession: role === 'artisan' ? (profession || 'General Artisan') : '',
    hourlyRate: role === 'artisan' ? (hourlyRate || 2500) : 0,
    state: state || 'Lagos',
    city: city || 'Lagos',
    address: address || '',
    bio: bio || '',
    isVerified: role === 'artisan' ? false : true, // Artisans start unverified until admin verification
  });

  // Automatically initialize ArtisanProfile document if user registered as artisan
  if (newUser.role === 'artisan') {
    const primaryProfession = profession || 'General Artisan';
    await ArtisanProfile.create({
      userId: newUser._id,
      profession: primaryProfession,
      skills: [primaryProfession],
      yearsOfExperience: 1,
      hourlyRate: hourlyRate || 2500,
      serviceArea: `${city || 'Lagos'}, ${state || 'Lagos'}`,
      availability: 'Weekdays & Weekends (8:00 AM - 6:00 PM)',
      description: bio || `${name} is a skilled ${primaryProfession} offering services in ${city || 'Lagos'}.`,
      isVerified: false,
    });
  }

  // Convert to object and strip password before returning
  const userObject = newUser.toObject();
  delete userObject.password;

  return userObject;
};

/**
 * loginUser:
 * Authenticates user credentials and checks password validity.
 * 
 * @param {string} email - User email address
 * @param {string} password - User plain text password
 * @returns {Object} user - Authenticated user document without password field
 */
const loginUser = async (email, password) => {
  // Find user by email
  const user = await User.findOne({ email: email.toLowerCase() });

  // If user does not exist or password comparison fails, return 401 Unauthorized
  if (!user || !(await user.matchPassword(password))) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  // Convert to object and strip password before returning
  const userObject = user.toObject();
  delete userObject.password;

  return userObject;
};

/**
 * getUserProfile:
 * Retrieves user profile details by MongoDB _id.
 * 
 * @param {string} userId - User Mongoose ID string
 * @returns {Object} user - User document without password field
 */
const getUserProfile = async (userId) => {
  const user = await User.findById(userId).select('-password');
  if (!user) {
    const error = new Error('User profile not found');
    error.statusCode = 404;
    throw error;
  }
  return user;
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
};
