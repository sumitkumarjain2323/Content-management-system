/**
 * ApproveButton Component - Approve content button
 */

import useApproval from '../../hooks/useApproval';

export default function ApproveButton({ contentId, onSuccess }) {
  const { approve, isLoading } = useApproval();

  const handleApprove = async () => {
    try {
      await approve(contentId);
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      // Error is already handled in useApproval hook
      console.error('Approve error:', error);
    }
  };

  return (
    <button
      onClick={handleApprove}
      disabled={isLoading}
      aria-disabled={isLoading}
      className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isLoading ? 'Approving...' : 'Approve'}
    </button>
  );
}
