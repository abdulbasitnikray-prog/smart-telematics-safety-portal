import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { OperatorLayout } from '../layouts/OperatorLayout';
import { operatorService } from '../services/operator.service';
import { Equipment, MaintenancePriority } from '../../shared/types';
import { Input } from '../../shared/components/Input';
import { Button } from '../../shared/components/Button';
import { ErrorMessage } from '../../shared/components/ErrorMessage';
import { getErrorMessage } from '../../shared/services/api';

export const ReportProblemPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [equipmentId, setEquipmentId] = useState(searchParams.get('equipmentId') || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<MaintenancePriority>('MEDIUM');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    operatorService
      .listEquipment()
      .then((list) => {
        setEquipmentList(list);
        if (!equipmentId && list.length > 0) {
          setEquipmentId(list[0].id);
        }
      })
      .catch(() => {});
  }, [equipmentId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await operatorService.reportProblem({
        equipmentId,
        title,
        description,
        priority,
      });
      setSubmitted(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <OperatorLayout title="Report Equipment Problem">
      {submitted ? (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/30 p-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
          <h2 className="mt-3 text-lg font-bold text-white">Maintenance Report Submitted</h2>
          <p className="mt-1 text-sm text-slate-300">
            Supervisors have been notified. Thank you for keeping the facility safe.
          </p>
          <Button
            variant="primary"
            className="mt-5 w-full"
            onClick={() => navigate('/operator/dashboard')}
          >
            Return to Home
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <ErrorMessage message={error} />}

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-200">Select Equipment</label>
            <select
              value={equipmentId}
              onChange={(e) => setEquipmentId(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
            >
              {equipmentList.map((eq) => (
                <option key={eq.id} value={eq.id}>
                  {eq.code} — {eq.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Problem Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Hydraulic leak near main cylinder"
            required
          />

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-200">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as MaintenancePriority)}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
            >
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
              <option value="CRITICAL">CRITICAL (Locks Equipment Out of Service)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-200">
              Detailed Description <span className="text-red-400">*</span>
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe symptoms, location on machine, and any safety hazards..."
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <Button
            type="submit"
            variant="warning"
            size="lg"
            className="w-full"
            isLoading={loading}
            leftIcon={<AlertTriangle className="h-5 w-5" />}
          >
            Submit Maintenance Report
          </Button>
        </form>
      )}
    </OperatorLayout>
  );
};
