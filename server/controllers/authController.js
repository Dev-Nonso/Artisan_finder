/**
 * FILE PURPOSE:
 * Authentication Controller module handling incoming HTTP requests for auth endpoints.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - authService: Service layer providing database queries & authentication logic.
 * - generateTokenAndSetCookie: Utility function that signs JWT and sets httpOnly response cookie.
 * 
 * RESPONSE STANDARD:
 * All success responses follow standard format: `{ success: true, message: "...", data: {...} }`.
 * Errors are caught and forwarded to Express error middleware using `next(error)`.
 */

const authService = require('../services/authService');
const generateTokenAndSetCookie = require('../utils/generateToken');

/**
 * @desc    Register a new customer or artisan user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    // 1. Execute business logic in service layer
    const user = await authService.registerUser(req.body);

    // 2. Generate signed JWT token and set httpOnly cookie on response
    generateTokenAndSetCookie(res, user._id, user.role);

    // 3. Return 201 Created status code with standard JSON payload
    res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user & get token via cookie
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 1. Validate credentials via service layer
    const user = await authService.loginUser(email, password);

    // 2. Attach JWT in httpOnly cookie
    generateTokenAndSetCookie(res, user._id, user.role);

    // 3. Return 200 OK with authenticated user profile data
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Log user out / clear httpOnly auth cookie
 * @route   POST /api/auth/logout
 * @access  Public / Private
 */
const logout = async (req, res, next) => {
  try {
    const isProduction = process.env.NODE_ENV === 'production';
    // Overwrite the 'jwt' cookie with an empty value and immediate expiration date
    res.cookie('jwt', '', {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      expires: new Date(0), // Expire cookie instantly
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get currently logged-in user profile
 * @route   GET /api/auth/profile
 * @access  Private (Requires verifyJWT middleware)
 */
const getProfile = async (req, res, next) => {
  try {
    // req.user is attached by verifyJWT middleware
    const user = await authService.getUserProfile(req.user._id);

    res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  logout,
  getProfile,
};
