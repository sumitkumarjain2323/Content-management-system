/**
 * File Validator - Validates uploaded files for type and size
 */

import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE_BYTES } from './constants';

/**
 * Validate a File object for type and size constraints
 * @param {File} file - The file to validate
 * @returns {{ valid: boolean, error: string|null }} Validation result
 */
export function validateFile(file) {
  // Check if file exists
  if (!file) {
    return {
      valid: false,
      error: 'No file selected.',
    };
  }

  // Check MIME type
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Only JPG, PNG, and GIF files are allowed.',
    };
  }

  // Check file size
  if (file.size > MAX_FILE_SIZE_BYTES) {
    const maxSizeMB = MAX_FILE_SIZE_BYTES / (1024 * 1024);
    return {
      valid: false,
      error: `File size must not exceed ${maxSizeMB} MB.`,
    };
  }

  return {
    valid: true,
    error: null,
  };
}

const fileValidator = {
  validateFile,
};

export default fileValidator;
