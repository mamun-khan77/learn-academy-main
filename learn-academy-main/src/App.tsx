import { LanguageProvider } from '@/context/LanguageProvider';
import { ThemeProvider } from '@/context/ThemeProvider';
import { RouterProvider } from '@/context/RouterProvider';
import { AuthProvider } from '@/context/AuthProvider';
import { useRouter } from '@/hooks/useRouter';
import { HomePage } from '@/pages/HomePage';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminLoginPage } from '@/components/admin/AdminLoginPage';

function AppContent() {
  const { path } = useRouter();

  // Admin routing branch
  if (path.startsWith('/admin')) {
    if (path === '/admin/login' || path === '/admin/login/') {
      return <AdminLoginPage />;
    }
    return <AdminLayout />;
  }

  // Public LMS website branch
  return <HomePage />;
}

function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <RouterProvider>
          <AuthProvider>
            <AppContent />
          </AuthProvider>
        </RouterProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}

export default App;
