import React from 'react';

type BadgeVariant = 'green' | 'amber' | 'red' | 'blue' | 'slate';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const badgeStyles: Record<BadgeVariant, string> = {
  green: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  amber: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  red: 'bg-red-500/15 text-red-400 border-red-500/30',
  blue: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  slate: 'bg-slate-700/60 text-slate-300 border-slate-600',
};

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'slate', className = '' }) => {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};

export function getStatusBadgeVariant(status: string): BadgeVariant {
  switch (status) {
    case 'OPERATIONAL':
    case 'PASSED':
    case 'ACTIVE':
    case 'RESOLVED':
      return 'green';
    case 'UNDER_MAINTENANCE':
    case 'IN_PROGRESS':
    case 'MEDIUM':
    case 'HIGH':
    case 'EXPIRED':
      return 'amber';
    case 'OUT_OF_SERVICE':
    case 'FAILED':
    case 'REVOKED':
    case 'CRITICAL':
    case 'OPEN':
      return 'red';
    default:
      return 'slate';
  }
}
