import React from 'react';
import { Routes, Route, Link, Navigate } from 'react-router-dom';
import { ShieldCheck, QrCode, LayoutDashboard } from 'lucide-react';
import { OperatorRoutes } from '../operator/routes';
import { AdminRoutes } from '../admin/routes';
import { ThemeToggle } from '../shared/components/ThemeToggle';

export const PortalLandingPage: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4 py-12">
      <ThemeToggle className="fixed right-4 top-4 z-10" />
      <div className="mb-10 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 ring-1 ring-emerald-500/40">
          <ShieldCheck className="h-9 w-9 text-emerald-400" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Smart Telematics & Equipment Safety Portal
        </h1>
        <p className="mt-2 max-w-xl text-sm text-slate-400 sm:text-base">
          Centralized industrial equipment safety inspection, QR compliance verification, and digital access pass management.
        </p>
      </div>

      <div className="grid w-full max-w-3xl gap-6 sm:grid-cols-2">
        <Link
          to="/operator/login"
          className="group rounded-2xl border border-slate-700/80 bg-slate-800/80 p-6 transition hover:border-emerald-500/60 hover:bg-slate-800"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 group-hover:bg-emerald-500/25">
            <QrCode className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-semibold text-white">Operator Mobile Portal</h2>
          <p className="mt-2 text-sm text-slate-400">
            Scan equipment QR codes, complete pre-operation safety checklists, and receive digital access passes.
          </p>
          <span className="mt-4 inline-block text-sm font-medium text-emerald-400 group-hover:underline">
            Open Operator Portal →
          </span>
        </Link>

        <Link
          to="/admin/login"
          className="group rounded-2xl border border-slate-700/80 bg-slate-800/80 p-6 transition hover:border-blue-500/60 hover:bg-slate-800"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400 group-hover:bg-blue-500/25">
            <LayoutDashboard className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-semibold text-white">Supervisor & Admin Dashboard</h2>
          <p className="mt-2 text-sm text-slate-400">
            Manage equipment, generate QR labels, configure checklists, monitor compliance, and resolve maintenance reports.
          </p>
          <span className="mt-4 inline-block text-sm font-medium text-blue-400 group-hover:underline">
            Open Admin Dashboard →
          </span>
        </Link>
      </div>

      <p className="mt-10 text-xs text-slate-500">
        NUST SEECS • Software Engineering • Dr. Mehwish Rashid
      </p>
    </div>
  );
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<PortalLandingPage />} />
      <Route path="/operator/*" element={<OperatorRoutes />} />
      <Route path="/admin/*" element={<AdminRoutes />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
