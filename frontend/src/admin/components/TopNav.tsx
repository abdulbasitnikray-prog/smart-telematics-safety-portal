import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, LogOut, Smartphone } from 'lucide-react';
import { useAuth } from '../../shared/hooks/useAuth';
import { Badge } from '../../shared/components/Badge';
import { ThemeToggle } from '../../shared/components/ThemeToggle';

interface TopNavProps {
  title: string;
  onMenuClick: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({ title, onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <header className="no-print sticky top-0 z-20 flex items-center justify-between border-b border-slate-800 bg-slate-900/95 px-5 py-3.5 backdrop-blur">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:text-white lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold text-white">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />
        <button
          onClick={() => navigate('/operator/dashboard')}
          className="hidden items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white sm:inline-flex"
        >
          <Smartphone className="h-3.5 w-3.5" />
          Operator View
        </button>

        <div className="hidden text-right sm:block">
          <p className="text-xs font-semibold text-white">{user?.name}</p>
          <p className="text-[11px] text-slate-400">{user?.email}</p>
        </div>

        <Badge variant="blue">{user?.role}</Badge>

        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
};
