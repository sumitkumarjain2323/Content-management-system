/**
 * Approval Service - Handles content approval/rejection API calls
 */

import apiClient from '../utils/apiClient';

const ApprovalService = {
  /**
   * Approve a content item
   * @param {string} contentId - The content ID to approve
   * @returns {Promise<Object>} Updated content object
   */
  approve: async (contentId) => {
    try {
      const data = await apiClient.patch(`/content/${contentId}/approve`);
      return data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Reject a content item with a reason
   * @param {string} contentId - The content ID to reject
   * @param {string} reason - The rejection reason
   * @returns {Promise<Object>} Updated content object
   */
  reject: async (contentId, reason) => {
    try {
      const data = await apiClient.patch(`/content/${contentId}/reject`, {
        reason,
      });
      return data;
    } catch (error) {
      throw error;
    }
  },
};

export default ApprovalService;
