import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { ShieldCheck, Clock, Cpu, User as UserIcon } from 'lucide-react';
import { AccessPass } from '../../shared/types';
import { Badge, getStatusBadgeVariant } from '../../shared/components/Badge';
import { formatDateTime, getTimeRemaining } from '../../shared/utils/format';

interface AccessPassCardProps {
  pass: AccessPass;
}

export const AccessPassCard: React.FC<AccessPassCardProps> = ({ pass }) => {
  const [qrUrl, setQrUrl] = useState<string>('');

  useEffect(() => {
    QRCode.toDataURL(pass.passCode, { width: 180, margin: 1 }).then(setQrUrl).catch(() => {});
  }, [pass.passCode]);

  const isActive = pass.status === 'ACTIVE' && new Date(pass.expiresAt) > new Date();

  return (
    <div
      className={`overflow-hidden rounded-2xl border-2 shadow-2xl ${
        isActive
          ? 'border-emerald-500/60 bg-gradient-to-b from-emerald-950/60 to-slate-900'
          : 'border-red-500/50 bg-gradient-to-b from-red-950/40 to-slate-900'
      }`}
    >
      <div
        className={`flex items-center justify-between px-5 py-3.5 ${
          isActive ? 'bg-emerald-600/20' : 'bg-red-600/20'
        }`}
      >
        <div className="flex items-center gap-2">
          <ShieldCheck className={`h-5 w-5 ${isActive ? 'text-emerald-400' : 'text-red-400'}`} />
          <span className="text-sm font-bold uppercase tracking-wider text-white">
            Digital Access Pass
          </span>
        </div>
        <Badge variant={getStatusBadgeVariant(pass.status)}>{pass.status}</Badge>
      </div>

      <div className="space-y-5 p-5">
        {qrUrl && (
          <div className="flex flex-col items-center rounded-xl bg-white p-4">
            <img src={qrUrl} alt={pass.passCode} className="h-40 w-40" />
            <p className="mt-2 font-mono text-xs font-bold text-slate-800">{pass.passCode}</p>
          </div>
        )}

        <div className="space-y-3 rounded-xl border border-slate-700/70 bg-slate-900/70 p-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Cpu className="h-4 w-4" /> Equipment
            </span>
            <span className="font-semibold text-white">
              {pass.equipment ? `${pass.equipment.name} (${pass.equipment.code})` : pass.equipmentId}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-slate-400">
              <UserIcon className="h-4 w-4" /> Operator
            </span>
            <span className="font-medium text-slate-200">
              {pass.operator ? `${pass.operator.name} (${pass.operator.employeeId})` : pass.operatorId}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Clock className="h-4 w-4" /> Expires
            </span>
            <span className="font-medium text-emerald-400">{getTimeRemaining(pass.expiresAt)}</span>
          </div>
          <div className="border-t border-slate-800 pt-2 text-right text-xs text-slate-500">
            Valid until {formatDateTime(pass.expiresAt)}
          </div>
        </div>
      </div>
    </div>
  );
};
