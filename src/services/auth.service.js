/**
 * Authentication Service - Handles authentication API calls
 */

import apiClient from '../utils/apiClient';
import TokenStore from '../utils/tokenStore';

const AuthService = {
  /**
   * Exchange credentials for a JWT token
   * @param {{ email: string, password: string }} credentials
   * @returns {Promise<{ user: Object, token: string }>}
   */
  login: async (credentials) => {
    try {
      const data = await apiClient.post('/auth/login', credentials);
      
      // Store the token
      if (data.token) {
        TokenStore.set(data.token);
      }
      
      return data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Remove the JWT token and clear local auth state
   */
  logout: () => {
    TokenStore.remove();
  },

  /**
   * Fetch the currently authenticated user profile
   * @returns {Promise<Object>} User object
   */
  getProfile: async () => {
    try {
      const data = await apiClient.get('/auth/me');
      return data.user || data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Register a new user (if needed)
   * @param {{ email: string, password: string, name: string, role: string }} userData
   * @returns {Promise<{ user: Object, token: string }>}
   */
  register: async (userData) => {
    try {
      const data = await apiClient.post('/auth/register', userData);
      
      // Store the token
      if (data.token) {
        TokenStore.set(data.token);
      }
      
      return data;
    } catch (error) {
      throw error;
    }
  },
};

export default AuthService;
