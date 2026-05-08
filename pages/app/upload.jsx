/**
 * Upload Page - Teacher content upload
 */

import { useRouter } from 'next/router';
import AppLayout from '../../src/components/layout/AppLayout';
import ContentUploadForm from '../../src/components/content/ContentUploadForm';
import { USER_ROLES } from '../../src/utils/constants';

export default function UploadPage() {
  const router = useRouter();

  const handleSuccess = () => {
    // Redirect to my content page after successful upload
    router.push('/app/my-content');
  };

  return (
    <AppLayout requiredRole={USER_ROLES.TEACHER}>
      <div className="w-full max-w-3xl mx-auto">
        <ContentUploadForm onSuccess={handleSuccess} />
      </div>
    </AppLayout>
  );
}
