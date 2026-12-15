import { AuthProvider } from '@/baglamlar/AuthContext';
import { LicenseGate } from '@/admin/ortak/LicenseGate';
import { RouterProvider } from 'react-router-dom';
import { siteRouter } from '@/router';

export function App() {
  return (
    <LicenseGate>
      <AuthProvider>
        <RouterProvider router={siteRouter} />
      </AuthProvider>
    </LicenseGate>
  );
}
