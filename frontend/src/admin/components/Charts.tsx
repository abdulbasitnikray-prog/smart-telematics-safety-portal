import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import { Card } from '../../shared/components/Card';
import {
  CommonProblemItem,
  EquipmentStatusDistItem,
  InspectionTrendItem,
} from '../types';
import { formatStatusLabel } from '../../shared/utils/format';

const STATUS_COLORS: Record<string, string> = {
  OPERATIONAL: '#10b981',
  OUT_OF_SERVICE: '#ef4444',
  UNDER_MAINTENANCE: '#f59e0b',
};

export const EquipmentStatusChart: React.FC<{ data: EquipmentStatusDistItem[] }> = ({ data }) => {
  const chartData = data.map((d) => ({
    name: formatStatusLabel(d.status),
    status: d.status,
    value: d.count,
  }));

  return (
    <Card title="Equipment Status Distribution" subtitle="Live fleet availability">
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={4}
            >
              {chartData.map((entry) => (
                <Cell
                  key={entry.status}
                  fill={STATUS_COLORS[entry.status] || '#64748b'}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#334155',
                borderRadius: '8px',
                color: '#f8fafc',
              }}
              itemStyle={{ color: '#f8fafc' }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export const InspectionTrendsChart: React.FC<{ data: InspectionTrendItem[] }> = ({ data }) => {
  return (
    <Card title="Inspection Trends (7 Days)" subtitle="Passed vs Failed inspections">
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
            <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#334155',
                borderRadius: '8px',
                color: '#f8fafc',
              }}
              itemStyle={{ color: '#f8fafc' }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Legend />
            <Line type="monotone" dataKey="passed" name="Passed" stroke="#10b981" strokeWidth={2.5} />
            <Line type="monotone" dataKey="failed" name="Failed" stroke="#ef4444" strokeWidth={2.5} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export const PassFailBarChart: React.FC<{ passed: number; failed: number }> = ({
  passed,
  failed,
}) => {
  const data = [
    { name: 'Passed', count: passed },
    { name: 'Failed', count: failed },
  ];

  return (
    <Card title="Passed vs Failed Inspections" subtitle="Cumulative safety compliance">
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
            <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#334155',
                borderRadius: '8px',
                color: '#f8fafc',
              }}
              itemStyle={{ color: '#f8fafc' }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Bar dataKey="count" name="Inspections" radius={[6, 6, 0, 0]}>
              <Cell fill="#10b981" />
              <Cell fill="#ef4444" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export const CommonProblemsChart: React.FC<{ data: CommonProblemItem[] }> = ({ data }) => {
  return (
    <Card title="Common Equipment Problems" subtitle="Maintenance reports by category">
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="category" stroke="#94a3b8" fontSize={12} />
            <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#334155',
                borderRadius: '8px',
                color: '#f8fafc',
              }}
              itemStyle={{ color: '#f8fafc' }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Bar dataKey="count" name="Reports" fill="#f59e0b" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
