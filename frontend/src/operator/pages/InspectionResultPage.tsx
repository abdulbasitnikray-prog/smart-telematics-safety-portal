import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, AlertTriangle, Home } from 'lucide-react';
import { OperatorLayout } from '../layouts/OperatorLayout';
import { InspectionSubmissionResult } from '../types';
import { AccessPassCard } from '../components/AccessPassCard';
import { Button } from '../../shared/components/Button';
import { EmptyState } from '../../shared/components/EmptyState';

export const InspectionResultPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const result = (location.state as { result?: InspectionSubmissionResult } | null)?.result;

  if (!result) {
    return (
      <OperatorLayout title="Inspection Result">
        <EmptyState
          title="No inspection result found"
          description="Start a new equipment inspection from the scanner."
          action={
            <Button onClick={() => navigate('/operator/dashboard')}>Return Home</Button>
          }
        />
      </OperatorLayout>
    );
  }

  const passed = result.inspection.status === 'PASSED';

  return (
    <OperatorLayout title="Inspection Result">
      <div className="space-y-6">
        {passed ? (
          <div className="rounded-2xl border border-emerald-500/50 bg-emerald-950/30 p-5 text-center">
            <ShieldCheck className="mx-auto h-12 w-12 text-emerald-400" />
            <h1 className="mt-3 text-xl font-bold text-white">Safety Inspection Passed</h1>
            <p className="mt-1 text-sm text-emerald-200">
              All safety checks succeeded. Your temporary Digital Access Pass has been issued below.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-red-500/60 bg-red-950/40 p-5 text-center">
            <ShieldAlert className="mx-auto h-12 w-12 text-red-400" />
            <h1 className="mt-3 text-xl font-bold text-red-300">
              Critical Safety Inspection Failed
            </h1>
            <p className="mt-2 text-sm text-red-200">
              {result.equipmentDisabled
                ? 'A critical safety check failed. This equipment has been automatically marked OUT_OF_SERVICE and no access pass was issued.'
                : 'Required safety checks failed. No access pass was issued.'}
            </p>
            {result.failedItems.length > 0 && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-slate-900/70 p-3 text-left">
                <p className="text-xs font-semibold uppercase text-red-400">Failed Items:</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-200">
                  {result.failedItems.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {result.accessPass && <AccessPassCard pass={result.accessPass} />}

        <div className="space-y-3">
          {!passed && (
            <Button
              variant="warning"
              size="lg"
              className="w-full"
              leftIcon={<AlertTriangle className="h-5 w-5" />}
              onClick={() =>
                navigate(`/operator/report?equipmentId=${result.inspection.equipmentId}`)
              }
            >
              Report Fault to Maintenance
            </Button>
          )}
          <Button
            variant="secondary"
            size="lg"
            className="w-full"
            leftIcon={<Home className="h-5 w-5" />}
            onClick={() => navigate('/operator/dashboard')}
          >
            Back to Operator Home
          </Button>
        </div>
      </div>
    </OperatorLayout>
  );
};
