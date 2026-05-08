/**
 * All Content Page - Principal view of all content
 */

import { useState } from 'react';
import AppLayout from '../../src/components/layout/AppLayout';
import ContentTable from '../../src/components/content/ContentTable';
import RejectModal from '../../src/components/approval/RejectModal';
import useContent from '../../src/hooks/useContent';
import useApproval from '../../src/hooks/useApproval';
import { USER_ROLES, APPROVAL_STATUS } from '../../src/utils/constants';

export default function AllContentPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedContentId, setSelectedContentId] = useState(null);

  const { items, isLoading, totalPages, refetch } = useContent({
    mode: 'all',
    page,
    status,
    search,
  });

  const { approve } = useApproval();

  const handleApprove = async (contentId) => {
    try {
      await approve(contentId);
      refetch();
    } catch (error) {
      console.error('Approve error:', error);
    }
  };

  const handleReject = (contentId) => {
    setSelectedContentId(contentId);
    setRejectModalOpen(true);
  };

  const handleRejectConfirm = () => {
    refetch();
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  return (
    <AppLayout requiredRole={USER_ROLES.PRINCIPAL}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">All Content</h1>
          <p className="mt-2 text-gray-600">
            View and manage all uploaded content from teachers
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg shadow space-y-4 sm:space-y-0 sm:flex sm:flex-wrap sm:items-end sm:gap-4">
          {/* Status Filter */}
          <div className="w-full sm:flex-1 sm:min-w-[160px]">
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Status
            </label>
            <select
              id="status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
            >
              <option value="">All Status</option>
              <option value={APPROVAL_STATUS.PENDING}>Pending</option>
              <option value={APPROVAL_STATUS.APPROVED}>Approved</option>
              <option value={APPROVAL_STATUS.REJECTED}>Rejected</option>
            </select>
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className="w-full sm:flex-[2] flex gap-2 items-end">
            <div className="flex-1">
              <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
                Search
              </label>
              <input
                type="text"
                id="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by title or subject..."
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-md hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary whitespace-nowrap"
            >
              Search
            </button>
          </form>

          {/* Refresh Button */}
          <button
            onClick={refetch}
            aria-label="Refresh content list"
            className="w-full sm:w-auto px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
          >
            Refresh
          </button>
        </div>

        {/* Content Table */}
        <ContentTable
          items={items}
          isLoading={isLoading}
          showUploader={true}
          onApprove={handleApprove}
          onReject={handleReject}
          totalPages={totalPages}
          currentPage={page}
          onPageChange={setPage}
        />

        {/* Reject Modal */}
        <RejectModal
          isOpen={rejectModalOpen}
          contentId={selectedContentId}
          onConfirm={handleRejectConfirm}
          onClose={() => setRejectModalOpen(false)}
        />
      </div>
    </AppLayout>
  );
}
