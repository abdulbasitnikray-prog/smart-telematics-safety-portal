import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Send } from 'lucide-react';
import { OperatorLayout } from '../layouts/OperatorLayout';
import { operatorService } from '../services/operator.service';
import { Equipment } from '../../shared/types';
import { useChecklist } from '../hooks/useChecklist';
import { ChecklistItem } from '../components/ChecklistItem';
import { Button } from '../../shared/components/Button';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import { ErrorMessage } from '../../shared/components/ErrorMessage';
import { getErrorMessage } from '../../shared/services/api';

export const ChecklistPage: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const stateEquipment = (location.state as { equipment?: Equipment } | null)?.equipment;

  const [equipment, setEquipment] = useState<Equipment | null>(stateEquipment || null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(!stateEquipment);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code || stateEquipment) return;
    operatorService
      .getEquipmentByCode(code)
      .then(setEquipment)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [code, stateEquipment]);

  const items = equipment?.checklist?.items || [];
  const { answers, setAnswer, setRemarks, validateAll, toPayload } = useChecklist(items);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!equipment || !equipment.checklist) return;

    const validationError = validateAll();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const result = await operatorService.submitInspection({
        equipmentId: equipment.id,
        checklistId: equipment.checklist.id,
        responses: toPayload(),
        notes: notes.trim() || undefined,
      });
      navigate('/operator/result', { state: { result } });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <OperatorLayout title="Safety Checklist">
      {loading && <LoadingSpinner message="Loading checklist..." />}
      {!loading && error && !equipment && <ErrorMessage message={error} />}

      {equipment && equipment.checklist && (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="rounded-xl border border-slate-700/80 bg-slate-800/80 p-4">
            <p className="font-mono text-xs font-semibold text-blue-400">{equipment.code}</p>
            <h1 className="mt-1 text-lg font-bold text-white">{equipment.name}</h1>
            <p className="mt-0.5 text-xs text-slate-400">{equipment.checklist.name}</p>
          </div>

          {error && <ErrorMessage message={error} />}

          <div className="space-y-4">
            {items.map((item) => (
              <ChecklistItem
                key={item.id}
                item={item}
                answer={answers[item.id]?.answer || null}
                remarks={answers[item.id]?.remarks || ''}
                onAnswerChange={(ans) => setAnswer(item.id, ans)}
                onRemarksChange={(rem) => setRemarks(item.id, rem)}
              />
            ))}
          </div>

          <div className="rounded-xl border border-slate-700/80 bg-slate-800/70 p-4">
            <label className="block text-sm font-medium text-slate-200">
              Additional Inspection Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional overall observations..."
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <Button
            type="submit"
            variant="success"
            size="lg"
            className="w-full"
            isLoading={submitting}
            leftIcon={<Send className="h-5 w-5" />}
          >
            Submit Safety Inspection
          </Button>
        </form>
      )}
    </OperatorLayout>
  );
};
