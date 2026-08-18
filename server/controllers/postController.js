/**
 * FILE PURPOSE:
 * Controller logic for Artisan Showcase Posts (creation, retrieval, approval, editing, deletion).
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - Post: Mongoose model for Post documents.
 * - ArtisanProfile: Mongoose model to populate additional trade details for the post author.
 */

const Post = require('../models/Post');
const ArtisanProfile = require('../models/ArtisanProfile');

/**
 * @desc    Create a new artisan showcase post (defaults to status: 'pending')
 * @route   POST /api/posts
 * @access  Private (Artisan / Admin)
 */
const createPost = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Post title and content are required',
      });
    }

    let imagePaths = [];
    if (req.files && req.files.length > 0) {
      imagePaths = req.files.map((file) => `/uploads/${file.filename}`);
    }

    const newPost = await Post.create({
      artisanId: req.user._id,
      title,
      content,
      images: imagePaths,
      status: 'pending', // Requires Admin approval before appearing on main page
    });

    const populatedPost = await Post.findById(newPost._id).populate(
      'artisanId',
      'name email phone city state avatar role'
    );

    return res.status(201).json({
      success: true,
      message: 'Post submitted successfully! It is currently pending admin review.',
      data: populatedPost,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create post',
    });
  }
};

/**
 * @desc    Get public list of approved posts for Home / Main Page feed
 * @route   GET /api/posts
 * @access  Public
 */
const getApprovedPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const posts = await Post.find({ status: 'approved' })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('artisanId', 'name email phone city state avatar profession');

    // Enrich with ArtisanProfile data if present
    const enrichedPosts = await Promise.all(
      posts.map(async (post) => {
        const postObj = post.toObject();
        if (post.artisanId) {
          const profile = await ArtisanProfile.findOne({ userId: post.artisanId._id }).select(
            'profession serviceArea rating totalReviews isVerified'
          );
          if (profile) {
            postObj.artisanProfile = profile;
          }
        }
        return postObj;
      })
    );

    const total = await Post.countDocuments({ status: 'approved' });

    return res.status(200).json({
      success: true,
      data: enrichedPosts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch approved posts',
    });
  }
};

/**
 * @desc    Get posts submitted by the logged-in artisan
 * @route   GET /api/posts/my
 * @access  Private (Artisan)
 */
const getMyPosts = async (req, res) => {
  try {
    const posts = await Post.find({ artisanId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('artisanId', 'name email avatar');

    return res.status(200).json({
      success: true,
      data: posts,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch your posts',
    });
  }
};

/**
 * @desc    Get all posts for Super Admin & Admin management (with status/artisan filtering)
 * @route   GET /api/posts/admin/all
 * @access  Private (Admin / Super Admin)
 */
const getAllPosts = async (req, res) => {
  try {
    const { status, artisanId, search } = req.query;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const query = {};
    if (status && status !== 'all') {
      query.status = status;
    }
    if (artisanId) {
      query.artisanId = artisanId;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }

    const posts = await Post.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('artisanId', 'name email phone city state avatar role');

    const total = await Post.countDocuments(query);
    const pendingCount = await Post.countDocuments({ status: 'pending' });
    const approvedCount = await Post.countDocuments({ status: 'approved' });
    const rejectedCount = await Post.countDocuments({ status: 'rejected' });

    return res.status(200).json({
      success: true,
      data: posts,
      stats: {
        totalAll: pendingCount + approvedCount + rejectedCount,
        pending: pendingCount,
        approved: approvedCount,
        rejected: rejectedCount,
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch admin posts',
    });
  }
};

/**
 * @desc    Approve or Reject a post (Admin / Super Admin)
 * @route   PATCH /api/posts/:id/approve
 * @access  Private (Admin / Super Admin)
 */
const approvePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body;

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Allowed: approved, rejected, pending',
      });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    post.status = status;
    if (rejectionReason !== undefined) {
      post.rejectionReason = rejectionReason;
    }
    await post.save();

    const updatedPost = await Post.findById(id).populate(
      'artisanId',
      'name email phone city state avatar'
    );

    return res.status(200).json({
      success: true,
      message: `Post status updated to ${status} successfully!`,
      data: updatedPost,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update post status',
    });
  }
};

/**
 * @desc    Update an existing post (Admin / Super Admin or Post Owner)
 * @route   PUT /api/posts/:id
 * @access  Private (Admin / Super Admin / Post Owner)
 */
const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, status, rejectionReason } = req.body;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    // Permission check: Must be Admin/SuperAdmin or post owner
    const isOwner = post.artisanId.toString() === req.user._id.toString();
    const isAdminUser = req.user.role === 'admin' || req.user.role === 'superadmin';

    if (!isOwner && !isAdminUser) {
      return res.status(403).json({
        success: false,
        message: 'Access forbidden. You do not have permission to edit this post.',
      });
    }

    if (title) post.title = title;
    if (content) post.content = content;

    if (isAdminUser && status) {
      post.status = status;
    }
    if (isAdminUser && rejectionReason !== undefined) {
      post.rejectionReason = rejectionReason;
    }

    // Handle new uploaded images if provided
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file) => `/uploads/${file.filename}`);
      post.images = newImages;
    }

    await post.save();

    const updatedPost = await Post.findById(id).populate(
      'artisanId',
      'name email phone city state avatar'
    );

    return res.status(200).json({
      success: true,
      message: 'Post updated successfully!',
      data: updatedPost,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update post',
    });
  }
};

/**
 * @desc    Delete a post (Admin / Super Admin or Post Owner)
 * @route   DELETE /api/posts/:id
 * @access  Private (Admin / Super Admin / Post Owner)
 */
const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    const isOwner = post.artisanId.toString() === req.user._id.toString();
    const isAdminUser = req.user.role === 'admin' || req.user.role === 'superadmin';

    if (!isOwner && !isAdminUser) {
      return res.status(403).json({
        success: false,
        message: 'Access forbidden. You do not have permission to delete this post.',
      });
    }

    await Post.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: 'Post deleted successfully!',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete post',
    });
  }
};

module.exports = {
  createPost,
  getApprovedPosts,
  getMyPosts,
  getAllPosts,
  approvePost,
  updatePost,
  deletePost,
};
