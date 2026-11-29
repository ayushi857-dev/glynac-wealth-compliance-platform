import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  Menu,
  Building2,
  Check,
  FileText,
  ShieldAlert,
  Users,
  MessageSquare,
  GitFork,
  LogOut,
  Settings,
  HelpCircle,
} from 'lucide-react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { NavRoute, WorkspaceName } from '../../types';
import { Avatar } from '../shared/Avatar';
import { formatRelativeTime } from '../../lib/utils';

const ROUTE_LABELS: Record<NavRoute, string> = {
  overview: 'Overview',
  vdr: 'Virtual Data Room',
  chat: 'AI Compliance Chat',
  admin: 'Enterprise Admin',
  tree: 'Visual Tree Editor',
  activity: 'Recent Activity',
  settings: 'Settings',
  support: 'Help & Support',
};

const WORKSPACES: WorkspaceName[] = [
  'Meridian Wealth Partners',
  'Apex Institutional Trust',
  'Northstar Private Client',
];

export const TopBar: React.FC = () => {
  const {
    theme,
    toggleTheme,
    activeRoute,
    setActiveRoute,
    activeWorkspace,
    setActiveWorkspace,
    setMobileSidebarOpen,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    settings,
    documents,
    rules,
    users,
    chatThreads,
    treeNodes,
    selectDocument,
    selectThread,
    selectTreeNode,
    addToast,
  } = useWorkspaceStore();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setWorkspaceOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (workspaceRef.current && !workspaceRef.current.contains(e.target as Node)) setWorkspaceOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return {
        docs: documents.slice(0, 3),
        rules: rules.slice(0, 2),
        threads: chatThreads.slice(0, 2),
        nodes: treeNodes.slice(0, 2),
        users: users.slice(0, 2),
      };
    }
    return {
      docs: documents.filter((d) => d.name.toLowerCase().includes(q) || d.securityTag.toLowerCase().includes(q)).slice(0, 4),
      rules: rules.filter((r) => r.code.toLowerCase().includes(q) || r.name.toLowerCase().includes(q)).slice(0, 3),
      threads: chatThreads.filter((t) => t.title.toLowerCase().includes(q)).slice(0, 3),
      nodes: treeNodes.filter((n) => n.data.label.toLowerCase().includes(q) || n.data.ruleId.toLowerCase().includes(q)).slice(0, 3),
      users: users.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)).slice(0, 3),
    };
  }, [searchQuery, documents, rules, chatThreads, treeNodes, users]);

  const totalMatches =
    searchResults.docs.length +
    searchResults.rules.length +
    searchResults.threads.length +
    searchResults.nodes.length +
    searchResults.users.length;

  return (
    <>
      <header className="h-14 shrink-0 border-b border-violet-200/70 dark:border-[#253047] bg-white/85 dark:bg-[#0D1322]/90 backdrop-blur-md px-4 lg:px-6 flex items-center justify-between gap-4 relative z-30">
        {/* Left: Mobile trigger + Breadcrumbs */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-violet-500/10"
          >
            <Menu className="w-4 h-4" />
          </button>

          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 min-w-0">
            <button
              type="button"
              onClick={() => setActiveRoute('overview')}
              className="hover:text-violet-600 dark:hover:text-cyan-300 transition-colors whitespace-nowrap hidden sm:inline"
            >
              {activeWorkspace}
            </button>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-600" aria-hidden="true">/</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
              {ROUTE_LABELS[activeRoute]}
            </span>
          </nav>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Global Search Trigger */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 h-9 px-3 rounded-lg border border-violet-200/80 dark:border-[#253047] bg-violet-50/50 dark:bg-[#121A2E] text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:border-violet-400/60 dark:hover:border-violet-500/50 transition-colors whitespace-nowrap shrink-0"
          >
            <Search className="w-3.5 h-3.5 text-violet-500 dark:text-cyan-400" />
            <span className="hidden md:inline">Search workspace...</span>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono rounded bg-white dark:bg-[#090D16] border border-slate-200 dark:border-[#253047] text-slate-500 dark:text-slate-400">
              ⌘K
            </kbd>
          </button>

          {/* Workspace Selector */}
          <div className="relative hidden md:block" ref={workspaceRef}>
            <button
              type="button"
              onClick={() => setWorkspaceOpen((o) => !o)}
              className="flex items-center gap-2 h-9 px-3 rounded-lg border border-violet-200/80 dark:border-[#253047] bg-white dark:bg-[#121A2E] text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-violet-400/60 transition-colors whitespace-nowrap shrink-0"
            >
              <Building2 className="w-3.5 h-3.5 text-violet-500" />
              <span className="max-w-[140px] truncate">{activeWorkspace}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <AnimatePresence>
              {workspaceOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 mt-1.5 w-64 rounded-xl border border-violet-200/80 dark:border-[#253047] bg-white/95 dark:bg-[#121A2E]/95 backdrop-blur-xl shadow-xl py-1.5 z-40"
                >
                  <div className="px-3 py-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    Switch Tenant Workspace
                  </div>
                  {WORKSPACES.map((ws) => (
                    <button
                      key={ws}
                      type="button"
                      onClick={() => {
                        setActiveWorkspace(ws);
                        setWorkspaceOpen(false);
                        addToast({ type: 'info', title: `Switched workspace to ${ws}` });
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-violet-500/10 transition-colors text-left"
                    >
                      <span className="truncate">{ws}</span>
                      {activeWorkspace === ws && <Check className="w-3.5 h-3.5 text-violet-500 shrink-0" />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Animated Light/Dark Mode Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={theme === 'dark'}
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="relative flex items-center w-14 h-8 p-1 rounded-full border border-violet-200 dark:border-[#2E3B59] bg-gradient-to-r from-amber-100 via-violet-100 to-indigo-100 dark:from-[#161D35] dark:to-[#1C173A] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <Sun className="w-3.5 h-3.5 text-amber-500 ml-0.5 z-10" />
            <Moon className="w-3.5 h-3.5 text-cyan-300 ml-auto mr-0.5 z-10" />
            <motion.span
              layout
              transition={{ type: 'spring', stiffness: 500, damping: 32 }}
              className={`absolute top-1 w-6 h-6 rounded-full shadow-md ${
                theme === 'dark'
                  ? 'right-1 bg-gradient-to-br from-violet-500 to-cyan-500'
                  : 'left-1 bg-white border border-amber-200'
              }`}
            />
          </button>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              aria-label="Notifications"
              className="relative h-9 w-9 flex items-center justify-center rounded-lg border border-violet-200/80 dark:border-[#253047] bg-white dark:bg-[#121A2E] text-slate-600 dark:text-slate-300 hover:border-violet-400/60 transition-colors shrink-0"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 text-[10px] font-semibold text-white flex items-center justify-center tabular-nums shadow-sm">
                  {unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 mt-1.5 w-80 sm:w-96 rounded-xl border border-violet-200/80 dark:border-[#253047] bg-white/95 dark:bg-[#121A2E]/95 backdrop-blur-xl shadow-xl z-40 overflow-hidden"
                >
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-[#253047]">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Compliance Alerts ({unreadCount} unread)
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-medium text-violet-600 dark:text-cyan-400 hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-[#253047]/60">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setActiveRoute(n.route);
                          setNotifOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-violet-500/8 transition-colors flex items-start gap-3"
                      >
                        <span
                          className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                            n.read
                              ? 'bg-slate-300 dark:bg-slate-600'
                              : n.severity === 'critical'
                              ? 'bg-rose-500'
                              : n.severity === 'warning'
                              ? 'bg-amber-500'
                              : 'bg-cyan-500'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                              {n.title}
                            </span>
                            <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
                              {formatRelativeTime(n.timestamp)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                            {n.description}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Profile */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((o) => !o)}
              className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-lg hover:bg-violet-500/10 transition-colors"
            >
              <Avatar
                name={settings.displayName}
                src="/src/assets/images/avatar_alex_mercer_1795947966673.jpg"
                size="sm"
              />
              <div className="hidden xl:block text-left leading-tight">
                <div className="text-xs font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  {settings.displayName}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">Admin</div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 mt-1.5 w-60 rounded-xl border border-violet-200/80 dark:border-[#253047] bg-white/95 dark:bg-[#121A2E]/95 backdrop-blur-xl shadow-xl py-1.5 z-40"
                >
                  <div className="px-3.5 py-2 border-b border-slate-200 dark:border-[#253047]">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{settings.displayName}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{settings.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveRoute('settings');
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-violet-500/10"
                  >
                    <Settings className="w-3.5 h-3.5 text-violet-500" />
                    Workspace Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveRoute('support');
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-violet-500/10"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-cyan-500" />
                    Compliance Documentation
                  </button>
                  <div className="my-1 border-t border-slate-200 dark:border-[#253047]" />
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      addToast({
                        type: 'info',
                        title: 'Session locked safely',
                        message: 'Enterprise SSO session verified for active workspace.',
                      });
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Lock Workspace Session
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Global Command Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-slate-950/70 backdrop-blur-xs"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-xl rounded-2xl border border-violet-200/80 dark:border-[#2E3B59] bg-white/95 dark:bg-[#111829]/95 backdrop-blur-xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-[#253047]">
                <Search className="w-4 h-4 text-violet-500 shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search documents, compliance rules, users, threads, or tree nodes..."
                  className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500"
                >
                  ESC
                </button>
              </div>

              <div className="max-h-[56vh] overflow-y-auto p-2 space-y-3">
                {totalMatches === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                    No workspace records matched &ldquo;{searchQuery}&rdquo;.
                  </div>
                ) : (
                  <>
                    {searchResults.docs.length > 0 && (
                      <div>
                        <div className="px-2.5 py-1 text-[11px] font-medium text-slate-400">Documents</div>
                        {searchResults.docs.map((doc) => (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => {
                              selectDocument(doc.id);
                              setActiveRoute('vdr');
                              setSearchOpen(false);
                            }}
                            className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg text-left hover:bg-violet-500/10 transition-colors"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <FileText className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                              <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                                {doc.name}
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-400 shrink-0">{doc.securityTag}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.rules.length > 0 && (
                      <div>
                        <div className="px-2.5 py-1 text-[11px] font-medium text-slate-400">Compliance Policies</div>
                        {searchResults.rules.map((rule) => (
                          <button
                            key={rule.id}
                            type="button"
                            onClick={() => {
                              setActiveRoute('admin');
                              setSearchOpen(false);
                            }}
                            className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg text-left hover:bg-violet-500/10 transition-colors"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <ShieldAlert className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 shrink-0">
                                {rule.code}
                              </span>
                              <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                                {rule.name}
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-400 shrink-0">{rule.severity}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.threads.length > 0 && (
                      <div>
                        <div className="px-2.5 py-1 text-[11px] font-medium text-slate-400">AI Chat Threads</div>
                        {searchResults.threads.map((thr) => (
                          <button
                            key={thr.id}
                            type="button"
                            onClick={() => {
                              selectThread(thr.id);
                              setActiveRoute('chat');
                              setSearchOpen(false);
                            }}
                            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-violet-500/10 transition-colors"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                            <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                              {thr.title}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.nodes.length > 0 && (
                      <div>
                        <div className="px-2.5 py-1 text-[11px] font-medium text-slate-400">Tree Editor Nodes</div>
                        {searchResults.nodes.map((node) => (
                          <button
                            key={node.id}
                            type="button"
                            onClick={() => {
                              selectTreeNode(node.id);
                              setActiveRoute('tree');
                              setSearchOpen(false);
                            }}
                            className="w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-violet-500/10 transition-colors"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <GitFork className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                                {node.data.label}
                              </span>
                            </div>
                            <span className="text-[11px] font-mono text-slate-400 shrink-0">{node.data.ruleId}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.users.length > 0 && (
                      <div>
                        <div className="px-2.5 py-1 text-[11px] font-medium text-slate-400">Team Members</div>
                        {searchResults.users.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => {
                              setActiveRoute('admin');
                              setSearchOpen(false);
                            }}
                            className="w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-violet-500/10 transition-colors"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                                {u.name}
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-400 shrink-0">{u.role}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
