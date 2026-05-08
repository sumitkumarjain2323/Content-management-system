/**
 * useScheduler Hook - Get scheduling status for content
 */

import { useCallback } from 'react';
import { getSchedulingStatus } from '../utils/scheduler';

/**
 * Hook to get scheduling status for content items
 * @returns {{ getStatus: Function }}
 */
export function useScheduler() {
  /**
   * Get the scheduling status for a content item
   * @param {Object} item - Content item with startTime and endTime
   * @returns {'Scheduled'|'Active'|'Expired'} The scheduling status
   */
  const getStatus = useCallback((item) => {
    return getSchedulingStatus(item);
  }, []);

  return {
    getStatus,
  };
}

export default useScheduler;
