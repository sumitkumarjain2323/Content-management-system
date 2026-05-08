/**
 * useContent Hook - Fetch and manage content data
 */

import { useState, useEffect, useCallback } from 'react';
import ContentService from '../services/content.service';

/**
 * Hook to fetch content based on mode
 * @param {Object} options - Fetch options
 * @param {'mine'|'all'|'live'|'summary'} options.mode - Fetch mode
 * @param {string} [options.teacherId] - Teacher ID (required for 'live' mode)
 * @param {number} [options.page=1] - Page number
 * @param {string} [options.status] - Filter by status
 * @param {string} [options.search] - Search query
 * @param {number} [options.limit=50] - Items per page
 * @returns {{ items: Array, isLoading: boolean, error: Error|null, totalPages: number, total: number, refetch: Function, summary: Object }}
 */
export function useContent(options = {}) {
  const {
    mode = 'all',
    teacherId,
    page = 1,
    status,
    search,
    limit = 50,
  } = options;

  const [state, setState] = useState({
    items: [],
    summary: null,
    isLoading: true,
    error: null,
    totalPages: 1,
    total: 0,
  });

  const fetchContent = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      let data;

      switch (mode) {
        case 'mine':
          data = await ContentService.getMyContent({ page, limit, status, search });
          break;

        case 'all':
          data = await ContentService.getAllContent({ page, limit, status, search });
          break;

        case 'live':
          if (!teacherId) {
            throw new Error('teacherId is required for live mode');
          }
          data = await ContentService.getLiveContent(teacherId);
          break;

        case 'summary':
          data = await ContentService.getDashboardSummary();
          setState({
            items: [],
            summary: data,
            isLoading: false,
            error: null,
            totalPages: 1,
            total: 0,
          });
          return;

        default:
          throw new Error(`Invalid mode: ${mode}`);
      }

      setState({
        items: data.items || data.content || [],
        summary: null,
        isLoading: false,
        error: null,
        totalPages: data.totalPages || 1,
        total: data.total || (data.items || data.content || []).length,
      });
    } catch (error) {
      console.error('Error fetching content:', error);
      setState({
        items: [],
        summary: null,
        isLoading: false,
        error,
        totalPages: 1,
        total: 0,
      });
    }
  }, [mode, teacherId, page, status, search, limit]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  return {
    ...state,
    refetch: fetchContent,
  };
}

export default useContent;
