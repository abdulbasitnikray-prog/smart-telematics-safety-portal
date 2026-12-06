import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, AlertOctagon } from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout';
import { adminService } from '../services/admin.service';
import { Checklist } from '../../shared/types';
import { Card } from '../../shared/components/Card';
import { Button } from '../../shared/components/Button';
import { Badge } from '../../shared/components/Badge';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import { ErrorMessage } from '../../shared/components/ErrorMessage';
import { getErrorMessage } from '../../shared/services/api';

export const ChecklistManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminService.listChecklists();
      setChecklists(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete checklist "${name}"?`)) return;
    try {
      await adminService.deleteChecklist(id);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AdminLayout title="Checklist Management">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-400">
            Configure pre-operation safety inspection templates and critical failure rules.
          </p>
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => navigate('/admin/checklists/new')}
          >
            Create Checklist
          </Button>
        </div>

        {loading && <LoadingSpinner message="Loading checklists..." />}
        {error && <ErrorMessage message={error} onRetry={load} />}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {checklists.map((cl) => (
            <Card
              key={cl.id}
              title={cl.name}
              subtitle={`Category: ${cl.equipmentCategory} • ${cl.items?.length || 0} items`}
              action={
                <div className="flex items-center gap-2">
                  <Badge variant={cl.isActive ? 'green' : 'slate'}>
                    {cl.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                  <button
                    onClick={() => handleDelete(cl.id, cl.name)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-700 hover:text-red-400"
                    title="Delete checklist"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              }
            >
              {cl.description && <p className="mb-3 text-xs text-slate-400">{cl.description}</p>}
              <ul className="space-y-2">
                {cl.items?.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-2 rounded-lg border border-slate-700/60 bg-slate-900/60 px-3 py-2 text-xs"
                  >
                    <span className="text-slate-200">
                      <strong className="text-slate-400">#{item.orderIndex}</strong> {item.question}
                    </span>
                    {item.isCritical && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded bg-red-500/15 px-1.5 py-0.5 text-[10px] font-bold text-red-400">
                        <AlertOctagon className="h-3 w-3" />
                        CRITICAL
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};
