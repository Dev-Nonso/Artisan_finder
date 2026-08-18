/**
 * FILE PURPOSE:
 * Service Layer for Booking Business Logic.
 * Implements overlap prevention validation, role-aware query filtering, and status transition enforcement.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - Booking: Mongoose model for booking records.
 * - User: Mongoose model for user checks.
 * - ArtisanProfile: Mongoose model to resolve profile references and increment completedJobs stats.
 */

const Booking = require('../models/Booking');
const User = require('../models/User');
const ArtisanProfile = require('../models/ArtisanProfile');

/**
 * Create a new service booking with date overlap validation
 */
const createBooking = async (customerId, bookingData) => {
  const { artisanId, bookingDate, service, address, notes, price } = bookingData;

  // 1. Verify artisan exists and is an artisan
  const artisanUser = await User.findById(artisanId);
  if (!artisanUser || (artisanUser.role !== 'artisan' && artisanUser.role !== 'admin')) {
    const error = new Error('Selected artisan was not found or is invalid');
    error.statusCode = 404;
    throw error;
  }

  // Find linked ArtisanProfile
  const artisanProfile = await ArtisanProfile.findOne({ userId: artisanId });

  // 2. Date Overlap Check: Prevent double booking on same calendar day
  const targetDate = new Date(bookingDate);
  const startOfDay = new Date(targetDate);
  startOfDay.setUTCHours(0, 0, 0, 0);

  const endOfDay = new Date(targetDate);
  endOfDay.setUTCHours(23, 59, 59, 999);

  const overlappingBooking = await Booking.findOne({
    artisan: artisanId,
    status: { $in: ['Pending', 'Accepted'] },
    bookingDate: { $gte: startOfDay, $lte: endOfDay },
  });

  if (overlappingBooking) {
    const error = new Error('Artisan is not available on this date due to an existing booking');
    error.statusCode = 409;
    throw error;
  }

  // 3. Create booking
  const booking = await Booking.create({
    customer: customerId,
    artisan: artisanId,
    artisanProfile: artisanProfile ? artisanProfile._id : null,
    bookingDate: targetDate,
    service,
    address,
    notes,
    price: price || (artisanProfile ? artisanProfile.hourlyRate : 0),
    status: 'Pending',
  });

  return booking.populate([
    { path: 'customer', select: 'name email phone city state address' },
    { path: 'artisan', select: 'name email phone city state' },
    { path: 'artisanProfile', select: 'profession hourlyRate rating' },
  ]);
};

/**
 * Role-aware retrieval of bookings
 */
const getBookings = async (user, query = {}) => {
  const filter = {};

  if (user.role === 'customer') {
    filter.customer = user._id;
  } else if (user.role === 'artisan') {
    filter.artisan = user._id;
  } else if (user.role !== 'admin') {
    filter.customer = user._id;
  }

  if (query.status) {
    filter.status = query.status;
  }

  const bookings = await Booking.find(filter)
    .populate('customer', 'name email phone city state address avatar')
    .populate('artisan', 'name email phone city state avatar')
    .populate('artisanProfile', 'profession hourlyRate rating serviceArea')
    .sort({ bookingDate: -1, createdAt: -1 });

  return bookings;
};

/**
 * Update booking status or details
 */
const updateBooking = async (userId, userRole, bookingId, updateData) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  const isCustomer = booking.customer.toString() === userId.toString();
  const isArtisan = booking.artisan.toString() === userId.toString();
  const isAdmin = userRole === 'admin';

  if (!isCustomer && !isArtisan && !isAdmin) {
    const error = new Error('Not authorized to modify this booking');
    error.statusCode = 403;
    throw error;
  }

  // Status transitions validation
  if (updateData.status) {
    const newStatus = updateData.status;

    if (isCustomer && !isAdmin) {
      if (newStatus !== 'Cancelled') {
        const error = new Error('Customers can only cancel bookings');
        error.statusCode = 400;
        throw error;
      }
    }

    // Increment completedJobs count on ArtisanProfile when booking is marked Completed
    if (newStatus === 'Completed' && booking.status !== 'Completed') {
      if (booking.artisanProfile) {
        await ArtisanProfile.findByIdAndUpdate(booking.artisanProfile, {
          $inc: { completedJobs: 1 },
        });
      }
    }

    booking.status = newStatus;
  }

  if (updateData.notes) booking.notes = updateData.notes;
  if (updateData.price) booking.price = updateData.price;

  await booking.save();

  return booking.populate([
    { path: 'customer', select: 'name email phone city state address' },
    { path: 'artisan', select: 'name email phone city state' },
    { path: 'artisanProfile', select: 'profession hourlyRate rating' },
  ]);
};

/**
 * Delete a booking (Only Pending bookings or Admin)
 */
const deleteBooking = async (userId, userRole, bookingId) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  const isCustomer = booking.customer.toString() === userId.toString();
  const isArtisan = booking.artisan.toString() === userId.toString();
  const isAdmin = userRole === 'admin';

  if (!isCustomer && !isArtisan && !isAdmin) {
    const error = new Error('Not authorized to delete this booking');
    error.statusCode = 403;
    throw error;
  }

  if (booking.status !== 'Pending' && !isAdmin) {
    const error = new Error('Only Pending bookings can be deleted');
    error.statusCode = 400;
    throw error;
  }

  await booking.deleteOne();
  return { message: 'Booking deleted successfully' };
};

module.exports = {
  createBooking,
  getBookings,
  updateBooking,
  deleteBooking,
};
