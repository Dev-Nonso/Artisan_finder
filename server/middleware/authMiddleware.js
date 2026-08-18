/**
 * FILE PURPOSE:
 * Authentication & Role-Based Authorization Middleware functions.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - jsonwebtoken: Used to decode and verify JWT signature validity.
 * - User model: Fetches the authenticated user profile from MongoDB to attach to req.user.
 * 
 * JWT WORKFLOW AT THIS POINT:
 * 1. Incoming HTTP request includes httpOnly cookie named `jwt`.
 * 2. `verifyJWT` reads `req.cookies.jwt`.
 * 3. `jwt.verify` decrypts and verifies the signature using JWT_SECRET.
 * 4. User is looked up by ID; password field is excluded (`select('-password')`) for security.
 * 5. `req.user` is populated, allowing downstream route handlers to access the current authenticated user context.
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * verifyJWT Middleware:
 * Protects routes by verifying JWT present in httpOnly cookie.
 */
const verifyJWT = async (req, res, next) => {
  let token = req.cookies.jwt;

  // Optional fallback check for Authorization Bearer header if testing via HTTP client tools
  if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No authentication token provided.',
    });
  }

  try {
    // Verify JWT signature using secret key
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'super_secret_jwt_key_artisan_finder_2026_nigeria'
    );

    // Fetch user from MongoDB excluding password hash
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed. User account no longer exists.',
      });
    }

    // Attach user object to request object
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token. Please log in again.',
    });
  }
};

/**
 * isAdmin Middleware:
 * Verifies that the authenticated user possesses the 'admin' or 'superadmin' role.
 */
const isAdmin = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'superadmin')) {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: 'Access forbidden. Admin privileges required.',
    });
  }
};

/**
 * isSuperAdmin Middleware:
 * Verifies that the authenticated user strictly possesses the 'superadmin' role.
 */
const isSuperAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'superadmin') {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: 'Access forbidden. Super Admin privileges required.',
    });
  }
};

/**
 * isArtisan Middleware:
 * Verifies that the authenticated user possesses the 'artisan', 'admin', or 'superadmin' role.
 */
const isArtisan = (req, res, next) => {
  if (req.user && (req.user.role === 'artisan' || req.user.role === 'admin' || req.user.role === 'superadmin')) {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: 'Access forbidden. Artisan account required.',
    });
  }
};

/**
 * isCustomer Middleware:
 * Verifies that the authenticated user possesses the 'customer', 'admin', or 'superadmin' role.
 */
const isCustomer = (req, res, next) => {
  if (req.user && (req.user.role === 'customer' || req.user.role === 'admin' || req.user.role === 'superadmin')) {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: 'Access forbidden. Customer account required.',
    });
  }
};

module.exports = {
  verifyJWT,
  isAdmin,
  isSuperAdmin,
  isArtisan,
  isCustomer,
};
