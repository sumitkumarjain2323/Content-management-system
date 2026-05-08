/**
 * My Content Page - Teacher's content list
 */

import { useState } from 'react';
import AppLayout from '../../src/components/layout/AppLayout';
import ContentTable from '../../src/components/content/ContentTable';
import useContent from '../../src/hooks/useContent';
import { USER_ROLES } from '../../src/utils/constants';

export default function MyContentPage() {
  const [page, setPage] = useState(1);
  const { items, isLoading, totalPages, refetch } = useContent({
    mode: 'mine',
    page,
  });

  return (
    <AppLayout requiredRole={USER_ROLES.TEACHER}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">My Content</h1>
            <p className="mt-2 text-gray-600">
              View and manage all your uploaded content
            </p>
          </div>
          <button
            onClick={refetch}
            aria-label="Refresh content list"
            className="self-start sm:self-auto px-4 py-2 bg-primary text-white text-sm font-medium rounded-md hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          >
            Refresh
          </button>
        </div>

        <ContentTable
          items={items}
          isLoading={isLoading}
          showUploader={false}
          totalPages={totalPages}
          currentPage={page}
          onPageChange={setPage}
        />
      </div>
    </AppLayout>
  );
}
