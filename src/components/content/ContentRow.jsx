/**
 * ContentRow Component - Single content item row
 */

import { memo } from 'react';
import Image from 'next/image';
import StatusBadge from './StatusBadge';
import SchedulingBadge from './SchedulingBadge';
import { format } from 'date-fns';

function ContentRow({ item, onApprove, onReject, showUploader = false }) {
  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy HH:mm');
    } catch {
      return dateString;
    }
  };

  return (
    <article
      aria-label={`Content: ${item.title}`}
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start space-x-3 sm:space-x-4">
        {/* Image preview */}
        <div className="flex-shrink-0">
          {item.fileUrl ? (
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded overflow-hidden">
              <Image
                src={item.thumbnailUrl || item.fileUrl}
                alt={item.title}
                width={80}
                height={80}
                quality={75}
                className="object-cover w-full h-full"
                unoptimized={!item.thumbnailUrl && !item.fileUrl?.startsWith('https://')}
              />
            </div>
          ) : (
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-200 rounded flex items-center justify-center">
              <span className="text-gray-400 text-xs">No image</span>
            </div>
          )}
        </div>

        {/* Content details */}
        <div className="flex-1 min-w-0">
          {/* Title row + badges: stack on mobile, side-by-side on sm+ */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 truncate">
                {item.title}
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                <span className="font-medium">Subject:</span> {item.subject}
              </p>
              {item.description && (
                <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                  {item.description}
                </p>
              )}
              {showUploader && item.teacherName && (
                <p className="text-sm text-gray-600 mt-1">
                  <span className="font-medium">Uploaded by:</span> {item.teacherName}
                </p>
              )}
            </div>

            {/* Badges */}
            <div className="flex flex-row sm:flex-col items-start sm:items-end gap-2 sm:ml-4 flex-shrink-0">
              <StatusBadge status={item.approvalStatus} />
              <SchedulingBadge item={item} />
            </div>
          </div>

          {/* Schedule info */}
          <div className="mt-3 text-sm text-gray-600 space-y-1">
            <p>
              <span className="font-medium">Start:</span> {formatDate(item.startTime)}
            </p>
            <p>
              <span className="font-medium">End:</span> {formatDate(item.endTime)}
            </p>
            {item.rotationDuration && (
              <p>
                <span className="font-medium">Rotation:</span> {item.rotationDuration}s
              </p>
            )}
          </div>

          {/* Rejection reason */}
          {item.approvalStatus === 'rejected' && item.rejectionReason && (
            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded">
              <p className="text-sm font-medium text-red-800">Rejection Reason:</p>
              <p className="text-sm text-red-700 mt-1">{item.rejectionReason}</p>
            </div>
          )}

          {/* Action buttons */}
          {(onApprove || onReject) && item.approvalStatus === 'pending' && (
            <div className="mt-4 flex flex-wrap gap-2 sm:gap-3">
              {onApprove && (
                <button
                  onClick={() => onApprove(item.id)}
                  aria-label={`Approve "${item.title}"`}
                  className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  Approve
                </button>
              )}
              {onReject && (
                <button
                  onClick={() => onReject(item.id)}
                  aria-label={`Reject "${item.title}"`}
                  className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  Reject
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default memo(ContentRow);
