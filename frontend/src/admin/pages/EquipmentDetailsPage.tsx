import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit, QrCode } from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout';
import { adminService } from '../services/admin.service';
import { Equipment, EquipmentStatus } from '../../shared/types';
import { Card } from '../../shared/components/Card';
import { Badge, getStatusBadgeVariant } from '../../shared/components/Badge';
import { Button } from '../../shared/components/Button';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import { ErrorMessage } from '../../shared/components/ErrorMessage';
import { QRCodeDisplay } from '../components/QRCodeDisplay';
import { formatDateTime, formatStatusLabel } from '../../shared/utils/format';
import { getErrorMessage } from '../../shared/services/api';

type DetailedEquipment = Equipment & {
  inspections?: Array<{
    id: string;
    status: string;
    startedAt: string;
    operator?: { name: string; employeeId: string };
  }>;
  maintenanceReports?: Array<{
    id: string;
    title: string;
    priority: string;
    status: string;
    createdAt: string;
  }>;
};

export const AdminEquipmentDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [equipment, setEquipment] = useState<DetailedEquipment | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = (await adminService.getEquipmentById(id)) as DetailedEquipment;
      setEquipment(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (newStatus: EquipmentStatus) => {
    if (!equipment) return;
    setUpdatingStatus(true);
    try {
      await adminService.updateEquipmentStatus(equipment.id, newStatus, 'Supervisor status update');
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <AdminLayout title="Equipment Details">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => navigate('/admin/equipment')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Equipment List
          </button>

          {equipment && (
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Edit className="h-4 w-4" />}
                onClick={() => navigate(`/admin/equipment/${equipment.id}/edit`)}
              >
                Edit
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<QrCode className="h-4 w-4" />}
                onClick={() => navigate(`/admin/qr-generator?code=${equipment.code}`)}
              >
                Print QR
              </Button>
            </div>
          )}
        </div>

        {loading && <LoadingSpinner message="Loading equipment details..." />}
        {error && <ErrorMessage message={error} />}

        {equipment && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <Card
                title={equipment.name}
                subtitle={`Code: ${equipment.code} • Serial: ${equipment.serialNumber}`}
                action={
                  <Badge variant={getStatusBadgeVariant(equipment.status)}>
                    {formatStatusLabel(equipment.status)}
                  </Badge>
                }
              >
                <dl className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-xs text-slate-400">Category</dt>
                    <dd className="mt-0.5 font-medium text-white">{equipment.category}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-400">Location</dt>
                    <dd className="mt-0.5 font-medium text-white">{equipment.location}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-400">Manufacturer</dt>
                    <dd className="mt-0.5 font-medium text-white">{equipment.manufacturer}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-400">Model</dt>
                    <dd className="mt-0.5 font-medium text-white">{equipment.model}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-xs text-slate-400">Assigned Checklist</dt>
                    <dd className="mt-0.5 font-medium text-blue-400">
                      {equipment.checklist?.name || 'None assigned'}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 border-t border-slate-700/70 pt-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Update Operational Status
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant={equipment.status === 'OPERATIONAL' ? 'success' : 'ghost'}
                      disabled={updatingStatus || equipment.status === 'OPERATIONAL'}
                      onClick={() => handleStatusChange('OPERATIONAL')}
                    >
                      Mark Operational
                    </Button>
                    <Button
                      size="sm"
                      variant={equipment.status === 'UNDER_MAINTENANCE' ? 'warning' : 'ghost'}
                      disabled={updatingStatus || equipment.status === 'UNDER_MAINTENANCE'}
                      onClick={() => handleStatusChange('UNDER_MAINTENANCE')}
                    >
                      Under Maintenance
                    </Button>
                    <Button
                      size="sm"
                      variant={equipment.status === 'OUT_OF_SERVICE' ? 'danger' : 'ghost'}
                      disabled={updatingStatus || equipment.status === 'OUT_OF_SERVICE'}
                      onClick={() => handleStatusChange('OUT_OF_SERVICE')}
                    >
                      Out of Service
                    </Button>
                  </div>
                </div>
              </Card>

              <Card title="Recent Inspections">
                {equipment.inspections && equipment.inspections.length > 0 ? (
                  <div className="space-y-2.5">
                    {equipment.inspections.map((i) => (
                      <div
                        key={i.id}
                        className="flex items-center justify-between rounded-lg border border-slate-700/70 bg-slate-900/50 px-4 py-2.5 text-sm"
                      >
                        <div>
                          <p className="font-medium text-white">{i.operator?.name}</p>
                          <p className="text-xs text-slate-400">{formatDateTime(i.startedAt)}</p>
                        </div>
                        <Badge variant={getStatusBadgeVariant(i.status)}>{i.status}</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">No inspections recorded yet.</p>
                )}
              </Card>
            </div>

            <div>
              <QRCodeDisplay equipment={equipment} />
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
