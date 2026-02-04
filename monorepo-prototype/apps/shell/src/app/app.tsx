import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp, AppProvider } from '../contexts/AppContext';
import { Layout } from '../components/Layout';
import { Login } from '../pages/Login';
import { Dashboard } from '../pages/Dashboard';
import { Loading } from '@monorepo-prototype/design-system';

// Import domain apps - in a monorepo these are direct imports
import { App as OnboardApp } from '@monorepo-prototype/onboard';
import { App as CreateApp } from '@monorepo-prototype/create';
import { App as DeliveryApp } from '@monorepo-prototype/delivery';
import { App as ReportingApp } from '@monorepo-prototype/reporting';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useApp();

  if (isLoading) {
    return <Loading message="Loading..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function AppContent() {
  const { isAuthenticated } = useApp();

  return (
    <Layout>
      <Routes>
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
        />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Onboard Domain Routes */}
        <Route
          path="/onboard/*"
          element={
            <ProtectedRoute>
              <OnboardApp />
            </ProtectedRoute>
          }
        />

        {/* Create Domain Routes */}
        <Route
          path="/create/*"
          element={
            <ProtectedRoute>
              <CreateApp />
            </ProtectedRoute>
          }
        />

        {/* Delivery Domain Routes */}
        <Route
          path="/delivery/*"
          element={
            <ProtectedRoute>
              <DeliveryApp />
            </ProtectedRoute>
          }
        />

        {/* Reporting Domain Routes */}
        <Route
          path="/reporting/*"
          element={
            <ProtectedRoute>
              <ReportingApp />
            </ProtectedRoute>
          }
        />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
