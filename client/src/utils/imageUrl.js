/**
 * FILE PURPOSE:
 * Utility module for formatting image URLs (avatars, portfolio images, post uploads)
 * and providing reliable fallbacks when images fail to load.
 */

// SVG Data URI fallback for avatar when no image is available or image fails to load
export const DEFAULT_AVATAR_SVG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="%2310b981" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`;

// SVG Data URI fallback for post/portfolio work images
export const DEFAULT_IMAGE_SVG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 24 24" fill="none" stroke="%2364748b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>`;

/**
 * Resolves the root origin of the backend API server for static uploads
 */
const getBackendOrigin = () => {
  const envUrl = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || 'https://artisan-finder-server.onrender.com/api';
  return envUrl.replace(/\/api\/?$/, '');
};

/**
 * Returns a fully qualified image URL string for avatars and uploaded media files.
 * Handles relative paths (/uploads/...), missing paths, and absolute URLs.
 * 
 * @param {string} path - Image path string from backend database or state
 * @param {string} fallbackType - 'avatar' | 'post'
 * @returns {string} Fully resolved image URL
 */
export const getImageUrl = (path, fallbackType = 'avatar') => {
  const fallback = fallbackType === 'post' ? DEFAULT_IMAGE_SVG : DEFAULT_AVATAR_SVG;

  if (!path || typeof path !== 'string') {
    return fallback;
  }

  const trimmed = path.trim();

  // If path is default avatar text string
  if (trimmed === '/uploads/default-avatar.png' || trimmed === 'default-avatar.png') {
    return `${getBackendOrigin()}/uploads/default-avatar.png`;
  }

  // Already an absolute http/https or data URI
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed;
  }

  // Ensure path starts with /
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;

  // Prepend backend origin if path starts with /uploads/
  if (normalizedPath.startsWith('/uploads/')) {
    return `${getBackendOrigin()}${normalizedPath}`;
  }

  return normalizedPath;
};

/**
 * Image error event handler for <img> elements to gracefully handle 404 or corrupted images.
 * 
 * @param {SyntheticEvent} e - React image error event
 * @param {string} fallbackType - 'avatar' | 'post'
 */
export const handleImageError = (e, fallbackType = 'avatar') => {
  e.target.onerror = null; // Prevent infinite error loops
  e.target.src = fallbackType === 'post' ? DEFAULT_IMAGE_SVG : DEFAULT_AVATAR_SVG;
};
