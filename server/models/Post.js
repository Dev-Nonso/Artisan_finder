/**
 * FILE PURPOSE:
 * Mongoose Schema and Model for Artisan Work & Showcase Posts.
 * Allows artisans to submit project posts which admins/super admins approve before featuring on the main page.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - mongoose: Required to define Schema, fields, index, and model compilation.
 */

const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    artisanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Post must belong to an artisan user'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Post title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    content: {
      type: String,
      required: [true, 'Post content is required'],
      trim: true,
      maxlength: [5000, 'Content cannot exceed 5000 characters'],
    },
    images: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    rejectionReason: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for fast lookup of approved posts by creation time
postSchema.index({ status: 1, createdAt: -1 });

const Post = mongoose.model('Post', postSchema);

module.exports = Post;
