/**
 * useApproval Hook - Handle content approval and rejection
 */

import { useState, useCallback } from 'react';
import ApprovalService from '../services/approval.service';
import useToast from './useToast';

/**
 * Hook to handle content approval and rejection
 * @returns {{ approve: Function, reject: Function, isLoading: boolean }}
 */
export function useApproval() {
  const [isLoading, setIsLoading] = useState(false);
  const { showToast } = useToast();

  /**
   * Approve a content item
   * @param {string} contentId - The content ID to approve
   * @returns {Promise<Object>} Updated content object
   */
  const approve = useCallback(
    async (contentId) => {
      setIsLoading(true);
      try {
        const data = await ApprovalService.approve(contentId);
        showToast('Content approved successfully', 'success');
        return data;
      } catch (error) {
        console.error('Error approving content:', error);
        showToast(error.message || 'Failed to approve content', 'error');
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [showToast]
  );

  /**
   * Reject a content item with a reason
   * @param {string} contentId - The content ID to reject
   * @param {string} reason - The rejection reason
   * @returns {Promise<Object>} Updated content object
   */
  const reject = useCallback(
    async (contentId, reason) => {
      if (!reason || reason.trim() === '') {
        const error = new Error('Rejection reason is required');
        showToast(error.message, 'error');
        throw error;
      }

      setIsLoading(true);
      try {
        const data = await ApprovalService.reject(contentId, reason);
        showToast('Content rejected successfully', 'success');
        return data;
      } catch (error) {
        console.error('Error rejecting content:', error);
        showToast(error.message || 'Failed to reject content', 'error');
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [showToast]
  );

  return {
    approve,
    reject,
    isLoading,
  };
}

export default useApproval;
