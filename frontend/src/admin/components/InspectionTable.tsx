import React from 'react';
import { Inspection } from '../../shared/types';
import { Table, Column } from '../../shared/components/Table';
import { Badge, getStatusBadgeVariant } from '../../shared/components/Badge';
import { formatDateTime } from '../../shared/utils/format';

interface InspectionTableProps {
  data: Inspection[];
}

export const InspectionTable: React.FC<InspectionTableProps> = ({ data }) => {
  const columns: Column<Inspection>[] = [
    {
      key: 'equipment',
      header: 'Equipment',
      render: (row) => (
        <div>
          <p className="font-medium text-white">{row.equipment?.name || '—'}</p>
          <p className="font-mono text-xs text-blue-400">{row.equipment?.code}</p>
        </div>
      ),
    },
    {
      key: 'operator',
      header: 'Operator',
      render: (row) => (
        <div>
          <p className="text-slate-200">{row.operator?.name || '—'}</p>
          <p className="text-xs text-slate-400">{row.operator?.employeeId}</p>
        </div>
      ),
    },
    {
      key: 'checklist',
      header: 'Checklist',
      render: (row) => row.checklist?.name || '—',
    },
    {
      key: 'status',
      header: 'Result',
      render: (row) => <Badge variant={getStatusBadgeVariant(row.status)}>{row.status}</Badge>,
    },
    {
      key: 'pass',
      header: 'Access Pass',
      render: (row) =>
        row.accessPass ? (
          <span className="font-mono text-xs text-emerald-400">{row.accessPass.passCode}</span>
        ) : (
          <span className="text-xs text-slate-500">None</span>
        ),
    },
    {
      key: 'startedAt',
      header: 'Timestamp',
      render: (row) => <span className="text-xs text-slate-400">{formatDateTime(row.startedAt)}</span>,
    },
  ];

  return (
    <Table
      columns={columns}
      data={data}
      keyExtractor={(row) => row.id}
      emptyMessage="No inspection records found."
    />
  );
};
