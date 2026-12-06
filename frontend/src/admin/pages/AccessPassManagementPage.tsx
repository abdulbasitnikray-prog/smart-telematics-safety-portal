import React, { useEffect, useState, useCallback } from 'react';
import { Ban } from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout';
import { adminService } from '../services/admin.service';
import { AccessPass } from '../../shared/types';
import { Table, Column } from '../../shared/components/Table';
import { Badge, getStatusBadgeVariant } from '../../shared/components/Badge';
import { Button } from '../../shared/components/Button';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import { ErrorMessage } from '../../shared/components/ErrorMessage';
import { formatDateTime } from '../../shared/utils/format';
import { getErrorMessage } from '../../shared/services/api';

export const AccessPassManagementPage: React.FC = () => {
  const [passes, setPasses] = useState<AccessPass[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.listAccessPasses(statusFilter || undefined);
      setPasses(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRevoke = async (id: string, passCode: string) => {
    if (!window.confirm(`Revoke access pass ${passCode}?`)) return;
    try {
      await adminService.revokeAccessPass(id);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const columns: Column<AccessPass>[] = [
    {
      key: 'passCode',
      header: 'Pass Code',
      render: (row) => <span className="font-mono text-xs font-semibold text-blue-400">{row.passCode}</span>,
    },
    {
      key: 'equipment',
      header: 'Equipment',
      render: (row) => `${row.equipment?.name || '—'} (${row.equipment?.code || '—'})`,
    },
    {
      key: 'operator',
      header: 'Operator',
      render: (row) => `${row.operator?.name || '—'} (${row.operator?.employeeId || '—'})`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge variant={getStatusBadgeVariant(row.status)}>{row.status}</Badge>,
    },
    {
      key: 'expiresAt',
      header: 'Expires At',
      render: (row) => <span className="text-xs text-slate-400">{formatDateTime(row.expiresAt)}</span>,
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) =>
        row.status === 'ACTIVE' ? (
          <Button
            size="sm"
            variant="danger"
            leftIcon={<Ban className="h-3.5 w-3.5" />}
            onClick={() => handleRevoke(row.id, row.passCode)}
          >
            Revoke
          </Button>
        ) : (
          <span className="text-xs text-slate-500">—</span>
        ),
    },
  ];

  return (
    <AdminLayout title="Access Pass Management">
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-slate-400">
            Monitor active operator authorizations and revoke digital passes if safety conditions change.
          </p>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Passes</option>
            <option value="ACTIVE">Active</option>
            <option value="EXPIRED">Expired</option>
            <option value="REVOKED">Revoked</option>
          </select>
        </div>

        {loading && <LoadingSpinner message="Loading access passes..." />}
        {error && <ErrorMessage message={error} onRetry={load} />}
        {!loading && !error && (
          <Table
            columns={columns}
            data={passes}
            keyExtractor={(row) => row.id}
            emptyMessage="No access passes found."
          />
        )}
      </div>
    </AdminLayout>
  );
};
