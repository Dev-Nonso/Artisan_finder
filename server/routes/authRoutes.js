/**
 * FILE PURPOSE:
 * Express Router mapping endpoint paths to validation middleware and controller functions.
 * 
 * WHY MVC REQUIRES ROUTE DECOUPLING:
 * Routes define API URIs and middleware chains, strictly delegating all controller execution and data manipulation logic.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - express.Router: Express routing object.
 * - authController: Handlers for registration, login, logout, and profile operations.
 * - authValidator: Input validation rules.
 * - authMiddleware: Authentication verification middleware (`verifyJWT`).
 * - securityMiddleware: Rate limiter configuration (`authRateLimiter`).
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validateRegister, validateLogin } = require('../validators/authValidator');
const { verifyJWT } = require('../middleware/authMiddleware');
const { authRateLimiter } = require('../middleware/securityMiddleware');

/**
 * @route   POST /api/auth/register
 * @desc    Register new user account
 */
router.post('/register', authRateLimiter, validateRegister, authController.register);

/**
 * @route   POST /api/auth/login
 * @desc    Log into user account
 */
router.post('/login', authRateLimiter, validateLogin, authController.login);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user & clear httpOnly cookie
 */
router.post('/logout', authController.logout);

/**
 * @route   GET /api/auth/profile
 * @desc    Get currently logged in user details
 */
router.get('/profile', verifyJWT, authController.getProfile);

module.exports = router;
