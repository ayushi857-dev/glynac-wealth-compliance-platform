import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useWorkspaceStore } from './store/useWorkspaceStore';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { ToastContainer } from './components/shared/ToastContainer';
import { OverviewDashboard } from './components/dashboard/OverviewDashboard';
import { VirtualDataRoom } from './components/vdr/VirtualDataRoom';
import { ComplianceChat } from './components/chat/ComplianceChat';
import { AdminConsole } from './components/admin/AdminConsole';
import { VisualTreeEditor } from './components/tree-editor/VisualTreeEditor';
import { RecentActivityPage } from './components/activity/RecentActivityPage';
import { SettingsPage } from './components/settings/SettingsPage';
import { SupportPage } from './components/support/SupportPage';

export default function App() {
  const { theme, activeRoute } = useWorkspaceStore();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const renderRoute = () => {
    switch (activeRoute) {
      case 'overview':
        return <OverviewDashboard />;
      case 'vdr':
        return <VirtualDataRoom />;
      case 'chat':
        return <ComplianceChat />;
      case 'admin':
        return <AdminConsole />;
      case 'tree':
        return <VisualTreeEditor />;
      case 'activity':
        return <RecentActivityPage />;
      case 'settings':
        return <SettingsPage />;
      case 'support':
        return <SupportPage />;
      default:
        return <OverviewDashboard />;
    }
  };

  const isFullHeightModule = activeRoute === 'vdr' || activeRoute === 'chat' || activeRoute === 'tree';

  return (
    <div className="relative min-h-screen h-screen flex overflow-hidden bg-gradient-to-br from-[#F8FAFF] via-[#F4F2FF] to-[#EEF8FF] text-slate-900 dark:from-[#070B14] dark:via-[#0B0F1F] dark:to-[#08101C] dark:text-slate-100">
      {/* Subtle Ambient Floating Gradient Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-28 -right-24 w-96 h-96 rounded-full bg-violet-400/15 dark:bg-violet-600/12 blur-3xl animate-ambient-float"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-32 left-1/3 w-96 h-96 rounded-full bg-cyan-400/12 dark:bg-cyan-500/10 blur-3xl animate-ambient-float [animation-delay:4s]"
      />

      <Sidebar />

      <div className="relative z-10 flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <TopBar />

        <main className={isFullHeightModule ? 'flex-1 min-h-0 overflow-hidden' : 'flex-1 min-h-0 overflow-y-auto'}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeRoute}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className={isFullHeightModule ? 'h-full' : 'min-h-full'}
            >
              {renderRoute()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}
