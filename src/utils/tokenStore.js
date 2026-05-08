/**
 * Token Store - Manages JWT token persistence in localStorage
 * Handles SSR safety for Next.js
 */

const TOKEN_KEY = 'cbs_auth_token';

const TokenStore = {
  /**
   * Get the stored JWT token
   * @returns {string|null} The stored token or null
   */
  get: () => {
    if (typeof window === 'undefined') {
      return null;
    }
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch (error) {
      console.error('Error reading token from localStorage:', error);
      return null;
    }
  },

  /**
   * Store a JWT token
   * @param {string} token - The JWT token to store
   */
  set: (token) => {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch (error) {
      console.error('Error storing token in localStorage:', error);
    }
  },

  /**
   * Remove the stored JWT token
   */
  remove: () => {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch (error) {
      console.error('Error removing token from localStorage:', error);
    }
  },
};

export default TokenStore;
