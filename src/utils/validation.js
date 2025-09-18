/**
 * Validation utilities for AFFORDMED URL Shortener Frontend
 * Client-side validation as required by the specifications
 */

// URL validation
export const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// Validity period validation
export const isValidValidity = (validity) => {
  // Accept both numbers and numeric strings
  const num = typeof validity === 'string' ? Number(validity) : validity;
  return Number.isInteger(num) && num > 0;
};

// Shortcode validation
export const isValidShortcode = (shortcode) => {
  if (!shortcode || typeof shortcode !== 'string') {
    return false;
  }
  // Alphanumeric, 1-20 characters
  return /^[a-zA-Z0-9]{1,20}$/.test(shortcode);
};

// Form validation for URL shortening
export const validateUrlForm = (formData) => {
  const errors = {};

  // Validate URL
  if (!formData.url || formData.url.trim() === '') {
    errors.url = 'URL is required';
  } else if (!isValidUrl(formData.url)) {
    errors.url = 'Please enter a valid URL (e.g., https://example.com)';
  }

  // Validate validity period
  if (formData.validity && !isValidValidity(formData.validity)) {
    errors.validity = 'Validity must be a positive integer (minutes)';
  }

  // Validate shortcode
  if (formData.shortcode && !isValidShortcode(formData.shortcode)) {
    errors.shortcode = 'Shortcode must be alphanumeric and 1-20 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Format date for display
export const formatDate = (dateString) => {
  try {
    const date = new Date(dateString);
    return date.toLocaleString();
  } catch {
    return 'Invalid date';
  }
};

// Format time remaining
export const getTimeRemaining = (expiryString) => {
  try {
    const expiry = new Date(expiryString);
    const now = new Date();
    const diff = expiry.getTime() - now.getTime();

    if (diff <= 0) {
      return 'Expired';
    }

    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) {
      return `${days} day${days > 1 ? 's' : ''} remaining`;
    } else if (hours > 0) {
      return `${hours} hour${hours > 1 ? 's' : ''} remaining`;
    } else {
      return `${minutes} minute${minutes > 1 ? 's' : ''} remaining`;
    }
  } catch {
    return 'Unknown';
  }
};

// Check if URL is expired
export const isExpired = (expiryString) => {
  try {
    const expiry = new Date(expiryString);
    const now = new Date();
    return now > expiry;
  } catch {
    return true;
  }
};
