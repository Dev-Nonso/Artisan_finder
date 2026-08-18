/**
 * FILE PURPOSE:
 * Mongoose Schema and Model for Artisan Service Bookings.
 * Tracks service appointments made by Customers with Artisans.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - mongoose: Needed for schema design, field constraints, references, and compiling model.
 * 
 * FIELD DESCRIPTIONS:
 * - customer: ObjectId reference to User document (role: 'customer').
 * - artisan: ObjectId reference to User document (role: 'artisan').
 * - artisanProfile: ObjectId reference to ArtisanProfile document.
 * - bookingDate: Scheduled service date.
 * - service: Brief title or summary of service requested.
 * - address: Physical address/location where work will be performed.
 * - status: Booking state cycle: 'Pending' -> 'Accepted' -> 'Completed' or 'Cancelled'.
 * - price: Agreed cost of service in NGN.
 * - notes: Additional instructions or requirements from customer.
 */

const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Booking must be associated with a customer User ID'],
      index: true,
    },
    artisan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Booking must be associated with an artisan User ID'],
      index: true,
    },
    artisanProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ArtisanProfile',
    },
    bookingDate: {
      type: Date,
      required: [true, 'Booking date is required'],
      index: true,
    },
    service: {
      type: String,
      required: [true, 'Service description is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Service delivery address is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Completed', 'Cancelled'],
      default: 'Pending',
      index: true,
    },
    price: {
      type: Number,
      min: [0, 'Price cannot be negative'],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Index to efficiently query artisan bookings on specific dates for overlap check
bookingSchema.index({ artisan: 1, bookingDate: 1, status: 1 });

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = Booking;
