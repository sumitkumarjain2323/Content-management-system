/**
 * App Component - Root application wrapper
 */

import { AuthProvider } from '../src/context/AuthContext';
import { ToastProvider } from '../src/context/ToastContext';
import ToastContainer from '../src/components/common/Toast';
import '../src/styles/globals.css';

export default function App({ Component, pageProps }) {
  return (
    <AuthProvider>
      <ToastProvider>
        <Component {...pageProps} />
        <ToastContainer />
      </ToastProvider>
    </AuthProvider>
  );
}
