import React from 'react';

interface StatsCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: React.ReactNode;
  accent?: 'blue' | 'green' | 'amber' | 'red' | 'slate';
}

const accentStyles = {
  blue: 'bg-blue-500/15 text-blue-400 ring-blue-500/30',
  green: 'bg-emerald-500/15 text-emerald-400 ring-emerald-500/30',
  amber: 'bg-amber-500/15 text-amber-400 ring-amber-500/30',
  red: 'bg-red-500/15 text-red-400 ring-red-500/30',
  slate: 'bg-slate-700/50 text-slate-300 ring-slate-600/40',
};

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  accent = 'blue',
}) => {
  return (
    <div className="rounded-xl border border-slate-700/70 bg-slate-800/80 p-4 shadow">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{title}</p>
          <p className="mt-2 text-2xl font-bold text-white">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${accentStyles[accent]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};
