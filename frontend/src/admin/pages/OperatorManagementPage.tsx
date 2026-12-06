import React, { useEffect, useState, useCallback } from 'react';
import { AdminLayout } from '../layouts/AdminLayout';
import { adminService } from '../services/admin.service';
import { User } from '../../shared/types';
import { Table, Column } from '../../shared/components/Table';
import { Badge } from '../../shared/components/Badge';
import { Button } from '../../shared/components/Button';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import { ErrorMessage } from '../../shared/components/ErrorMessage';
import { getErrorMessage } from '../../shared/services/api';

type UserWithCount = User & { _count?: { inspections: number; accessPasses: number } };

export const OperatorManagementPage: React.FC = () => {
  const [users, setUsers] = useState<UserWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.listUsers();
      setUsers(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggle = async (user: UserWithCount) => {
    try {
      await adminService.updateUserStatus(user.id, !user.isActive);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const columns: Column<UserWithCount>[] = [
    {
      key: 'employeeId',
      header: 'Employee ID',
      render: (row) => <span className="font-mono text-xs text-blue-400">{row.employeeId}</span>,
    },
    {
      key: 'name',
      header: 'Name',
      render: (row) => (
        <div>
          <p className="font-medium text-white">{row.name}</p>
          <p className="text-xs text-slate-400">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => (
        <Badge variant={row.role === 'OPERATOR' ? 'slate' : 'blue'}>{row.role}</Badge>
      ),
    },
    {
      key: 'inspections',
      header: 'Inspections',
      render: (row) => row._count?.inspections ?? 0,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'green' : 'red'}>
          {row.isActive ? 'Active' : 'Disabled'}
        </Badge>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) =>
        row.role === 'OPERATOR' ? (
          <Button
            size="sm"
            variant={row.isActive ? 'danger' : 'success'}
            onClick={() => handleToggle(row)}
          >
            {row.isActive ? 'Disable' : 'Activate'}
          </Button>
        ) : (
          <span className="text-xs text-slate-500">Protected</span>
        ),
    },
  ];

  return (
    <AdminLayout title="Operator & User Management">
      <div className="space-y-5">
        <p className="text-sm text-slate-400">
          View registered personnel, inspection activity counts, and manage operator access status.
        </p>

        {loading && <LoadingSpinner message="Loading personnel..." />}
        {error && <ErrorMessage message={error} onRetry={load} />}
        {!loading && !error && (
          <Table
            columns={columns}
            data={users}
            keyExtractor={(row) => row.id}
            emptyMessage="No users found."
          />
        )}
      </div>
    </AdminLayout>
  );
};
