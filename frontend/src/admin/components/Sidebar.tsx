import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Cpu,
  QrCode,
  ClipboardList,
  FileCheck2,
  ShieldCheck,
  Wrench,
  Users,
  BarChart3,
  X,
} from 'lucide-react';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const navItems = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/equipment', label: 'Equipment', icon: Cpu },
  { to: '/admin/qr-generator', label: 'QR Generator', icon: QrCode },
  { to: '/admin/checklists', label: 'Checklists', icon: ClipboardList },
  { to: '/admin/inspections', label: 'Inspections', icon: FileCheck2 },
  { to: '/admin/access-passes', label: 'Access Passes', icon: ShieldCheck },
  { to: '/admin/maintenance', label: 'Maintenance', icon: Wrench },
  { to: '/admin/operators', label: 'Operators', icon: Users },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
];

export const Sidebar: React.FC<SidebarProps> = ({ open, onClose }) => {
  const location = useLocation();

  const content = (
    <div className="flex h-full flex-col border-r border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/20 text-blue-400 ring-1 ring-blue-500/30">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">Telematics Safety</p>
            <p className="text-[11px] text-slate-400">Supervisor Portal</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            location.pathname === item.to ||
            (item.to !== '/admin/dashboard' && location.pathname.startsWith(item.to));
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? 'bg-blue-600/20 text-blue-400 ring-1 ring-blue-500/30'
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 px-4 py-3 text-xs text-slate-500">
        NUST SEECS • Compliance v1.0
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block no-print">{content}</aside>
      {open && (
        <div className="fixed inset-0 z-40 flex lg:hidden no-print">
          <div className="fixed inset-0 bg-black/70" onClick={onClose} />
          <aside className="relative z-50 w-64 max-w-full">{content}</aside>
        </div>
      )}
    </>
  );
};
