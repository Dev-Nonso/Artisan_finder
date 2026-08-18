/**
 * FILE PURPOSE:
 * Primary Express server entry point.
 * Configures middleware, database connection, static file hosting, API routes, and global error handling.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - express: Web framework for Node.js.
 * - dotenv: Loads configuration variables from .env into process.env.
 * - path: Native Node module for building cross-platform file paths.
 * - cookie-parser: Parses HTTP Request Cookie header and populates req.cookies object.
 * - morgan: HTTP request logger middleware for monitoring API endpoint calls.
 * - connectDB: Database connection initialization function.
 * - applySecurityMiddleware: Mounts Helmet, CORS, mongo-sanitize, and XSS protection.
 * - authRoutes & artisanRoutes: Router modules for API endpoints.
 * - notFound & errorHandler: Global error handling middleware.
 */

const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

const connectDB = require('./config/db.js');
const { applySecurityMiddleware } = require('./middleware/securityMiddleware');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const artisanRoutes = require('./routes/artisanRoutes');
const adminRoutes = require('./routes/adminRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const postRoutes = require('./routes/postRoutes');

// Load environment variables
dotenv.config();

// Initialize MongoDB Connection (skip if running in Jest test runner mode)
if (process.env.NODE_ENV !== 'test') {
  connectDB();
}

const app = express();

// 1. Mount Body Parsers (Parse incoming JSON payloads & URL-encoded forms)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Cookie Parser (Required to read httpOnly JWT cookies from req.cookies)
app.use(cookieParser());

// 3. Security Middleware (Helmet, CORS credentials, Mongo Sanitize, XSS)
applySecurityMiddleware(app);

// 4. Request Logging in development environment
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// 5. Serve Static Uploaded Files (Avatars and trade portfolio images)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 6. Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/artisans', artisanRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/posts', postRoutes);

// Health Check Root Endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Artisan Finder Nigeria API running smoothly 🇳🇬',
    environment: process.env.NODE_ENV || 'development',
  });
});

// 7. Mount 404 Not Found & Centralized Error Handler Middleware
app.use(notFound);
app.use(errorHandler);

// Start server on designated PORT unless imported by Jest test runner
const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`[Server] Artisan Finder API running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

// Export app for Supertest integration testing
module.exports = app;
