import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  QrCode,
  History,
  AlertTriangle,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../shared/hooks/useAuth';
import { ThemeToggle } from '../../shared/components/ThemeToggle';
import { DemoModeBanner } from '../../shared/components/DemoModeBanner';
import '../styles/operator.css';

interface OperatorLayoutProps {
  title?: string;
  children: React.ReactNode;
}

export const OperatorLayout: React.FC<OperatorLayoutProps> = ({ title, children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/operator/login');
  };

  const navItems = [
    { to: '/operator/dashboard', label: 'Home', icon: Home },
    { to: '/operator/scan', label: 'Scan QR', icon: QrCode },
    { to: '/operator/history', label: 'History', icon: History },
    { to: '/operator/report', label: 'Report', icon: AlertTriangle },
  ];

  return (
    <div className="operator-shell bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900/95 backdrop-blur">
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">{title || 'Operator Portal'}</p>
              <p className="text-xs text-slate-400">
                {user?.name} • {user?.employeeId}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <DemoModeBanner />
      <main className="mx-auto max-w-lg px-4 py-5">{children}</main>

      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-800 bg-slate-900/95 backdrop-blur">
        <div className="mx-auto grid max-w-lg grid-cols-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-xs font-medium transition ${
                  active ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
