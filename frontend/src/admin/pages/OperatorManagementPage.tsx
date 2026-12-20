import React, { useEffect, useState, useCallback } from 'react';
import { UserPlus } from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout';
import { adminService } from '../services/admin.service';
import { Role, User } from '../../shared/types';
import { Table, Column } from '../../shared/components/Table';
import { Badge } from '../../shared/components/Badge';
import { Button } from '../../shared/components/Button';
import { Input } from '../../shared/components/Input';
import { Modal } from '../../shared/components/Modal';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import { ErrorMessage } from '../../shared/components/ErrorMessage';
import { getErrorMessage } from '../../shared/services/api';
import { useAuth } from '../../shared/hooks/useAuth';

type UserWithCount = User & { _count?: { inspections: number; accessPasses: number } };

interface NewUserForm {
  name: string;
  email: string;
  password: string;
  employeeId: string;
  role: Role;
}

const emptyNewUser: NewUserForm = {
  name: '',
  email: '',
  password: '',
  employeeId: '',
  role: 'OPERATOR',
};

export const OperatorManagementPage: React.FC = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState<UserWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newUser, setNewUser] = useState<NewUserForm>(emptyNewUser);
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [createdMessage, setCreatedMessage] = useState<string | null>(null);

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

  const handleCreateUser = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreateError(null);
    setCreating(true);
    try {
      await adminService.createUser(newUser);
      setCreatedMessage(`${newUser.role} account created for ${newUser.email}.`);
      setNewUser(emptyNewUser);
      setCreateModalOpen(false);
      await load();
    } catch (err) {
      setCreateError(getErrorMessage(err));
    } finally {
      setCreating(false);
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-400">
            View registered personnel, inspection activity counts, and manage operator access status.
          </p>
          {user?.role === 'ADMIN' && (
            <Button
              onClick={() => {
                setCreateError(null);
                setCreateModalOpen(true);
              }}
              leftIcon={<UserPlus className="h-4 w-4" />}
            >
              Create user
            </Button>
          )}
        </div>

        {createdMessage && (
          <p role="status" className="text-sm font-medium text-emerald-400">
            {createdMessage}
          </p>
        )}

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
      <Modal isOpen={createModalOpen} onClose={() => setCreateModalOpen(false)} title="Create user account">
        <form onSubmit={handleCreateUser} className="space-y-4">
          {createError && <ErrorMessage message={createError} />}
          <Input
            label="Full name"
            name="name"
            value={newUser.name}
            onChange={(event) => setNewUser({ ...newUser, name: event.target.value })}
            autoComplete="name"
            required
          />
          <Input
            label="Email"
            name="email"
            type="email"
            value={newUser.email}
            onChange={(event) => setNewUser({ ...newUser, email: event.target.value })}
            autoComplete="email"
            required
          />
          <Input
            label="Employee ID"
            name="employeeId"
            value={newUser.employeeId}
            onChange={(event) => setNewUser({ ...newUser, employeeId: event.target.value })}
            required
          />
          <label className="block space-y-1.5 text-sm font-medium text-slate-200">
            Role
            <select
              name="role"
              value={newUser.role}
              onChange={(event) => {
                const role = event.target.value;
                if (role === 'ADMIN' || role === 'SUPERVISOR' || role === 'OPERATOR') {
                  setNewUser({ ...newUser, role });
                }
              }}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
            >
              <option value="OPERATOR">Operator</option>
              <option value="SUPERVISOR">Supervisor</option>
              <option value="ADMIN">Admin</option>
            </select>
          </label>
          <Input
            label="Temporary password"
            name="password"
            type="password"
            value={newUser.password}
            onChange={(event) => setNewUser({ ...newUser, password: event.target.value })}
            autoComplete="new-password"
            helperText="Use at least 12 characters with uppercase, lowercase, and a number."
            minLength={12}
            required
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={creating}>
              Create account
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
};
