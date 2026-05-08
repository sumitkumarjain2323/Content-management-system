/**
 * SkeletonLoader Component - Loading placeholder
 */

export default function SkeletonLoader({ count = 1, variant = 'row' }) {
  const skeletons = Array.from({ length: count }, (_, i) => i);

  const renderSkeleton = () => {
    switch (variant) {
      case 'card':
        return (
          <div className="bg-white rounded-lg shadow p-6 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2"></div>
          </div>
        );

      case 'row':
        return (
          <div className="bg-white rounded-lg shadow p-4 animate-pulse">
            <div className="flex items-center space-x-4">
              <div className="h-16 w-16 bg-gray-200 rounded"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        );

      case 'text':
        return (
          <div className="animate-pulse space-y-2">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        );

      default:
        return (
          <div className="h-12 bg-gray-200 rounded animate-pulse"></div>
        );
    }
  };

  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading content">
      {skeletons.map((index) => (
        <div key={index}>{renderSkeleton()}</div>
      ))}
    </div>
  );
}
