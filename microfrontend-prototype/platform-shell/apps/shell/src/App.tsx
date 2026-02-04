import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from './contexts/AppContext';
import { Layout } from './components/Layout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Loading } from '@edtech/design-system';

// Lazy load remote MFEs
const OnboardApp = lazy(() => import('onboard/App'));
const CreateApp = lazy(() => import('create/App'));
const DeliveryApp = lazy(() => import('delivery/App'));
const ReportingApp = lazy(() => import('reporting/App'));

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

function MFEWrapper({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <ErrorBoundary name={name}>
      <Suspense fallback={<Loading message={`Loading ${name}...`} />}>
        {children}
      </Suspense>
    </ErrorBoundary>
  );
}

export default function App() {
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

        {/* Onboard MFE Routes */}
        <Route
          path="/onboard/*"
          element={
            <ProtectedRoute>
              <MFEWrapper name="Onboard">
                <OnboardApp />
              </MFEWrapper>
            </ProtectedRoute>
          }
        />

        {/* Create MFE Routes */}
        <Route
          path="/create/*"
          element={
            <ProtectedRoute>
              <MFEWrapper name="Create">
                <CreateApp />
              </MFEWrapper>
            </ProtectedRoute>
          }
        />

        {/* Delivery MFE Routes */}
        <Route
          path="/delivery/*"
          element={
            <ProtectedRoute>
              <MFEWrapper name="Delivery">
                <DeliveryApp />
              </MFEWrapper>
            </ProtectedRoute>
          }
        />

        {/* Reporting MFE Routes */}
        <Route
          path="/reporting/*"
          element={
            <ProtectedRoute>
              <MFEWrapper name="Reporting">
                <ReportingApp />
              </MFEWrapper>
            </ProtectedRoute>
          }
        />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
