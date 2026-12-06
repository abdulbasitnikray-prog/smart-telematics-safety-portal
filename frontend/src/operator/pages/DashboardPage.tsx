import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QrCode, ShieldCheck, History, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { OperatorLayout } from '../layouts/OperatorLayout';
import { operatorService } from '../services/operator.service';
import { AccessPass, Equipment, Inspection } from '../../shared/types';
import { useAuth } from '../../shared/hooks/useAuth';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import { ErrorMessage } from '../../shared/components/ErrorMessage';
import { EquipmentCard } from '../components/EquipmentCard';
import { Badge, getStatusBadgeVariant } from '../../shared/components/Badge';
import { formatDateTime, getTimeRemaining } from '../../shared/utils/format';

export const OperatorDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [passes, setPasses] = useState<AccessPass[]>([]);
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      try {
        const [p, i, eq] = await Promise.all([
          operatorService.getOperatorAccessPasses(user.id),
          operatorService.getOperatorInspections(user.id),
          operatorService.listEquipment(),
        ]);
        setPasses(p.filter((x) => x.status === 'ACTIVE'));
        setInspections(i.slice(0, 3));
        setEquipment(eq.slice(0, 4));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  return (
    <OperatorLayout title="Operator Home">
      <div className="space-y-6">
        <button
          onClick={() => navigate('/operator/scan')}
          className="flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 p-5 text-left text-white shadow-xl shadow-emerald-950/50 transition active:scale-[0.99]"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
              Pre-Operation Check
            </p>
            <h2 className="mt-1 text-xl font-bold">Scan Equipment QR Code</h2>
            <p className="mt-1 text-xs text-emerald-100/90">
              Tap to open camera or enter machine code
            </p>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/15">
            <QrCode className="h-8 w-8" />
          </div>
        </button>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => navigate('/operator/history')}
            className="flex items-center gap-3 rounded-xl border border-slate-700/80 bg-slate-800/80 p-4 text-left hover:bg-slate-800"
          >
            <History className="h-6 w-6 text-blue-400" />
            <div>
              <p className="text-sm font-semibold text-white">My History</p>
              <p className="text-xs text-slate-400">Past inspections</p>
            </div>
          </button>
          <button
            onClick={() => navigate('/operator/report')}
            className="flex items-center gap-3 rounded-xl border border-slate-700/80 bg-slate-800/80 p-4 text-left hover:bg-slate-800"
          >
            <AlertTriangle className="h-6 w-6 text-amber-400" />
            <div>
              <p className="text-sm font-semibold text-white">Report Fault</p>
              <p className="text-xs text-slate-400">Log maintenance</p>
            </div>
          </button>
        </div>

        {loading && <LoadingSpinner message="Loading your safety overview..." />}
        {error && <ErrorMessage message={error} />}

        {!loading && passes.length > 0 && (
          <section className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-300">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Active Access Passes ({passes.length})
            </h3>
            {passes.map((pass) => (
              <div
                key={pass.id}
                onClick={() => navigate(`/operator/pass/${pass.id}`)}
                className="cursor-pointer rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-4 hover:bg-emerald-950/50"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-400">
                    {pass.passCode}
                  </span>
                  <Badge variant="green">ACTIVE</Badge>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-white">
                  {pass.equipment?.name} ({pass.equipment?.code})
                </p>
                <p className="mt-1 text-xs text-emerald-300/80">
                  {getTimeRemaining(pass.expiresAt)}
                </p>
              </div>
            ))}
          </section>
        )}

        {!loading && inspections.length > 0 && (
          <section className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
              Recent Inspections
            </h3>
            <div className="space-y-2.5">
              {inspections.map((insp) => (
                <div
                  key={insp.id}
                  onClick={() =>
                    insp.accessPass
                      ? navigate(`/operator/pass/${insp.accessPass.id}`)
                      : navigate('/operator/history')
                  }
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-700/70 bg-slate-800/70 p-3.5"
                >
                  <div className="flex items-center gap-3">
                    {insp.status === 'PASSED' ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-400" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-white">
                        {insp.equipment?.name || 'Equipment'}
                      </p>
                      <p className="text-xs text-slate-400">{formatDateTime(insp.startedAt)}</p>
                    </div>
                  </div>
                  <Badge variant={getStatusBadgeVariant(insp.status)}>{insp.status}</Badge>
                </div>
              ))}
            </div>
          </section>
        )}

        {!loading && equipment.length > 0 && (
          <section className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
              Facility Equipment
            </h3>
            <div className="space-y-2.5">
              {equipment.map((eq) => (
                <EquipmentCard
                  key={eq.id}
                  equipment={eq}
                  onClick={() => navigate(`/operator/equipment/${eq.code}`)}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </OperatorLayout>
  );
};
