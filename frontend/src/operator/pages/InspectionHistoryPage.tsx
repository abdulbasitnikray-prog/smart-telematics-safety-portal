import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import { OperatorLayout } from '../layouts/OperatorLayout';
import { operatorService } from '../services/operator.service';
import { Inspection } from '../../shared/types';
import { useAuth } from '../../shared/hooks/useAuth';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import { ErrorMessage } from '../../shared/components/ErrorMessage';
import { EmptyState } from '../../shared/components/EmptyState';
import { Badge, getStatusBadgeVariant } from '../../shared/components/Badge';
import { formatDateTime } from '../../shared/utils/format';
import { getErrorMessage } from '../../shared/services/api';

export const InspectionHistoryPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    operatorService
      .getOperatorInspections(user.id)
      .then(setInspections)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <OperatorLayout title="Inspection History">
      <div className="space-y-4">
        {loading && <LoadingSpinner message="Loading inspection history..." />}
        {error && <ErrorMessage message={error} />}

        {!loading && !error && inspections.length === 0 && (
          <EmptyState
            title="No inspections yet"
            description="Scan a machine QR code to perform your first safety inspection."
          />
        )}

        {inspections.map((insp) => (
          <div
            key={insp.id}
            className="rounded-xl border border-slate-700/80 bg-slate-800/80 p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {insp.status === 'PASSED' ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-400" />
                )}
                <div>
                  <p className="text-sm font-semibold text-white">
                    {insp.equipment?.name || 'Equipment'}
                  </p>
                  <p className="font-mono text-xs text-blue-400">{insp.equipment?.code}</p>
                </div>
              </div>
              <Badge variant={getStatusBadgeVariant(insp.status)}>{insp.status}</Badge>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
              <span>{formatDateTime(insp.startedAt)}</span>
              {insp.accessPass && (
                <button
                  onClick={() => navigate(`/operator/pass/${insp.accessPass!.id}`)}
                  className="inline-flex items-center gap-1 font-medium text-emerald-400 hover:underline"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  View Pass ({insp.accessPass.status})
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </OperatorLayout>
  );
};
