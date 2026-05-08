/**
 * Content Service - Handles content management API calls
 */

import apiClient from '../utils/apiClient';

const ContentService = {
  /**
   * Upload new content (multipart/form-data)
   * @param {FormData} formData - Form data containing content fields and file
   * @returns {Promise<Object>} Created content object
   */
  uploadContent: async (formData) => {
    try {
      const data = await apiClient.post('/content', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Fetch content uploaded by the authenticated teacher
   * @param {Object} params - Query parameters (page, limit, status, search)
   * @returns {Promise<{ items: Array, total: number, page: number, totalPages: number }>}
   */
  getMyContent: async (params = {}) => {
    try {
      const data = await apiClient.get('/content/mine', { params });
      return data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Fetch all content (principal view)
   * Supports filtering by status, search, pagination
   * @param {Object} params - Query parameters { status, search, page, limit }
   * @returns {Promise<{ items: Array, total: number, page: number, totalPages: number }>}
   */
  getAllContent: async (params = {}) => {
    try {
      const data = await apiClient.get('/content', { params });
      return data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Fetch approved content for a specific teacher (public view)
   * @param {string} teacherId - The teacher's ID
   * @returns {Promise<{ items: Array }>}
   */
  getLiveContent: async (teacherId) => {
    try {
      const data = await apiClient.get(`/content/live/${teacherId}`);
      return data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Fetch dashboard summary counts
   * @returns {Promise<{ total: number, pending: number, approved: number, rejected: number }>}
   */
  getDashboardSummary: async () => {
    try {
      const data = await apiClient.get('/content/summary');
      return data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get a single content item by ID
   * @param {string} contentId - The content ID
   * @returns {Promise<Object>} Content object
   */
  getContentById: async (contentId) => {
    try {
      const data = await apiClient.get(`/content/${contentId}`);
      return data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Update content item
   * @param {string} contentId - The content ID
   * @param {Object} updates - Fields to update
   * @returns {Promise<Object>} Updated content object
   */
  updateContent: async (contentId, updates) => {
    try {
      const data = await apiClient.patch(`/content/${contentId}`, updates);
      return data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Delete content item
   * @param {string} contentId - The content ID
   * @returns {Promise<Object>} Deletion confirmation
   */
  deleteContent: async (contentId) => {
    try {
      const data = await apiClient.delete(`/content/${contentId}`);
      return data;
    } catch (error) {
      throw error;
    }
  },
};

export default ContentService;
