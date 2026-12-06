import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Save } from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout';
import { adminService } from '../services/admin.service';
import { Card } from '../../shared/components/Card';
import { Input } from '../../shared/components/Input';
import { Button } from '../../shared/components/Button';
import { ErrorMessage } from '../../shared/components/ErrorMessage';
import { getErrorMessage } from '../../shared/services/api';

interface DraftItem {
  question: string;
  isCritical: boolean;
  isRequired: boolean;
}

export const CreateChecklistPage: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [equipmentCategory, setEquipmentCategory] = useState('');
  const [description, setDescription] = useState('');
  const [items, setItems] = useState<DraftItem[]>([
    { question: 'Emergency stop button is accessible and functional?', isCritical: true, isRequired: true },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addItem = () => {
    setItems([...items, { question: '', isCritical: false, isRequired: true }]);
  };

  const removeItem = (idx: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== idx));
  };

  const updateItem = (idx: number, patch: Partial<DraftItem>) => {
    setItems(items.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await adminService.createChecklist({
        name,
        equipmentCategory,
        description: description || undefined,
        items: items.map((item, idx) => ({
          question: item.question,
          isCritical: item.isCritical,
          isRequired: item.isRequired,
          orderIndex: idx + 1,
        })),
      });
      navigate('/admin/checklists');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout title="Create Safety Checklist">
      <div className="mx-auto max-w-3xl space-y-5">
        <button
          onClick={() => navigate('/admin/checklists')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Checklists
        </button>

        <Card title="New Safety Checklist Template">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && <ErrorMessage message={error} />}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Checklist Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Overhead Crane Pre-Shift Check"
                required
              />
              <Input
                label="Equipment Category"
                value={equipmentCategory}
                onChange={(e) => setEquipmentCategory(e.target.value)}
                placeholder="e.g. Material Handling"
                required
              />
            </div>

            <Input
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of inspection scope"
            />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-white">Inspection Questions</h4>
                <Button type="button" size="sm" variant="secondary" leftIcon={<Plus className="h-4 w-4" />} onClick={addItem}>
                  Add Question
                </Button>
              </div>

              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400">Question #{idx + 1}</span>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        className="text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <Input
                    value={item.question}
                    onChange={(e) => updateItem(idx, { question: e.target.value })}
                    placeholder="Enter safety inspection question (min 5 characters)..."
                    required
                  />
                  <div className="flex flex-wrap gap-5 text-xs text-slate-300">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.isCritical}
                        onChange={(e) => updateItem(idx, { isCritical: e.target.checked })}
                        className="rounded border-slate-600 bg-slate-800 text-red-500"
                      />
                      <span>Critical Safety Check (failure locks equipment OUT_OF_SERVICE)</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.isRequired}
                        onChange={(e) => updateItem(idx, { isRequired: e.target.checked })}
                        className="rounded border-slate-600 bg-slate-800 text-blue-500"
                      />
                      <span>Required</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="ghost" onClick={() => navigate('/admin/checklists')}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={loading} leftIcon={<Save className="h-4 w-4" />}>
                Save Checklist
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AdminLayout>
  );
};
