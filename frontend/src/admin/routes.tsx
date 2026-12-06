import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../shared/hooks/useAuth';
import { LoadingSpinner } from '../shared/components/LoadingSpinner';
import { AdminLoginPage } from './pages/LoginPage';
import { AdminDashboardPage } from './pages/DashboardPage';
import { EquipmentListPage } from './pages/EquipmentListPage';
import { AddEquipmentPage } from './pages/AddEquipmentPage';
import { EditEquipmentPage } from './pages/EditEquipmentPage';
import { AdminEquipmentDetailsPage } from './pages/EquipmentDetailsPage';
import { QRCodeGeneratorPage } from './pages/QRCodeGeneratorPage';
import { ChecklistManagementPage } from './pages/ChecklistManagementPage';
import { CreateChecklistPage } from './pages/CreateChecklistPage';
import { InspectionRecordsPage } from './pages/InspectionRecordsPage';
import { AccessPassManagementPage } from './pages/AccessPassManagementPage';
import { MaintenanceReportsPage } from './pages/MaintenanceReportsPage';
import { OperatorManagementPage } from './pages/OperatorManagementPage';
import { AnalyticsPage } from './pages/AnalyticsPage';

const AdminProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <LoadingSpinner fullScreen message="Checking supervisor session..." />;
  if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPERVISOR')) {
    return <Navigate to="/admin/login" replace />;
  }
  return <>{children}</>;
};

export const AdminRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="login" element={<AdminLoginPage />} />
      <Route
        path="dashboard"
        element={
          <AdminProtectedRoute>
            <AdminDashboardPage />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="equipment"
        element={
          <AdminProtectedRoute>
            <EquipmentListPage />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="equipment/new"
        element={
          <AdminProtectedRoute>
            <AddEquipmentPage />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="equipment/:id"
        element={
          <AdminProtectedRoute>
            <AdminEquipmentDetailsPage />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="equipment/:id/edit"
        element={
          <AdminProtectedRoute>
            <EditEquipmentPage />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="qr-generator"
        element={
          <AdminProtectedRoute>
            <QRCodeGeneratorPage />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="checklists"
        element={
          <AdminProtectedRoute>
            <ChecklistManagementPage />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="checklists/new"
        element={
          <AdminProtectedRoute>
            <CreateChecklistPage />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="inspections"
        element={
          <AdminProtectedRoute>
            <InspectionRecordsPage />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="access-passes"
        element={
          <AdminProtectedRoute>
            <AccessPassManagementPage />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="maintenance"
        element={
          <AdminProtectedRoute>
            <MaintenanceReportsPage />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="operators"
        element={
          <AdminProtectedRoute>
            <OperatorManagementPage />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="analytics"
        element={
          <AdminProtectedRoute>
            <AnalyticsPage />
          </AdminProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="dashboard" replace />} />
    </Routes>
  );
};
