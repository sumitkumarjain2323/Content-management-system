/**
 * EmptyState Component - Display when no data is available
 */

export default function EmptyState({ message = 'No data available', icon }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      {icon && <div className="mb-4 text-gray-400">{icon}</div>}
      <p className="text-gray-500 text-lg">{message}</p>
    </div>
  );
}
