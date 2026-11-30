import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { OperatorLayout } from '../layouts/OperatorLayout';
import { operatorService } from '../services/operator.service';
import { AccessPass } from '../../shared/types';
import { AccessPassCard } from '../components/AccessPassCard';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import { ErrorMessage } from '../../shared/components/ErrorMessage';
import { getErrorMessage } from '../../shared/services/api';

export const AccessPassPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [pass, setPass] = useState<AccessPass | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    operatorService
      .getAccessPassById(id)
      .then(setPass)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <OperatorLayout title="Digital Access Pass">
      <div className="space-y-5">
        <button
          onClick={() => navigate('/operator/dashboard')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </button>

        {loading && <LoadingSpinner message="Loading digital access pass..." />}
        {error && <ErrorMessage message={error} />}
        {pass && <AccessPassCard pass={pass} />}
      </div>
    </OperatorLayout>
  );
};
