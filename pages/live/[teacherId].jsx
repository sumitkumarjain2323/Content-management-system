/**
 * LiveBroadcastPage - Public page displaying active content for a specific teacher
 * No authentication required.
 */

import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Image from 'next/image';
import PublicLayout from '../../src/layouts/PublicLayout';
import SkeletonLoader from '../../src/components/common/SkeletonLoader';
import ContentService from '../../src/services/content.service';
import { useScheduler } from '../../src/hooks/useScheduler';
import { SCHEDULING_STATUS } from '../../src/utils/constants';

export default function LiveBroadcastPage() {
  const router = useRouter();
  const { teacherId } = router.query;

  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const { getStatus } = useScheduler();

  useEffect(() => {
    // Wait until the router is ready and teacherId is available
    if (!router.isReady || !teacherId) return;

    let cancelled = false;

    async function fetchContent() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await ContentService.getLiveContent(teacherId);
        if (!cancelled) {
          // data may be an array directly or wrapped in { items: [] }
          const rawItems = Array.isArray(data) ? data : data?.items ?? [];
          setItems(rawItems);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.message ?? 'Failed to load content.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchContent();

    return () => {
      cancelled = true;
    };
  }, [router.isReady, teacherId]);

  // Filter to only active items
  const activeItems = items.filter(
    (item) => getStatus(item) === SCHEDULING_STATUS.ACTIVE
  );

  return (
    <PublicLayout>
      <section className="space-y-6" aria-label="Live broadcast content">
        <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">Live Broadcast</h2>

        {isLoading ? (
          <SkeletonLoader count={3} variant="row" />
        ) : error ? (
          <p className="text-center text-red-500" role="alert">{error}</p>
        ) : activeItems.length === 0 ? (
          <p className="text-center text-gray-500 py-12">No content available</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeItems.map((item) => (
              <article
                key={item.id}
                aria-label={`Content: ${item.title}`}
                className="bg-white rounded-lg shadow overflow-hidden"
              >
                {/* Optimized image */}
                <div className="relative w-full h-48">
                  <Image
                    src={item.fileUrl}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                    priority={false}
                  />
                </div>

                {/* Content metadata */}
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-900 truncate">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">{item.subject}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  );
}
