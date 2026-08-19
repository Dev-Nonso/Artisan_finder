/**
 * FILE PURPOSE:
 * Utility helper to generate JSON Web Tokens (JWT) and attach them directly to HTTP responses via httpOnly cookies.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - jsonwebtoken: Standard library for signing and verifying cryptographic tokens.
 * 
 * JWT & HTTP-ONLY COOKIE SECURITY EXPLANATION:
 * 1. Why httpOnly? Storing tokens in localStorage or sessionStorage exposes them to XSS attacks (malicious scripts reading window.localStorage).
 *    `httpOnly: true` strictly prevents client-side JavaScript from reading the cookie. The browser automatically attaches it to outgoing requests.
 * 2. Why sameSite: 'lax'? Mitigates Cross-Site Request Forgery (CSRF) by preventing the cookie from being sent in cross-site subrequests (like images), while allowing standard top-level cross-site navigations.
 * 3. Token Payload: Encodes minimal data (`userId` and `role`) without storing sensitive fields like passwords.
 */

const jwt = require('jsonwebtoken');

/**
 * generateTokenAndSetCookie:
 * Signs a JWT with the user's ID and role, and attaches it as an httpOnly cookie to the response object.
 * 
 * @param {Object} res - Express response object
 * @param {string} userId - Mongoose User ID string
 * @param {string} role - User role ('customer', 'artisan', 'admin')
 * @returns {string} token - The signed JWT token string
 */
const generateTokenAndSetCookie = (res, userId, role) => {
  // Sign JWT with secret key and expiration period
  const token = jwt.sign(
    { userId, role },
    process.env.JWT_SECRET || 'super_secret_jwt_key_artisan_finder_2026_nigeria',
    { expiresIn: process.env.JWT_EXPIRE || '30d' }
  );

  // Cookie expiration duration: 30 days in milliseconds
  const maxAge = 30 * 24 * 60 * 60 * 1000;

  const isProduction = process.env.NODE_ENV === 'production';

  // Set httpOnly cookie on HTTP response header
  res.cookie('jwt', token, {
    httpOnly: true, // Prevents XSS attack access
    secure: isProduction, // Use HTTPS only in production
    sameSite: isProduction ? 'none' : 'lax', // 'none' required for cross-domain cookies in production
    maxAge: maxAge,
  });

  return token;
};

module.exports = generateTokenAndSetCookie;
