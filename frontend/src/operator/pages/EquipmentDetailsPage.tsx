import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ClipboardCheck, AlertTriangle, Ban, ArrowLeft } from 'lucide-react';
import { OperatorLayout } from '../layouts/OperatorLayout';
import { operatorService } from '../services/operator.service';
import { Equipment } from '../../shared/types';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import { ErrorMessage } from '../../shared/components/ErrorMessage';
import { Badge, getStatusBadgeVariant } from '../../shared/components/Badge';
import { Button } from '../../shared/components/Button';
import { formatStatusLabel } from '../../shared/utils/format';
import { getErrorMessage } from '../../shared/services/api';

export const EquipmentDetailsPage: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const stateEquipment = (location.state as { equipment?: Equipment } | null)?.equipment;

  const [equipment, setEquipment] = useState<Equipment | null>(stateEquipment || null);
  const [loading, setLoading] = useState(!stateEquipment);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code || stateEquipment) return;
    const load = async () => {
      setLoading(true);
      try {
        const data = await operatorService.getEquipmentByCode(code);
        setEquipment(data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [code, stateEquipment]);

  return (
    <OperatorLayout title="Equipment Details">
      <div className="space-y-5">
        <button
          onClick={() => navigate('/operator/scan')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Scanner
        </button>

        {loading && <LoadingSpinner message="Fetching equipment details..." />}
        {error && <ErrorMessage message={error} />}

        {equipment && (
          <>
            <div className="rounded-2xl border border-slate-700/80 bg-slate-800/80 p-5">
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-slate-900 px-2.5 py-1 font-mono text-xs font-bold text-blue-400">
                  {equipment.code}
                </span>
                <Badge variant={getStatusBadgeVariant(equipment.status)}>
                  {formatStatusLabel(equipment.status)}
                </Badge>
              </div>

              <h1 className="mt-3 text-xl font-bold text-white">{equipment.name}</h1>
              {equipment.description && (
                <p className="mt-1.5 text-sm text-slate-400">{equipment.description}</p>
              )}

              <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-slate-700/70 bg-slate-900/70 p-4 text-xs">
                <div>
                  <dt className="text-slate-500">Category</dt>
                  <dd className="mt-0.5 font-medium text-slate-200">{equipment.category}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Location</dt>
                  <dd className="mt-0.5 font-medium text-slate-200">{equipment.location}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Manufacturer</dt>
                  <dd className="mt-0.5 font-medium text-slate-200">{equipment.manufacturer}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Model / Serial</dt>
                  <dd className="mt-0.5 font-medium text-slate-200">
                    {equipment.model} • {equipment.serialNumber}
                  </dd>
                </div>
              </dl>
            </div>

            {equipment.status !== 'OPERATIONAL' ? (
              <div className="rounded-2xl border border-red-500/50 bg-red-950/40 p-5 text-red-200">
                <div className="flex items-center gap-2.5">
                  <Ban className="h-6 w-6 shrink-0 text-red-400" />
                  <h2 className="text-base font-bold text-red-300">
                    Equipment {formatStatusLabel(equipment.status)}
                  </h2>
                </div>
                <p className="mt-2 text-sm">
                  This equipment is locked and cannot be operated or issued a digital access pass.
                  Please contact a supervisor or submit a maintenance report.
                </p>
                <Button
                  variant="warning"
                  size="lg"
                  className="mt-4 w-full"
                  leftIcon={<AlertTriangle className="h-5 w-5" />}
                  onClick={() => navigate(`/operator/report?equipmentId=${equipment.id}`)}
                >
                  Report Maintenance Issue
                </Button>
              </div>
            ) : !equipment.checklist ? (
              <ErrorMessage message="No safety checklist is assigned to this equipment. Contact your supervisor." />
            ) : (
              <div className="space-y-3">
                <Button
                  variant="success"
                  size="lg"
                  className="w-full"
                  leftIcon={<ClipboardCheck className="h-5 w-5" />}
                  onClick={() =>
                    navigate(`/operator/checklist/${equipment.code}`, { state: { equipment } })
                  }
                >
                  Start Safety Checklist ({equipment.checklist.items?.length || 0} items)
                </Button>
                <Button
                  variant="ghost"
                  size="md"
                  className="w-full"
                  leftIcon={<AlertTriangle className="h-4 w-4" />}
                  onClick={() => navigate(`/operator/report?equipmentId=${equipment.id}`)}
                >
                  Report a Problem
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </OperatorLayout>
  );
};
