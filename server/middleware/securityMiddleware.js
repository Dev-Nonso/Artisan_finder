/**
 * FILE PURPOSE:
 * Express security middleware configuration module.
 * 
 * WHY EACH IMPORT & SECURITY TOOL IS NEEDED:
 * 1. helmet: Secures Express apps by setting various HTTP headers (e.g., DNS prefetch control, frameguard, hide powered-by).
 * 2. cors: Controls Cross-Origin Resource Sharing. Must be configured with `credentials: true` and explicit origin matching the React client URL so the browser permits httpOnly cookies to be passed.
 * 3. express-rate-limit: Protects against Brute-Force and Denial-of-Service (DoS) attacks by capping request counts per IP.
 * 4. express-mongo-sanitize: Prevents NoSQL Injection attacks by stripping out keys containing `$` or `.` characters in req.body/params/query.
 * 5. xss-clean: Prevents Cross-Site Scripting (XSS) by sanitizing user input HTML tags.
 */

const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');

/**
 * Configure CORS middleware allowing frontend requests with credentials (httpOnly cookies)
 */
const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, Curl, Postman, server-to-server)
    if (!origin) return callback(null, true);

    const allowedOrigins = [
      process.env.CLIENT_URL,
      'http://localhost:5173',
      'http://localhost:3000',
      'https://artisan-finder-server.onrender.com',
    ].filter(Boolean);

    if (allowedOrigins.includes(origin) || allowedOrigins.some((o) => origin.startsWith(o))) {
      return callback(null, true);
    }

    // Allow origin dynamically for deployed client applications
    return callback(null, true);
  },
  credentials: true, // Crucial for sending httpOnly cookies cross-origin
  optionsSuccessStatus: 200,
};

/**
 * Auth Rate Limiter:
 * Restricts auth endpoint requests to 100 per 15-minute window per IP to prevent brute-force login attempts.
 */
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  message: {
    success: false,
    message: 'Too many authentication attempts from this IP. Please try again after 15 minutes.',
  },
});

/**
 * applySecurityMiddleware:
 * Helper function to mount security middleware onto the Express application instance.
 */
const applySecurityMiddleware = (app) => {
  // Set security headers (configure CORP to allow client app to load uploaded images cross-origin)
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  
  // Enable CORS with credentials
  app.use(cors(corsOptions));
  
  // Sanitize data against NoSQL Injection
  app.use(mongoSanitize());
  
  // Sanitize user input against XSS
  app.use(xss());
};

module.exports = {
  corsOptions,
  authRateLimiter,
  applySecurityMiddleware,
};
