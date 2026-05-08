/**
 * Dashboard Page - Role-aware dashboard
 */

import AppLayout from '../../src/components/layout/AppLayout';
import ContentCard from '../../src/components/content/ContentCard';
import SkeletonLoader from '../../src/components/common/SkeletonLoader';
import useContent from '../../src/hooks/useContent';
import useAuth from '../../src/hooks/useAuth';

export default function DashboardPage() {
  const { user } = useAuth();
  const { summary, isLoading } = useContent({ mode: 'summary' });

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Welcome back, {user?.name}! Here&apos;s an overview of your content.
          </p>
        </div>

        {isLoading ? (
          <section aria-label="Loading dashboard statistics" aria-busy="true">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <SkeletonLoader count={4} variant="card" />
            </div>
          </section>
        ) : (
          <section aria-label="Content statistics">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <ContentCard
              title="Total Content"
              count={summary?.total || 0}
              icon="📊"
              variant="primary"
            />
            <ContentCard
              title="Pending"
              count={summary?.pending || 0}
              icon="⏳"
              variant="warning"
            />
            <ContentCard
              title="Approved"
              count={summary?.approved || 0}
              icon="✅"
              variant="success"
            />
            <ContentCard
              title="Rejected"
              count={summary?.rejected || 0}
              icon="❌"
              variant="danger"
            />
          </div>
          </section>
        )}
      </div>
    </AppLayout>
  );
}
