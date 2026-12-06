import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AdminLayout } from '../layouts/AdminLayout';
import { adminService } from '../services/admin.service';
import { Equipment } from '../../shared/types';
import { QRCodeDisplay } from '../components/QRCodeDisplay';
import { Card } from '../../shared/components/Card';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import { ErrorMessage } from '../../shared/components/ErrorMessage';
import { getErrorMessage } from '../../shared/services/api';

export const QRCodeGeneratorPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialCode = searchParams.get('code') || '';

  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [selectedCode, setSelectedCode] = useState(initialCode);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminService
      .listEquipment()
      .then((list) => {
        setEquipmentList(list);
        if (!selectedCode && list.length > 0) {
          setSelectedCode(list[0].code);
        }
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [selectedCode]);

  const selectedEquipment = equipmentList.find((e) => e.code === selectedCode);

  return (
    <AdminLayout title="QR Code Generator">
      {loading && <LoadingSpinner message="Loading equipment..." />}
      {error && <ErrorMessage message={error} />}

      {!loading && !error && (
        <div className="mx-auto max-w-xl space-y-6">
          <Card
            className="no-print"
            title="Select Equipment for Printable QR Label"
            subtitle="Print and attach to industrial machinery for operator scanning"
          >
            <select
              value={selectedCode}
              onChange={(e) => setSelectedCode(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
            >
              {equipmentList.map((eq) => (
                <option key={eq.id} value={eq.code}>
                  {eq.code} — {eq.name} ({eq.location})
                </option>
              ))}
            </select>
          </Card>

          {selectedEquipment && <QRCodeDisplay equipment={selectedEquipment} />}
        </div>
      )}
    </AdminLayout>
  );
};
