/**
 * SchedulingBadge Component - Display scheduling status
 */

import useScheduler from '../../hooks/useScheduler';
import { SCHEDULING_STATUS } from '../../utils/constants';

export default function SchedulingBadge({ item }) {
  const { getStatus } = useScheduler();
  const status = getStatus(item);

  const getStatusStyles = () => {
    switch (status) {
      case SCHEDULING_STATUS.SCHEDULED:
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case SCHEDULING_STATUS.ACTIVE:
        return 'bg-green-100 text-green-800 border-green-300';
      case SCHEDULING_STATUS.EXPIRED:
        return 'bg-gray-100 text-gray-800 border-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <span
      role="status"
      aria-label={`Scheduling status: ${status}`}
      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusStyles()}`}
    >
      {status}
    </span>
  );
}
