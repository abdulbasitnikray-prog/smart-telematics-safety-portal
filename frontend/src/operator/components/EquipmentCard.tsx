import React from 'react';
import { MapPin, Cpu, ChevronRight } from 'lucide-react';
import { Equipment } from '../../shared/types';
import { Badge, getStatusBadgeVariant } from '../../shared/components/Badge';
import { formatStatusLabel } from '../../shared/utils/format';

interface EquipmentCardProps {
  equipment: Equipment;
  onClick?: () => void;
}

export const EquipmentCard: React.FC<EquipmentCardProps> = ({ equipment, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`rounded-xl border border-slate-700/80 bg-slate-800/80 p-4 transition ${
        onClick ? 'cursor-pointer hover:border-blue-500/60 active:scale-[0.99]' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-xs font-semibold text-blue-400">
              {equipment.code}
            </span>
            <Badge variant={getStatusBadgeVariant(equipment.status)}>
              {formatStatusLabel(equipment.status)}
            </Badge>
          </div>
          <h3 className="mt-2 truncate text-base font-semibold text-white">{equipment.name}</h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Cpu className="h-3.5 w-3.5" />
              {equipment.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {equipment.location}
            </span>
          </div>
        </div>
        {onClick && <ChevronRight className="mt-2 h-5 w-5 shrink-0 text-slate-500" />}
      </div>
    </div>
  );
};
