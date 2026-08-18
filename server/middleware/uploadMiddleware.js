/**
 * FILE PURPOSE:
 * Multer File Upload Middleware for handling image uploads (avatars, portfolio images).
 * Configured for local `/uploads` directory storage with file type and size constraints.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - multer: Core Node.js multipart form-data parser middleware for handling file binary streams.
 * - path: Node core module to extract file extensions (.jpg, .png) and safely construct file storage paths.
 * - fs: Node core file system module to ensure destination upload directory exists on disk.
 * 
 * SECURITY & VALIDATION RULES:
 * 1. Size Limit: Restricted to 2MB (2 * 1024 * 1024 bytes) per file to prevent Denial of Service (DoS) attacks via disk exhaustion.
 * 2. File Type Validation: Strictly permits image/jpeg, image/jpg, image/png MIME types and extension matching.
 * 3. File Naming: Uses timestamp + random suffix to prevent file collision and overwriting existing assets.
 */

const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directory exists locally
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

// File Filter (JPEG/PNG only)
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png'];
  const allowedExtensions = ['.jpg', '.jpeg', '.png'];

  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedMimeTypes.includes(file.mimetype) && allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, JPG, and PNG images are allowed!'), false);
  }
};

// Multer Instance with 2MB limit
const upload = multer({
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB limit
  fileFilter: fileFilter,
});

module.exports = upload;
