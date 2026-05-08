/**
 * AppLayout Component - Main authenticated layout
 */

import { useState } from 'react';
import ProtectedRoute from '../auth/ProtectedRoute';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

export default function AppLayout({ children, requiredRole }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <ProtectedRoute requiredRole={requiredRole}>
      <div className="min-h-screen bg-gray-50">
        <Navbar onMenuToggle={() => setSidebarOpen((prev) => !prev)} />
        <div className="flex">
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
            <div className="max-w-7xl mx-auto">{children}</div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
