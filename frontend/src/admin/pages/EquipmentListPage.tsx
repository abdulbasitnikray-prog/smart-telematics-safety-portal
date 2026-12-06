import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout';
import { useEquipment } from '../hooks/useEquipment';
import { EquipmentTable } from '../components/EquipmentTable';
import { Button } from '../../shared/components/Button';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import { ErrorMessage } from '../../shared/components/ErrorMessage';

export const EquipmentListPage: React.FC = () => {
  const navigate = useNavigate();
  const { equipment, statusFilter, setStatusFilter, search, setSearch, loading, error, refresh } =
    useEquipment();

  return (
    <AdminLayout title="Equipment Management">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative min-w-[240px] flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by code, name, location..."
                className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="OPERATIONAL">Operational</option>
              <option value="OUT_OF_SERVICE">Out of Service</option>
              <option value="UNDER_MAINTENANCE">Under Maintenance</option>
            </select>
          </div>

          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => navigate('/admin/equipment/new')}
          >
            Add Equipment
          </Button>
        </div>

        {loading && <LoadingSpinner message="Loading equipment registry..." />}
        {error && <ErrorMessage message={error} onRetry={refresh} />}
        {!loading && !error && <EquipmentTable data={equipment} />}
      </div>
    </AdminLayout>
  );
};
