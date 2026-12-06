import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout';
import { adminService } from '../services/admin.service';
import { Checklist } from '../../shared/types';
import { Card } from '../../shared/components/Card';
import { Input } from '../../shared/components/Input';
import { Button } from '../../shared/components/Button';
import { ErrorMessage } from '../../shared/components/ErrorMessage';
import { getErrorMessage } from '../../shared/services/api';

export const AddEquipmentPage: React.FC = () => {
  const navigate = useNavigate();
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [form, setForm] = useState({
    name: '',
    code: '',
    category: '',
    location: '',
    manufacturer: '',
    model: '',
    serialNumber: '',
    checklistId: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminService.listChecklists().then(setChecklists).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const created = await adminService.createEquipment({
        ...form,
        checklistId: form.checklistId || undefined,
        description: form.description || undefined,
      });
      navigate(`/admin/equipment/${created.id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout title="Register Equipment">
      <div className="mx-auto max-w-2xl space-y-5">
        <button
          onClick={() => navigate('/admin/equipment')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Equipment
        </button>

        <Card title="New Industrial Equipment" subtitle="Assign unique code and safety checklist">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <ErrorMessage message={error} />}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Equipment Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. CNC Milling Machine"
                required
              />
              <Input
                label="Unique Code"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="e.g. CNC-008"
                required
              />
              <Input
                label="Category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="e.g. Machining"
                required
              />
              <Input
                label="Location"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Workshop Bay A"
                required
              />
              <Input
                label="Manufacturer"
                value={form.manufacturer}
                onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
                placeholder="e.g. Haas Automation"
                required
              />
              <Input
                label="Model"
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                placeholder="e.g. VF-2SS"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Serial Number"
                value={form.serialNumber}
                onChange={(e) => setForm({ ...form, serialNumber: e.target.value })}
                placeholder="e.g. SN-HAAS-008"
                required
              />
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-200">
                  Safety Checklist
                </label>
                <select
                  value={form.checklistId}
                  onChange={(e) => setForm({ ...form, checklistId: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                  <option value="">-- Select Checklist --</option>
                  {checklists.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.equipmentCategory})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-200">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Optional operational details..."
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" onClick={() => navigate('/admin/equipment')}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={loading} leftIcon={<Save className="h-4 w-4" />}>
                Register Equipment
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AdminLayout>
  );
};
