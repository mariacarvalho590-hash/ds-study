import { Outlet } from 'react-router-dom';
import { useState } from 'react';

import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { useStudyNotifications } from '@/hooks/useStudyNotifications';

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useStudyNotifications();

  return (
    <div className="min-h-screen bg-muted/30">
      <Header onMenuToggle={() => setSidebarOpen(true)} />
      <div className="flex min-h-[calc(100vh-4rem)]">
        <Sidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />
        <main className="flex-1 px-4 py-6 md:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
