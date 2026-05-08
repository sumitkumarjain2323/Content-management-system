/**
 * Pending Approval Page - Principal view of pending content
 */

import { useState } from 'react';
import AppLayout from '../../src/components/layout/AppLayout';
import ContentTable from '../../src/components/content/ContentTable';
import RejectModal from '../../src/components/approval/RejectModal';
import useContent from '../../src/hooks/useContent';
import useApproval from '../../src/hooks/useApproval';
import { USER_ROLES } from '../../src/utils/constants';

export default function PendingPage() {
  const [page, setPage] = useState(1);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedContentId, setSelectedContentId] = useState(null);

  const { items, isLoading, totalPages, refetch } = useContent({
    mode: 'all',
    status: 'pending',
    page,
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

  return (
    <AppLayout requiredRole={USER_ROLES.PRINCIPAL}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Pending Approval</h1>
          <p className="mt-2 text-gray-600">
            Review and approve or reject content submitted by teachers
          </p>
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
