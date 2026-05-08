/**
 * ContentCard Component - Dashboard summary card
 */

export default function ContentCard({ title, count, icon, variant = 'default' }) {
  const variantStyles = {
    default: 'bg-white border-gray-200',
    primary: 'bg-blue-50 border-blue-200',
    success: 'bg-green-50 border-green-200',
    warning: 'bg-yellow-50 border-yellow-200',
    danger: 'bg-red-50 border-red-200',
  };

  const textStyles = {
    default: 'text-gray-900',
    primary: 'text-blue-900',
    success: 'text-green-900',
    warning: 'text-yellow-900',
    danger: 'text-red-900',
  };

  return (
    <article
      aria-label={`${title}: ${count !== undefined && count !== null ? count : '-'}`}
      className={`rounded-lg shadow-sm border-2 p-6 ${variantStyles[variant] || variantStyles.default}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className={`text-3xl font-bold ${textStyles[variant] || textStyles.default}`}>
            {count !== undefined && count !== null ? count : '-'}
          </p>
        </div>
        {icon && <div className="text-4xl opacity-50">{icon}</div>}
      </div>
    </article>
  );
}
