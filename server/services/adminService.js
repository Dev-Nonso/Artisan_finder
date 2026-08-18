/**
 * FILE PURPOSE:
 * Service Layer for Admin Operations.
 * Business logic for administrative actions: user management, user creation, role assignment, artisan verification, platform stats monitoring.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - User: Mongoose model for system user management.
 * - ArtisanProfile: Mongoose model for artisan verification and status management.
 * - Booking: Mongoose model for computing platform stats.
 */

const User = require('../models/User');
const ArtisanProfile = require('../models/ArtisanProfile');
const Booking = require('../models/Booking');

/**
 * Admin toggle or update artisan verification status
 */
const verifyArtisan = async (profileId, isVerified = true) => {
  const profile = await ArtisanProfile.findById(profileId);
  if (!profile) {
    throw new Error('Artisan profile not found');
  }

  profile.isVerified = Boolean(isVerified);
  await profile.save();

  // Also update User record
  await User.findByIdAndUpdate(profile.userId, { isVerified: Boolean(isVerified) });

  return profile.populate('userId', 'name email phone city state role isVerified');
};

/**
 * Get all users with optional role filtering and pagination
 */
const getAllUsers = async (query = {}) => {
  const page = parseInt(query.page, 10) || 1;
  const limit = parseInt(query.limit, 10) || 15;
  const skip = (page - 1) * limit;

  const filter = {};
  if (query.role) {
    filter.role = query.role;
  }

  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: 'i' } },
      { email: { $regex: query.search, $options: 'i' } },
      { phone: { $regex: query.search, $options: 'i' } },
      { city: { $regex: query.search, $options: 'i' } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get single user details by ID
 */
const getUserById = async (userId) => {
  const user = await User.findById(userId).select('-password');
  if (!user) {
    throw new Error('User not found');
  }
  return user;
};

/**
 * Create new User account (Admin, Artisan, Customer) via Admin Dashboard
 */
const createUser = async (currentUserRole, userData) => {
  const { name, email, phone, password, role, profession, hourlyRate, city, state, address, bio } = userData;

  // Authorization check: Only Super Admin can create Admin or Super Admin accounts
  if ((role === 'admin' || role === 'superadmin') && currentUserRole !== 'superadmin') {
    throw new Error('Only Super Admin accounts can create or promote Admin users');
  }

  // Check if email already exists
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new Error('An account with this email address already exists');
  }

  const newUser = await User.create({
    name,
    email: email.toLowerCase(),
    phone,
    password: password || 'Password123!',
    role: role || 'customer',
    profession: role === 'artisan' ? (profession || 'General Artisan') : '',
    hourlyRate: role === 'artisan' ? (hourlyRate || 2500) : 0,
    city: city || 'Lagos',
    state: state || 'Lagos',
    address: address || '',
    bio: bio || '',
    isVerified: role === 'artisan' ? true : false, // Admin-created artisans are pre-verified
  });

  // Automatically create linked ArtisanProfile if artisan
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
      description: bio || `${name} is a skilled ${primaryProfession}.`,
      isVerified: true,
    });
  }

  const userObject = newUser.toObject();
  delete userObject.password;
  return userObject;
};

/**
 * Update user details or reassign role as Admin
 */
const updateUser = async (currentUserId, currentUserRole, targetUserId, updateData) => {
  // Prevent password update through this general admin endpoint
  delete updateData.password;

  const targetUser = await User.findById(targetUserId);
  if (!targetUser) {
    throw new Error('User not found');
  }

  // Rule: Only Super Admin can change a user's role to 'admin' or 'superadmin'
  if (updateData.role && updateData.role !== targetUser.role) {
    if ((updateData.role === 'admin' || updateData.role === 'superadmin') && currentUserRole !== 'superadmin') {
      throw new Error('Only Super Admin accounts can assign the Admin or Super Admin role');
    }
  }

  // Prevent modifying Super Admin role unless you are a Super Admin
  if (targetUser.role === 'superadmin' && currentUserRole !== 'superadmin') {
    throw new Error('You are not authorized to modify a Super Admin account');
  }

  Object.assign(targetUser, updateData);
  await targetUser.save();

  // If role became artisan and no profile exists, create it
  if (targetUser.role === 'artisan') {
    const existingProf = await ArtisanProfile.findOne({ userId: targetUserId });
    if (!existingProf) {
      await ArtisanProfile.create({
        userId: targetUser._id,
        profession: targetUser.profession || 'General Artisan',
        skills: [targetUser.profession || 'General Artisan'],
        hourlyRate: targetUser.hourlyRate || 2500,
        serviceArea: `${targetUser.city}, ${targetUser.state}`,
        description: targetUser.bio || `${targetUser.name} trade services.`,
        isVerified: true,
      });
    }
  }

  const userObject = targetUser.toObject();
  delete userObject.password;
  return userObject;
};

/**
 * Delete a user account with strict authorization hierarchy:
 * 1. NO ONE can delete a Super Admin account.
 * 2. Super Admin can delete Admins, Artisans, and Customers.
 * 3. Admins can ONLY delete Artisans and Customers (CANNOT delete Admins or Super Admins).
 */
const deleteUser = async (currentUserId, currentUserRole, targetUserId) => {
  const targetUser = await User.findById(targetUserId);
  if (!targetUser) {
    throw new Error('User not found');
  }

  // Self-deletion check
  if (currentUserId.toString() === targetUserId.toString()) {
    throw new Error('You cannot delete your own account from the admin panel');
  }

  // Rule 1: No one can delete a superadmin
  if (targetUser.role === 'superadmin') {
    throw new Error('Super Admin accounts cannot be removed from the system');
  }

  // Rule 2: Admins are NOT allowed to delete other Admins or Super Admins
  if (currentUserRole === 'admin' && (targetUser.role === 'admin' || targetUser.role === 'superadmin')) {
    throw new Error('Admins are only authorized to remove artisans and customers');
  }

  // If target user is an artisan, clean up linked ArtisanProfile document
  if (targetUser.role === 'artisan') {
    await ArtisanProfile.deleteOne({ userId: targetUserId });
  }

  await targetUser.deleteOne();
  return { message: `${targetUser.role} account deleted successfully` };
};

/**
 * Get aggregate dashboard metrics for administrative oversight
 */
const getDashboardStats = async () => {
  const [
    totalUsers,
    totalCustomers,
    totalArtisans,
    totalAdmins,
    totalSuperAdmins,
    verifiedArtisans,
    totalBookings,
    pendingBookings,
    completedBookings,
  ] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'artisan' }),
    User.countDocuments({ role: 'admin' }),
    User.countDocuments({ role: 'superadmin' }),
    ArtisanProfile.countDocuments({ isVerified: true }),
    Booking.countDocuments({}),
    Booking.countDocuments({ status: 'Pending' }),
    Booking.countDocuments({ status: 'Completed' }),
  ]);

  return {
    users: {
      total: totalUsers,
      customers: totalCustomers,
      artisans: totalArtisans,
      admins: totalAdmins,
      superAdmins: totalSuperAdmins,
    },
    artisans: {
      verified: verifiedArtisans,
    },
    bookings: {
      total: totalBookings,
      pending: pendingBookings,
      completed: completedBookings,
    },
  };
};

module.exports = {
  verifyArtisan,
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getDashboardStats,
};
