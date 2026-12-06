import React from 'react';
import { AdminLayout } from '../layouts/AdminLayout';
import { useDashboard } from '../hooks/useDashboard';
import {
  EquipmentStatusChart,
  InspectionTrendsChart,
  PassFailBarChart,
  CommonProblemsChart,
} from '../components/Charts';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import { ErrorMessage } from '../../shared/components/ErrorMessage';

export const AnalyticsPage: React.FC = () => {
  const { stats, statusDist, trends, problems, loading, error, refresh } = useDashboard();

  return (
    <AdminLayout title="Compliance Analytics">
      {loading && <LoadingSpinner message="Loading analytics..." />}
      {error && <ErrorMessage message={error} onRetry={refresh} />}

      {!loading && stats && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <EquipmentStatusChart data={statusDist} />
          <InspectionTrendsChart data={trends} />
          <PassFailBarChart passed={stats.passedInspections} failed={stats.failedInspections} />
          <CommonProblemsChart data={problems} />
        </div>
      )}
    </AdminLayout>
  );
};
