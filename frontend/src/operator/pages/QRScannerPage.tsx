import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { OperatorLayout } from '../layouts/OperatorLayout';
import { QRScanner } from '../components/QRScanner';
import { Input } from '../../shared/components/Input';
import { Button } from '../../shared/components/Button';
import { ErrorMessage } from '../../shared/components/ErrorMessage';
import { operatorService } from '../services/operator.service';
import { getErrorMessage } from '../../shared/services/api';

export const QRScannerPage: React.FC = () => {
  const navigate = useNavigate();
  const [manualCode, setManualCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const lookupEquipment = async (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return;
    setError(null);
    setLoading(true);
    try {
      const equipment = await operatorService.getEquipmentByCode(code);
      navigate(`/operator/equipment/${equipment.code}`, { state: { equipment } });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookupEquipment(manualCode);
  };

  return (
    <OperatorLayout title="Scan Equipment QR">
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-700/80 bg-slate-800/70 p-4">
          <h2 className="text-base font-semibold text-white">Camera QR Scanner</h2>
          <p className="mt-1 text-xs text-slate-400">
            Point your device camera at the machine&apos;s QR compliance label.
          </p>
          <div className="mt-4">
            <QRScanner onScanSuccess={lookupEquipment} />
          </div>
        </div>

        {error && <ErrorMessage message={error} />}

        <div className="rounded-xl border border-slate-700/80 bg-slate-800/70 p-4">
          <h2 className="text-base font-semibold text-white">Manual Equipment Code Entry</h2>
          <p className="mt-1 text-xs text-slate-400">
            Enter a machine code manually (e.g., <code className="text-blue-400">CNC-001</code>,{' '}
            <code className="text-blue-400">HP-002</code>,{' '}
            <code className="text-blue-400">FL-003</code>).
          </p>
          <form onSubmit={handleManualSubmit} className="mt-4 space-y-3">
            <Input
              label="Equipment Code"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="e.g. CNC-001"
              required
            />
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={loading}
              leftIcon={<Search className="h-5 w-5" />}
            >
              Find Equipment
            </Button>
          </form>
        </div>
      </div>
    </OperatorLayout>
  );
};
