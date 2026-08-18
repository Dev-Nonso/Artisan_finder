/**
 * FILE PURPOSE:
 * Express router for Artisan Post management endpoints (creation, public retrieval, admin approvals, edits, deletes).
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - express: Express web router framework.
 * - postController: Handlers for post CRUD and approval actions.
 * - verifyJWT, isAdmin, isArtisan: Auth & Role protection middleware.
 * - upload: Multer middleware for handling image uploads.
 */

const express = require('express');
const router = express.Router();
const {
  createPost,
  getApprovedPosts,
  getMyPosts,
  getAllPosts,
  approvePost,
  updatePost,
  deletePost,
} = require('../controllers/postController');
const { verifyJWT, isAdmin, isArtisan } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

/**
 * @route   POST /api/posts
 * @desc    Submit a new post for admin approval
 * @access  Private (Any authenticated logged in user)
 */
router.post('/', verifyJWT, upload.array('images', 5), createPost);

/**
 * @route   GET /api/posts
 * @desc    Get public approved posts for Home / Main page
 * @access  Public
 */
router.get('/', getApprovedPosts);

/**
 * @route   GET /api/posts/my
 * @desc    Get logged-in user's submitted posts
 * @access  Private (Any authenticated user)
 */
router.get('/my', verifyJWT, getMyPosts);

/**
 * @route   GET /api/posts/admin/all
 * @desc    Get all posts for Admin / Super Admin overview & moderation
 * @access  Private (Admin / Super Admin)
 */
router.get('/admin/all', verifyJWT, isAdmin, getAllPosts);

/**
 * @route   PATCH /api/posts/:id/approve
 * @desc    Approve or Reject an artisan post
 * @access  Private (Admin / Super Admin)
 */
router.patch('/:id/approve', verifyJWT, isAdmin, approvePost);

/**
 * @route   PUT /api/posts/:id
 * @desc    Update post title, content, images, or status
 * @access  Private (Admin / Super Admin or Post Owner)
 */
router.put('/:id', verifyJWT, upload.array('images', 5), updatePost);

/**
 * @route   DELETE /api/posts/:id
 * @desc    Delete an artisan post
 * @access  Private (Admin / Super Admin or Post Owner)
 */
router.delete('/:id', verifyJWT, deletePost);

module.exports = router;
