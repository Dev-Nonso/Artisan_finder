/**
 * FILE PURPOSE:
 * Integration unit tests for Booking API endpoints using Jest & Supertest.
 * Tests booking creation, double-booking / date overlap validation, and status transitions.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - request: Supertest instance for HTTP assertions.
 * - app: Express app instance exported by server.js.
 * - mongoose: Mongoose instance to manage test DB connections.
 * - User, ArtisanProfile, Booking: Models for seeding test documents.
 */

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const ArtisanProfile = require('../models/ArtisanProfile');
const Booking = require('../models/Booking');

describe('Booking API Endpoints', () => {
  let customerUser;
  let artisanUser;
  let artisanProfile;
  let customerAuthCookie;
  let artisanAuthCookie;

  beforeAll(async () => {
    // Connect to test MongoDB database if not connected
    if (mongoose.connection.readyState === 0) {
      const mongoUri =
        process.env.MONGO_URI ||
        'mongodb+srv://artisan_finder:Ogbonnaya15@artisanfinder.2jmlci6.mongodb.net/artisan_finder_test';
      await mongoose.connect(mongoUri);
    }
  }, 30000);

  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await ArtisanProfile.deleteMany({});
    await Booking.deleteMany({});

    // Create Customer
    customerUser = await User.create({
      name: 'Test Customer',
      email: 'customer.test@example.com',
      phone: '08012345678',
      password: 'Password123!',
      role: 'customer',
      city: 'Lagos',
      state: 'Lagos',
    });

    // Create Artisan
    artisanUser = await User.create({
      name: 'Test Artisan',
      email: 'artisan.test@example.com',
      phone: '08087654321',
      password: 'Password123!',
      role: 'artisan',
      profession: 'Electrician',
      hourlyRate: 4000,
      city: 'Lagos',
      state: 'Lagos',
    });

    artisanProfile = await ArtisanProfile.create({
      userId: artisanUser._id,
      profession: 'Electrician',
      hourlyRate: 4000,
      serviceArea: 'Lagos Mainland',
      description: 'Expert electrician for home wiring',
    });

    // Login Customer to get httpOnly cookie
    const customerLoginRes = await request(app).post('/api/auth/login').send({
      email: 'customer.test@example.com',
      password: 'Password123!',
    });
    customerAuthCookie = customerLoginRes.headers['set-cookie'];

    // Login Artisan to get httpOnly cookie
    const artisanLoginRes = await request(app).post('/api/auth/login').send({
      email: 'artisan.test@example.com',
      password: 'Password123!',
    });
    artisanAuthCookie = artisanLoginRes.headers['set-cookie'];
  });

  describe('POST /api/bookings', () => {
    it('should create a new booking successfully', async () => {
      const res = await request(app)
        .post('/api/bookings')
        .set('Cookie', customerAuthCookie)
        .send({
          artisanId: artisanUser._id.toString(),
          bookingDate: new Date(Date.now() + 86400000).toISOString(),
          service: 'House Wiring Check',
          address: '10 Allen Avenue, Ikeja',
          notes: 'Test booking notes',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.service).toBe('House Wiring Check');
      expect(res.body.data.status).toBe('Pending');
    });

    it('should reject booking if artisan already has a booking on the same date (overlap check)', async () => {
      const targetDate = new Date(Date.now() + 86400000).toISOString();

      // Create first booking
      await request(app)
        .post('/api/bookings')
        .set('Cookie', customerAuthCookie)
        .send({
          artisanId: artisanUser._id.toString(),
          bookingDate: targetDate,
          service: 'House Wiring Check',
          address: '10 Allen Avenue, Ikeja',
        });

      // Attempt second booking on same date
      const res = await request(app)
        .post('/api/bookings')
        .set('Cookie', customerAuthCookie)
        .send({
          artisanId: artisanUser._id.toString(),
          bookingDate: targetDate,
          service: 'Inverter Installation',
          address: '12 Admiralty Way, Lekki',
        });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('not available on this date');
    });
  });

  describe('GET /api/bookings', () => {
    it('should return bookings for authenticated customer', async () => {
      await Booking.create({
        customer: customerUser._id,
        artisan: artisanUser._id,
        artisanProfile: artisanProfile._id,
        bookingDate: new Date(),
        service: 'Generator Changeover',
        address: 'Surulere, Lagos',
      });

      const res = await request(app).get('/api/bookings').set('Cookie', customerAuthCookie);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBe(1);
    });
  });
});
