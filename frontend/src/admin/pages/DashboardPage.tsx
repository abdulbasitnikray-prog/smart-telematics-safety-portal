import React from 'react';
import {
  Cpu,
  CheckCircle2,
  AlertOctagon,
  Users,
  ClipboardCheck,
  XCircle,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout';
import { useDashboard } from '../hooks/useDashboard';
import { StatsCard } from '../components/StatsCard';
import {
  EquipmentStatusChart,
  InspectionTrendsChart,
  PassFailBarChart,
  CommonProblemsChart,
} from '../components/Charts';
import { InspectionTable } from '../components/InspectionTable';
import { Card } from '../../shared/components/Card';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import { ErrorMessage } from '../../shared/components/ErrorMessage';

export const AdminDashboardPage: React.FC = () => {
  const { stats, statusDist, trends, problems, recentInspections, loading, error, refresh } =
    useDashboard();

  return (
    <AdminLayout title="Dashboard Overview">
      {loading && <LoadingSpinner message="Loading live compliance metrics..." />}
      {error && <ErrorMessage message={error} onRetry={refresh} />}

      {!loading && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatsCard
              title="Total Equipment"
              value={stats.totalEquipment}
              subtitle={`${stats.underMaintenanceEquipment} under maintenance`}
              icon={<Cpu className="h-5 w-5" />}
              accent="blue"
            />
            <StatsCard
              title="Operational Equipment"
              value={stats.operationalEquipment}
              subtitle="Cleared for operation"
              icon={<CheckCircle2 className="h-5 w-5" />}
              accent="green"
            />
            <StatsCard
              title="Out-of-Service Equipment"
              value={stats.outOfServiceEquipment}
              subtitle="Locked due to safety faults"
              icon={<AlertOctagon className="h-5 w-5" />}
              accent="red"
            />
            <StatsCard
              title="Total Operators"
              value={stats.totalOperators}
              subtitle="Registered facility operators"
              icon={<Users className="h-5 w-5" />}
              accent="slate"
            />
            <StatsCard
              title="Today's Inspections"
              value={stats.todayInspections}
              subtitle={`${stats.totalInspections} total inspections`}
              icon={<ClipboardCheck className="h-5 w-5" />}
              accent="blue"
            />
            <StatsCard
              title="Failed Inspections"
              value={stats.failedInspections}
              subtitle={`${stats.passedInspections} passed`}
              icon={<XCircle className="h-5 w-5" />}
              accent="red"
            />
            <StatsCard
              title="Active Access Passes"
              value={stats.activeAccessPasses}
              subtitle="Currently valid passes"
              icon={<ShieldCheck className="h-5 w-5" />}
              accent="green"
            />
            <StatsCard
              title="Pending Maintenance"
              value={stats.pendingMaintenanceReports}
              subtitle="Open or in-progress issues"
              icon={<Wrench className="h-5 w-5" />}
              accent="amber"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <EquipmentStatusChart data={statusDist} />
            <InspectionTrendsChart data={trends} />
            <PassFailBarChart passed={stats.passedInspections} failed={stats.failedInspections} />
            <CommonProblemsChart data={problems} />
          </div>

          <Card title="Recent Safety Inspections" subtitle="Latest pre-operation checks across facility">
            <InspectionTable data={recentInspections} />
          </Card>
        </div>
      )}
    </AdminLayout>
  );
};
