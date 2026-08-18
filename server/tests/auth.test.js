/**
 * FILE PURPOSE:
 * Jest + Supertest test suite verifying auth endpoints (/api/auth/register, login, logout, profile).
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - request: Supertest instance to make HTTP calls to Express endpoints.
 * - app: Primary Express application export from server.js.
 * - User: Mongoose User model mocked to test business logic independently without requiring a physical database.
 */

const request = require('supertest');
const app = require('../server');
const User = require('../models/User');

// Mock Mongoose User Model
jest.mock('../models/User');

describe('Authentication API Suite (/api/auth)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockCustomerData = {
    _id: '60d5ec49f1b2c811883b2a11',
    name: 'Olumide Adebayo',
    email: 'olumide@example.com',
    phone: '08031234567',
    password: 'Password123!',
    role: 'customer',
    city: 'Lagos',
    state: 'Lagos',
    isVerified: true,
    toObject: function () {
      const obj = { ...this };
      delete obj.toObject;
      return obj;
    },
    matchPassword: jest.fn().mockResolvedValue(true),
  };

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully and return an httpOnly cookie', async () => {
      // Mock User.findOne to return null (no existing user)
      User.findOne.mockResolvedValue(null);
      // Mock User.create to return new user
      User.create.mockResolvedValue(mockCustomerData);

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Olumide Adebayo',
          email: 'olumide@example.com',
          phone: '08031234567',
          password: 'Password123!',
          role: 'customer',
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('olumide@example.com');

      // Verify httpOnly cookie transport
      const cookies = res.headers['set-cookie'];
      expect(cookies).toBeDefined();
      expect(cookies[0]).toContain('jwt=');
      expect(cookies[0]).toContain('HttpOnly');
    });

    it('should fail registration when invalid Nigerian phone number format is given', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Olumide Adebayo',
          email: 'olumide@example.com',
          phone: '123456', // Invalid phone
          password: 'Password123!',
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Nigerian phone number');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should log in user successfully and attach httpOnly JWT cookie', async () => {
      User.findOne.mockResolvedValue(mockCustomerData);

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'olumide@example.com',
          password: 'Password123!',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Olumide Adebayo');

      const cookies = res.headers['set-cookie'];
      expect(cookies).toBeDefined();
      expect(cookies[0]).toContain('jwt=');
    });

    it('should reject login when password check fails', async () => {
      const invalidUserMock = {
        ...mockCustomerData,
        matchPassword: jest.fn().mockResolvedValue(false),
      };
      User.findOne.mockResolvedValue(invalidUserMock);

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'olumide@example.com',
          password: 'WrongPassword!',
        });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Invalid email or password');
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should clear authentication cookie on logout', async () => {
      const res = await request(app).post('/api/auth/logout');

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);

      const cookies = res.headers['set-cookie'];
      expect(cookies[0]).toContain('jwt=;');
    });
  });
});
