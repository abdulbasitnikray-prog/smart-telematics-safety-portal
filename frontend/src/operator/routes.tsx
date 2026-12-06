import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../shared/hooks/useAuth';
import { LoadingSpinner } from '../shared/components/LoadingSpinner';
import { OperatorLoginPage } from './pages/LoginPage';
import { OperatorDashboardPage } from './pages/DashboardPage';
import { QRScannerPage } from './pages/QRScannerPage';
import { EquipmentDetailsPage } from './pages/EquipmentDetailsPage';
import { ChecklistPage } from './pages/ChecklistPage';
import { InspectionResultPage } from './pages/InspectionResultPage';
import { AccessPassPage } from './pages/AccessPassPage';
import { ReportProblemPage } from './pages/ReportProblemPage';
import { InspectionHistoryPage } from './pages/InspectionHistoryPage';

const OperatorProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <LoadingSpinner fullScreen message="Checking session..." />;
  if (!isAuthenticated) return <Navigate to="/operator/login" replace />;
  return <>{children}</>;
};

export const OperatorRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="login" element={<OperatorLoginPage />} />
      <Route
        path="dashboard"
        element={
          <OperatorProtectedRoute>
            <OperatorDashboardPage />
          </OperatorProtectedRoute>
        }
      />
      <Route
        path="scan"
        element={
          <OperatorProtectedRoute>
            <QRScannerPage />
          </OperatorProtectedRoute>
        }
      />
      <Route
        path="equipment/:code"
        element={
          <OperatorProtectedRoute>
            <EquipmentDetailsPage />
          </OperatorProtectedRoute>
        }
      />
      <Route
        path="checklist/:code"
        element={
          <OperatorProtectedRoute>
            <ChecklistPage />
          </OperatorProtectedRoute>
        }
      />
      <Route
        path="result"
        element={
          <OperatorProtectedRoute>
            <InspectionResultPage />
          </OperatorProtectedRoute>
        }
      />
      <Route
        path="pass/:id"
        element={
          <OperatorProtectedRoute>
            <AccessPassPage />
          </OperatorProtectedRoute>
        }
      />
      <Route
        path="report"
        element={
          <OperatorProtectedRoute>
            <ReportProblemPage />
          </OperatorProtectedRoute>
        }
      />
      <Route
        path="history"
        element={
          <OperatorProtectedRoute>
            <InspectionHistoryPage />
          </OperatorProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="dashboard" replace />} />
    </Routes>
  );
};
