/**
 * FILE PURPOSE:
 * Centralized error handling and 404 Not Found route middleware for Express.
 * 
 * WHY ERROR MIDDLEWARE IS NEEDED:
 * 1. Prevents server crashes on unhandled promise rejections or runtime exceptions.
 * 2. Formats all backend error responses into a consistent JSON output `{ success: false, message }`.
 * 3. Sanitizes internal database error details so sensitive stack traces are suppressed in production.
 */

/**
 * notFound:
 * Middleware triggered when an incoming request URL path does not match any defined application routes.
 */
const notFound = (req, res, next) => {
  const error = new Error(`Resource Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

/**
 * errorHandler:
 * Centralized error handler middleware. Express identifies error middleware by its 4-parameter signature (err, req, res, next).
 */
const errorHandler = (err, req, res, next) => {
  // Use custom error statusCode if specified, otherwise check response statusCode
  let statusCode = err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);
  let message = err.message || 'Internal Server Error';

  // Handle Mongoose Invalid ObjectId CastError (e.g. invalid MongoDB _id format in request URL)
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 404;
    message = 'Requested resource not found';
  }

  // Handle Mongoose duplicate key error (e.g. registering with an existing email address)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `An account with this ${field} already exists`;
  }

  // Handle Mongoose Schema Validation Error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((val) => val.message).join(', ');
  }

  res.status(statusCode).json({
    success: false,
    message: message,
    // Return stack trace only during non-production development testing
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

module.exports = {
  notFound,
  errorHandler,
};
