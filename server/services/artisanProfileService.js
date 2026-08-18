/**
 * FILE PURPOSE:
 * Service Layer for Artisan Profile Business Logic.
 * Handles database operations, data transformation, image path processing, search query building, and pagination logic.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - ArtisanProfile: Mongoose model for artisan profile records.
 * - User: Mongoose model to verify user existence and role.
 * 
 * MVC PATTERN COMPLIANCE:
 * Keeps database query logic out of controllers. Controllers invoke these service functions and handle HTTP request/response formatting.
 */

const ArtisanProfile = require('../models/ArtisanProfile');
const User = require('../models/User');

/**
 * Create a new Artisan Profile for an authenticated user with role 'artisan'
 */
const createProfile = async (userId, profileData, files = []) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  if (user.role !== 'artisan' && user.role !== 'admin') {
    throw new Error('Only users with role "artisan" can create an artisan profile');
  }

  // Check if profile already exists for this user
  const existingProfile = await ArtisanProfile.findOne({ userId });
  if (existingProfile) {
    throw new Error('Artisan profile already exists for this user. Please use update profile instead.');
  }

  // Process skills input if passed as comma-separated string or array
  let skillsArray = [];
  if (typeof profileData.skills === 'string') {
    skillsArray = profileData.skills.split(',').map((s) => s.trim()).filter(Boolean);
  } else if (Array.isArray(profileData.skills)) {
    skillsArray = profileData.skills;
  }

  // Process uploaded portfolio images
  const portfolioPaths = files.map((file) => `/uploads/${file.filename}`);

  const profile = await ArtisanProfile.create({
    userId,
    profession: profileData.profession,
    skills: skillsArray,
    yearsOfExperience: profileData.yearsOfExperience || 0,
    hourlyRate: profileData.hourlyRate,
    serviceArea: profileData.serviceArea,
    availability: profileData.availability || 'Weekdays & Weekends (8:00 AM - 6:00 PM)',
    description: profileData.description,
    portfolioImages: portfolioPaths,
    isVerified: profileData.isVerified || false,
  });

  // Optionally sync primary profession field onto User model
  user.profession = profileData.profession;
  user.hourlyRate = profileData.hourlyRate;
  await user.save();

  return profile.populate('userId', 'name email phone city state avatar bio');
};

/**
 * Search and retrieve paginated Artisan Profiles with filters
 */
const getAllProfiles = async (query = {}) => {
  const page = parseInt(query.page, 10) || 1;
  const limit = parseInt(query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const filter = {};

  // Profession filter (case-insensitive regex match)
  if (query.profession) {
    filter.profession = { $regex: query.profession, $options: 'i' };
  }

  // Location / Service Area filter
  if (query.location) {
    filter.serviceArea = { $regex: query.location, $options: 'i' };
  }

  // Skill tag filter
  if (query.skill) {
    filter.skills = { $regex: query.skill, $options: 'i' };
  }

  // Min rating filter
  if (query.minRating) {
    filter.rating = { $gte: parseFloat(query.minRating) };
  }

  // Verification status filter
  if (query.isVerified !== undefined) {
    filter.isVerified = query.isVerified === 'true' || query.isVerified === true;
  }

  // Sort options
  let sortOption = { rating: -1, createdAt: -1 }; // default: highest rated first
  if (query.sort === 'price_asc') {
    sortOption = { hourlyRate: 1 };
  } else if (query.sort === 'price_desc') {
    sortOption = { hourlyRate: -1 };
  } else if (query.sort === 'rating_desc') {
    sortOption = { rating: -1 };
  } else if (query.sort === 'experience_desc') {
    sortOption = { yearsOfExperience: -1 };
  }

  const [profiles, total] = await Promise.all([
    ArtisanProfile.find(filter)
      .populate('userId', 'name email phone city state address avatar bio role isVerified')
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .lean(),
    ArtisanProfile.countDocuments(filter),
  ]);

  return {
    profiles,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get single Artisan Profile by Profile ID or User ID
 */
const getProfileById = async (id) => {
  let profile = await ArtisanProfile.findById(id).populate(
    'userId',
    'name email phone city state address avatar bio role isVerified'
  );

  // Fallback: search by userId reference
  if (!profile) {
    profile = await ArtisanProfile.findOne({ userId: id }).populate(
      'userId',
      'name email phone city state address avatar bio role isVerified'
    );
  }

  if (!profile) {
    throw new Error('Artisan profile not found');
  }

  return profile;
};

/**
 * Update an existing Artisan Profile
 */
const updateProfile = async (currentUserId, profileId, userRole, updateData, files = []) => {
  const profile = await ArtisanProfile.findById(profileId);
  if (!profile) {
    throw new Error('Artisan profile not found');
  }

  // Authorization check: User must own the profile OR be an admin
  if (profile.userId.toString() !== currentUserId.toString() && userRole !== 'admin') {
    throw new Error('Not authorized to update this artisan profile');
  }

  // Handle skills parsing
  if (updateData.skills) {
    if (typeof updateData.skills === 'string') {
      updateData.skills = updateData.skills.split(',').map((s) => s.trim()).filter(Boolean);
    }
  }

  // Handle newly uploaded portfolio images (append to existing or replace)
  if (files && files.length > 0) {
    const newImagePaths = files.map((file) => `/uploads/${file.filename}`);
    updateData.portfolioImages = [...(profile.portfolioImages || []), ...newImagePaths].slice(0, 6);
  }

  // Prevent non-admins from manually setting isVerified flag
  if (userRole !== 'admin') {
    delete updateData.isVerified;
    delete updateData.rating;
    delete updateData.totalReviews;
  }

  Object.assign(profile, updateData);
  await profile.save();

  // Sync with User model if profession/hourlyRate updated
  if (updateData.profession || updateData.hourlyRate) {
    await User.findByIdAndUpdate(profile.userId, {
      ...(updateData.profession && { profession: updateData.profession }),
      ...(updateData.hourlyRate && { hourlyRate: updateData.hourlyRate }),
    });
  }

  return profile.populate('userId', 'name email phone city state avatar bio role isVerified');
};

/**
 * Delete an Artisan Profile
 */
const deleteProfile = async (currentUserId, profileId, userRole) => {
  const profile = await ArtisanProfile.findById(profileId);
  if (!profile) {
    throw new Error('Artisan profile not found');
  }

  if (profile.userId.toString() !== currentUserId.toString() && userRole !== 'admin') {
    throw new Error('Not authorized to delete this artisan profile');
  }

  await profile.deleteOne();
  return { message: 'Artisan profile deleted successfully' };
};

module.exports = {
  createProfile,
  getAllProfiles,
  getProfileById,
  updateProfile,
  deleteProfile,
};
