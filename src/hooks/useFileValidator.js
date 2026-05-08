/**
 * useFileValidator Hook - Validate files and manage preview
 */

import { useState, useCallback, useEffect } from 'react';
import { validateFile } from '../utils/fileValidator';

/**
 * Hook to validate files and manage file preview
 * @returns {{ validate: Function, preview: string|null, setFile: Function, clearFile: Function, error: string|null }}
 */
export function useFileValidator() {
  const [file, setFileState] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState(null);

  /**
   * Validate a file
   * @param {File} fileToValidate - The file to validate
   * @returns {{ valid: boolean, error: string|null }}
   */
  const validate = useCallback((fileToValidate) => {
    const result = validateFile(fileToValidate);
    setError(result.error);
    return result;
  }, []);

  /**
   * Set file and create preview
   * @param {File} newFile - The file to set
   */
  const setFile = useCallback(
    (newFile) => {
      // Clear previous preview
      if (preview) {
        URL.revokeObjectURL(preview);
      }

      if (!newFile) {
        setFileState(null);
        setPreview(null);
        setError(null);
        return;
      }

      // Validate the file
      const result = validate(newFile);

      if (result.valid) {
        setFileState(newFile);
        // Create preview URL
        const previewUrl = URL.createObjectURL(newFile);
        setPreview(previewUrl);
      } else {
        setFileState(null);
        setPreview(null);
      }
    },
    [preview, validate]
  );

  /**
   * Clear file and preview
   */
  const clearFile = useCallback(() => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setFileState(null);
    setPreview(null);
    setError(null);
  }, [preview]);

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  return {
    file,
    validate,
    preview,
    setFile,
    clearFile,
    error,
  };
}

export default useFileValidator;
