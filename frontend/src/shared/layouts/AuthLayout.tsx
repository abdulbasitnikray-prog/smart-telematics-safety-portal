import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  badge?: string;
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ title, subtitle, badge, children }) => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4 py-8">
      <ThemeToggle className="fixed right-4 top-4 z-10" />
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 ring-1 ring-emerald-500/40">
            <ShieldCheck className="h-8 w-8 text-emerald-400" />
          </div>
          {badge && (
            <span className="mb-2 rounded-full bg-blue-500/15 px-3 py-0.5 text-xs font-semibold uppercase tracking-wider text-blue-400 ring-1 ring-blue-500/30">
              {badge}
            </span>
          )}
          <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
          <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
        </div>
        <div className="rounded-2xl border border-slate-700/80 bg-slate-800/90 p-6 shadow-2xl backdrop-blur">
          {children}
        </div>
        <p className="mt-6 text-center text-xs text-slate-500">
          Smart Telematics & Equipment Safety Compliance Portal • NUST SEECS
        </p>
      </div>
    </div>
  );
};
