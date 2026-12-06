import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Edit, QrCode } from 'lucide-react';
import { Equipment } from '../../shared/types';
import { Table, Column } from '../../shared/components/Table';
import { Badge, getStatusBadgeVariant } from '../../shared/components/Badge';
import { formatStatusLabel } from '../../shared/utils/format';

interface EquipmentTableProps {
  data: Equipment[];
}

export const EquipmentTable: React.FC<EquipmentTableProps> = ({ data }) => {
  const navigate = useNavigate();

  const columns: Column<Equipment>[] = [
    {
      key: 'code',
      header: 'Code',
      render: (row) => (
        <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-xs font-semibold text-blue-400">
          {row.code}
        </span>
      ),
    },
    {
      key: 'name',
      header: 'Equipment',
      render: (row) => (
        <div>
          <p className="font-medium text-white">{row.name}</p>
          <p className="text-xs text-slate-400">
            {row.manufacturer} • {row.model}
          </p>
        </div>
      ),
    },
    { key: 'category', header: 'Category', render: (row) => row.category },
    { key: 'location', header: 'Location', render: (row) => row.location },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={getStatusBadgeVariant(row.status)}>{formatStatusLabel(row.status)}</Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => navigate(`/admin/equipment/${row.id}`)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-700 hover:text-white"
            title="View details"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={() => navigate(`/admin/equipment/${row.id}/edit`)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-700 hover:text-blue-400"
            title="Edit equipment"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={() => navigate(`/admin/qr-generator?code=${row.code}`)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-700 hover:text-emerald-400"
            title="Generate QR label"
          >
            <QrCode className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      data={data}
      keyExtractor={(row) => row.id}
      onRowClick={(row) => navigate(`/admin/equipment/${row.id}`)}
      emptyMessage="No equipment matches your filters."
    />
  );
};
