/**
 * Navbar Component - Top navigation bar
 */

import { useRouter } from 'next/router';
import useAuth from '../../hooks/useAuth';

export default function Navbar({ onMenuToggle }) {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10" aria-label="Top navigation">
      <div className="max-w-full px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left: hamburger (mobile) + logo */}
          <div className="flex items-center space-x-3">
            {/* Hamburger button — only visible on mobile */}
            <button
              onClick={onMenuToggle}
              className="md:hidden p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary"
              aria-label="Open navigation menu"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <h1 className="text-base sm:text-xl font-bold text-primary truncate max-w-[160px] sm:max-w-none">
              Content Broadcasting System
            </h1>
          </div>

          {/* Right: user info + logout */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            {user && (
              <>
                <div className="hidden sm:block text-sm text-right">
                  <p className="font-medium text-gray-900 truncate max-w-[120px] lg:max-w-none">{user.name}</p>
                  <p className="text-gray-500 capitalize">{user.role}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center px-3 py-1.5 sm:px-4 sm:py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary whitespace-nowrap"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
