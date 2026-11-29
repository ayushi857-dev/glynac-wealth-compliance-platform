import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  LayoutDashboard,
  FolderLock,
  MessageSquareText,
  ShieldCheck,
  GitFork,
  Activity,
  Settings,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { NavRoute } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { Avatar } from '../shared/Avatar';
import { cn } from '../../lib/utils';

interface NavItem {
  id: NavRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  section: 'core' | 'system';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, section: 'core' },
  { id: 'vdr', label: 'Virtual Data Room', icon: FolderLock, section: 'core' },
  { id: 'chat', label: 'AI Compliance Chat', icon: MessageSquareText, section: 'core' },
  { id: 'admin', label: 'Enterprise Admin', icon: ShieldCheck, section: 'core' },
  { id: 'tree', label: 'Visual Tree Editor', icon: GitFork, section: 'core' },
  { id: 'activity', label: 'Recent Activity', icon: Activity, section: 'system' },
  { id: 'settings', label: 'Settings', icon: Settings, section: 'system' },
  { id: 'support', label: 'Help & Support', icon: HelpCircle, section: 'system' },
];

export const Sidebar: React.FC = () => {
  const {
    activeRoute,
    setActiveRoute,
    sidebarCollapsed,
    toggleSidebarCollapsed,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    settings,
  } = useWorkspaceStore();

  const renderBrand = (collapsed: boolean) => (
    <div
      className={cn(
        'flex items-center h-14 px-4 border-b border-violet-200/60 dark:border-[#253047]',
        collapsed ? 'justify-center' : 'justify-between'
      )}
    >
      <button
        type="button"
        onClick={() => setActiveRoute('overview')}
        className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-lg"
      >
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 via-indigo-600 to-cyan-500 p-[1px] shadow-md shadow-violet-500/25 shrink-0">
          <svg
            width="30"
            height="30"
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full rounded-[7px]"
            aria-hidden="true"
          >
            <path
              d="M8.5 14C8.5 10.9624 10.9624 8.5 14 8.5C15.933 8.5 17.633 9.4967 18.613 11.003L16.33 12.22C15.815 11.484 14.964 11 14 11C12.3431 11 11 12.3431 11 14C11 15.6569 12.3431 17 14 17C15.308 17 16.42 16.162 16.83 14.994H14V12.8H19.5V14C19.5 17.0376 17.0376 19.5 14 19.5C10.9624 19.5 8.5 17.0376 8.5 14Z"
              fill="white"
            />
          </svg>
        </div>
        {!collapsed && (
          <span className="font-display font-bold text-base tracking-tight bg-gradient-to-r from-slate-900 via-violet-900 to-indigo-800 dark:from-white dark:via-violet-200 dark:to-cyan-200 bg-clip-text text-transparent whitespace-nowrap shrink-0">
            Glynac
          </span>
        )}
      </button>

      {!collapsed && (
        <button
          type="button"
          onClick={toggleSidebarCollapsed}
          aria-label="Collapse sidebar"
          className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-violet-600 dark:hover:text-cyan-300 hover:bg-violet-500/10 transition-colors"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      )}
    </div>
  );

  const renderNavList = (collapsed: boolean, isMobile = false) => {
    const coreItems = NAV_ITEMS.filter((i) => i.section === 'core');
    const sysItems = NAV_ITEMS.filter((i) => i.section === 'system');

    const renderButton = (item: NavItem) => {
      const Icon = item.icon;
      const isActive = activeRoute === item.id;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => setActiveRoute(item.id)}
          title={collapsed ? item.label : undefined}
          className={cn(
            'relative w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500',
            collapsed && 'justify-center px-0',
            isActive
              ? 'text-violet-700 dark:text-white'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-violet-500/8 dark:hover:bg-white/5'
          )}
        >
          {isActive && (
            <motion.span
              layoutId={isMobile ? 'sidebarActivePillMobile' : 'sidebarActivePill'}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="absolute inset-0 rounded-lg bg-gradient-to-r from-violet-500/15 via-indigo-500/12 to-cyan-500/10 dark:from-violet-500/25 dark:via-indigo-500/20 dark:to-cyan-500/15 border border-violet-500/25 dark:border-violet-400/25"
            />
          )}
          <Icon
            className={cn(
              'relative z-10 w-4 h-4 shrink-0 transition-colors',
              isActive ? 'text-violet-600 dark:text-cyan-300' : ''
            )}
          />
          {!collapsed && <span className="relative z-10 truncate">{item.label}</span>}
        </button>
      );
    };

    return (
      <div className="flex-1 flex flex-col justify-between py-4 px-3 overflow-y-auto">
        <div className="space-y-1">
          {!collapsed && (
            <div className="px-3 pb-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
              Workspace
            </div>
          )}
          {coreItems.map(renderButton)}
        </div>

        <div className="space-y-3 pt-4 border-t border-violet-200/60 dark:border-[#253047]">
          <div className="space-y-1">
            {!collapsed && (
              <div className="px-3 pb-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                Operations
              </div>
            )}
            {sysItems.map(renderButton)}
          </div>

          {collapsed && (
            <button
              type="button"
              onClick={toggleSidebarCollapsed}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="hidden lg:flex w-full items-center justify-center py-2 rounded-lg text-slate-400 hover:text-violet-600 dark:hover:text-cyan-300 hover:bg-violet-500/10 transition-colors"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}

          {/* User Profile Footer Card */}
          <button
            type="button"
            onClick={() => setActiveRoute('settings')}
            className={cn(
              'w-full flex items-center gap-2.5 p-2 rounded-xl border border-violet-200/60 dark:border-[#253047] bg-white/80 dark:bg-[#121A29]/80 hover:border-violet-400/50 transition-colors text-left',
              collapsed && 'justify-center p-1.5'
            )}
            title={collapsed ? `${settings.displayName} · Settings` : undefined}
          >
            <Avatar
              name={settings.displayName}
              src="/src/assets/images/avatar_alex_mercer_1795947966673.jpg"
              size="sm"
            />
            {!collapsed && (
              <div className="min-w-0 flex-1 leading-tight">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {settings.displayName}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Managing Partner
                </div>
              </div>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Animated Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarCollapsed ? 68 : 244 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="hidden lg:flex flex-col shrink-0 border-r border-violet-200/70 dark:border-[#253047] bg-gradient-to-b from-white via-[#F7F5FF] to-[#F0F7FF] dark:from-[#0C1120] dark:via-[#0E1326] dark:to-[#0A0F1D] select-none overflow-hidden"
      >
        {renderBrand(sidebarCollapsed)}
        {renderNavList(sidebarCollapsed, false)}
      </motion.aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-64 max-w-[80vw] h-full flex flex-col bg-gradient-to-b from-white to-[#F5F3FF] dark:from-[#0C1120] dark:to-[#0B101E] border-r border-violet-200/70 dark:border-[#253047]"
            >
              <div className="flex items-center justify-between h-14 px-4 border-b border-violet-200/60 dark:border-[#253047]">
                <span className="font-display font-bold text-base text-slate-900 dark:text-white">Glynac</span>
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderNavList(false, true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
