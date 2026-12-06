import React, { useEffect, useState, useCallback } from 'react';
import { Wrench, CheckCircle2 } from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout';
import { adminService } from '../services/admin.service';
import { MaintenanceReport } from '../../shared/types';
import { Card } from '../../shared/components/Card';
import { Badge, getStatusBadgeVariant } from '../../shared/components/Badge';
import { Button } from '../../shared/components/Button';
import { Modal } from '../../shared/components/Modal';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import { ErrorMessage } from '../../shared/components/ErrorMessage';
import { formatDateTime, formatStatusLabel } from '../../shared/utils/format';
import { getErrorMessage } from '../../shared/services/api';

export const MaintenanceReportsPage: React.FC = () => {
  const [reports, setReports] = useState<MaintenanceReport[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resolvingReport, setResolvingReport] = useState<MaintenanceReport | null>(null);
  const [resolutionText, setResolutionText] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.listMaintenanceReports(statusFilter || undefined);
      setReports(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleMarkInProgress = async (id: string) => {
    try {
      await adminService.updateMaintenanceReport(id, { status: 'IN_PROGRESS' });
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingReport) return;
    setSaving(true);
    try {
      await adminService.updateMaintenanceReport(resolvingReport.id, {
        status: 'RESOLVED',
        resolution: resolutionText,
      });
      setResolvingReport(null);
      setResolutionText('');
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Maintenance Reports">
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-slate-400">
            Track equipment fault reports and restore cleared machines to OPERATIONAL status.
          </p>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Reports</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>

        {loading && <LoadingSpinner message="Loading maintenance reports..." />}
        {error && <ErrorMessage message={error} onRetry={load} />}

        <div className="space-y-4">
          {reports.map((rep) => (
            <Card
              key={rep.id}
              title={rep.title}
              subtitle={`${rep.equipment?.name} (${rep.equipment?.code}) • Reported by ${rep.reportedBy?.name} on ${formatDateTime(rep.createdAt)}`}
              action={
                <div className="flex items-center gap-2">
                  <Badge variant={getStatusBadgeVariant(rep.priority)}>{rep.priority}</Badge>
                  <Badge variant={getStatusBadgeVariant(rep.status)}>
                    {formatStatusLabel(rep.status)}
                  </Badge>
                </div>
              }
            >
              <p className="text-sm text-slate-300">{rep.description}</p>
              {rep.resolution && (
                <div className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-950/30 p-3 text-xs text-emerald-200">
                  <strong>Resolution:</strong> {rep.resolution}
                </div>
              )}

              {rep.status !== 'RESOLVED' && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {rep.status === 'OPEN' && (
                    <Button
                      size="sm"
                      variant="warning"
                      leftIcon={<Wrench className="h-4 w-4" />}
                      onClick={() => handleMarkInProgress(rep.id)}
                    >
                      Start Maintenance
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="success"
                    leftIcon={<CheckCircle2 className="h-4 w-4" />}
                    onClick={() => setResolvingReport(rep)}
                  >
                    Resolve & Restore Equipment
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>

        <Modal
          isOpen={!!resolvingReport}
          onClose={() => setResolvingReport(null)}
          title="Resolve Maintenance Issue"
        >
          <form onSubmit={handleResolveSubmit} className="space-y-4">
            <p className="text-sm text-slate-300">
              Resolving <strong>{resolvingReport?.title}</strong> will return{' '}
              <strong>{resolvingReport?.equipment?.name}</strong> to{' '}
              <span className="text-emerald-400">OPERATIONAL</span> status.
            </p>
            <div>
              <label className="block text-sm font-medium text-slate-200">
                Resolution Notes
              </label>
              <textarea
                rows={3}
                required
                value={resolutionText}
                onChange={(e) => setResolutionText(e.target.value)}
                placeholder="Describe repair/inspection actions taken..."
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setResolvingReport(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="success" isLoading={saving}>
                Confirm Resolution
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AdminLayout>
  );
};
