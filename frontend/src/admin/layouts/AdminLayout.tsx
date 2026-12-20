import React, { useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { TopNav } from '../components/TopNav';
import { DemoModeBanner } from '../../shared/components/DemoModeBanner';
import '../styles/admin.css';

interface AdminLayoutProps {
  title: string;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ title, children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="admin-shell flex bg-slate-950 text-slate-100">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav title={title} onMenuClick={() => setSidebarOpen(true)} />
        <DemoModeBanner />
        <main className="flex-1 p-5 sm:p-6">{children}</main>
      </div>
    </div>
  );
};
