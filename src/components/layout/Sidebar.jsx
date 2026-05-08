/**
 * Sidebar Component - Side navigation
 */

import Link from 'next/link';
import { useRouter } from 'next/router';
import useAuth from '../../hooks/useAuth';
import { USER_ROLES } from '../../utils/constants';

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const router = useRouter();

  const isActive = (path) => {
    return router.pathname === path;
  };

  const teacherLinks = [
    { href: '/app/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/app/upload', label: 'Upload Content', icon: '📤' },
    { href: '/app/my-content', label: 'My Content', icon: '📁' },
  ];

  const principalLinks = [
    { href: '/app/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/app/pending', label: 'Pending Approval', icon: '⏳' },
    { href: '/app/all-content', label: 'All Content', icon: '📚' },
  ];

  const links = user?.role === USER_ROLES.TEACHER ? teacherLinks : principalLinks;

  const navContent = (
    <nav className="p-4 space-y-2" aria-label="Main navigation">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={onClose}
          className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
            isActive(link.href)
              ? 'bg-primary text-white'
              : 'text-gray-700 hover:bg-gray-100'
          }`}
        >
          <span className="text-xl">{link.icon}</span>
          <span className="font-medium">{link.label}</span>
        </Link>
      ))}
    </nav>
  );

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-gray-600 bg-opacity-75 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Mobile drawer */}
      <aside
        aria-label="Mobile navigation"
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-lg border-r border-gray-200 transform transition-transform duration-200 ease-in-out md:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <span className="text-sm font-semibold text-gray-700">Navigation</span>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary"
            aria-label="Close navigation"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        {navContent}
      </aside>

      {/* Desktop sidebar */}
      <aside aria-label="Desktop navigation" className="hidden md:block w-64 bg-white shadow-sm border-r border-gray-200 min-h-screen flex-shrink-0">
        {navContent}
      </aside>
    </>
  );
}
