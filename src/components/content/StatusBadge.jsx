/**
 * StatusBadge Component - Display approval status
 */

import { APPROVAL_STATUS } from '../../utils/constants';

export default function StatusBadge({ status }) {
  const getStatusStyles = () => {
    switch (status) {
      case APPROVAL_STATUS.PENDING:
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case APPROVAL_STATUS.APPROVED:
        return 'bg-green-100 text-green-800 border-green-300';
      case APPROVAL_STATUS.REJECTED:
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case APPROVAL_STATUS.PENDING:
        return 'Pending';
      case APPROVAL_STATUS.APPROVED:
        return 'Approved';
      case APPROVAL_STATUS.REJECTED:
        return 'Rejected';
      default:
        return status;
    }
  };

  return (
    <span
      role="status"
      aria-label={`Approval status: ${getStatusText()}`}
      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusStyles()}`}
    >
      {getStatusText()}
    </span>
  );
}
