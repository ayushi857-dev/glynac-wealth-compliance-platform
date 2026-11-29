import React, { useMemo, useState } from 'react';
import {
  Users,
  UserCheck,
  Clock,
  UserX,
  Activity,
  FileCheck2,
  ShieldAlert,
  TrendingUp,
  Timer,
  Calendar,
  RefreshCw,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { UserManagementTab } from './UserManagementTab';
import { PolicyManagerTab } from './PolicyManagerTab';
import { SystemHealthTab } from './SystemHealthTab';
import { AnimatedCounter } from '../shared/AnimatedCounter';
import { Skeleton } from '../shared/Skeleton';
import { cn } from '../../lib/utils';

type AdminTab = 'users' | 'policies' | 'health';
type DateRange = '7D' | '30D' | 'QTD' | 'YTD';

const ANALYTICS_BY_RANGE: Record<
  DateRange,
  {
    reviewed: number;
    violations: number;
    passRate: number;
    avgMinutes: number;
    trends: Array<{ period: string; reviewed: number; approved: number; violations: number }>;
    distribution: Array<{ category: string; critical: number; high: number; medium: number }>;
  }
> = {
  '7D': {
    reviewed: 184,
    violations: 9,
    passRate: 95.1,
    avgMinutes: 10.8,
    trends: [
      { period: 'Mon', reviewed: 24, approved: 23, violations: 1 },
      { period: 'Tue', reviewed: 29, approved: 27, violations: 2 },
      { period: 'Wed', reviewed: 31, approved: 30, violations: 1 },
      { period: 'Thu', reviewed: 27, approved: 25, violations: 2 },
      { period: 'Fri', reviewed: 35, approved: 33, violations: 2 },
      { period: 'Sat', reviewed: 18, approved: 18, violations: 0 },
      { period: 'Sun', reviewed: 20, approved: 19, violations: 1 },
    ],
    distribution: [
      { category: 'FINRA 2210', critical: 2, high: 2, medium: 1 },
      { category: 'Reg S-P PII', critical: 1, high: 1, medium: 0 },
      { category: 'SEC Mktg', critical: 0, high: 1, medium: 1 },
      { category: 'Reg BI', critical: 0, high: 0, medium: 0 },
    ],
  },
  '30D': {
    reviewed: 718,
    violations: 33,
    passRate: 95.4,
    avgMinutes: 11.4,
    trends: [
      { period: 'Wk 1', reviewed: 156, approved: 147, violations: 9 },
      { period: 'Wk 2', reviewed: 174, approved: 166, violations: 8 },
      { period: 'Wk 3', reviewed: 189, approved: 181, violations: 8 },
      { period: 'Wk 4', reviewed: 199, approved: 191, violations: 8 },
    ],
    distribution: [
      { category: 'FINRA 2210', critical: 5, high: 7, medium: 2 },
      { category: 'Reg S-P PII', critical: 3, high: 4, medium: 2 },
      { category: 'SEC Mktg', critical: 1, high: 4, medium: 2 },
      { category: 'Reg BI', critical: 1, high: 1, medium: 1 },
    ],
  },
  QTD: {
    reviewed: 1949,
    violations: 104,
    passRate: 94.7,
    avgMinutes: 12.6,
    trends: [
      { period: 'Sep', reviewed: 589, approved: 551, violations: 38 },
      { period: 'Oct', reviewed: 642, approved: 609, violations: 33 },
      { period: 'Nov', reviewed: 718, approved: 685, violations: 33 },
    ],
    distribution: [
      { category: 'FINRA 2210', critical: 11, high: 19, medium: 9 },
      { category: 'Reg S-P PII', critical: 7, high: 12, medium: 7 },
      { category: 'SEC Mktg', critical: 4, high: 13, medium: 8 },
      { category: 'Reg BI', critical: 2, high: 7, medium: 5 },
    ],
  },
  YTD: {
    reviewed: 5842,
    violations: 312,
    passRate: 94.6,
    avgMinutes: 13.8,
    trends: [
      { period: 'Jun', reviewed: 410, approved: 382, violations: 28 },
      { period: 'Jul', reviewed: 468, approved: 438, violations: 30 },
      { period: 'Aug', reviewed: 512, approved: 484, violations: 28 },
      { period: 'Sep', reviewed: 589, approved: 551, violations: 38 },
      { period: 'Oct', reviewed: 642, approved: 609, violations: 33 },
      { period: 'Nov', reviewed: 718, approved: 685, violations: 33 },
    ],
    distribution: [
      { category: 'FINRA 2210', critical: 28, high: 52, medium: 29 },
      { category: 'Reg S-P PII', critical: 19, high: 36, medium: 24 },
      { category: 'SEC Mktg', critical: 11, high: 34, medium: 26 },
      { category: 'Reg BI', critical: 6, high: 19, medium: 18 },
    ],
  },
};

export const AdminConsole: React.FC = () => {
  const { users, rules, auditEvents, theme } = useWorkspaceStore();
  const [activeTab, setActiveTab] = useState<AdminTab>('users');
  const [dateRange, setDateRange] = useState<DateRange>('30D');
  const [refreshing, setRefreshing] = useState(false);

  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.status === 'Active').length;
  const pendingUsers = users.filter((u) => u.status === 'Pending').length;
  const suspendedUsers = users.filter((u) => u.status === 'Suspended').length;
  const enabledRules = rules.filter((r) => r.enabled).length;

  const analytics = useMemo(() => ANALYTICS_BY_RANGE[dateRange], [dateRange]);

  const handleDateChange = (range: DateRange) => {
    setDateRange(range);
    setRefreshing(true);
    window.setTimeout(() => setRefreshing(false), 260);
  };

  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#0D1320' : '#FFFFFF',
    borderColor: theme === 'dark' ? '#253047' : '#E2E8F0',
    borderRadius: '0.65rem',
    fontSize: '12px',
    color: theme === 'dark' ? '#F8FAFC' : '#0F172A',
  };
  const axisTickColor = theme === 'dark' ? '#94A3B8' : '#64748B';
  const gridStroke = theme === 'dark' ? '#1E293B' : '#E2E8F0';

  const summaryCards = [
    { label: 'Total Users', value: totalUsers, icon: Users, color: 'text-indigo-500' },
    { label: 'Active Users', value: activeUsers, icon: UserCheck, color: 'text-emerald-500' },
    { label: 'Pending Invites', value: pendingUsers, icon: Clock, color: 'text-amber-500' },
    { label: 'Suspended Users', value: suspendedUsers, icon: UserX, color: 'text-rose-500' },
    { label: 'Platform Activity', value: auditEvents.length, suffix: ' events', icon: Activity, color: 'text-cyan-500' },
  ];

  const complianceKpis = [
    {
      label: 'Total Documents Reviewed',
      value: analytics.reviewed,
      decimals: 0,
      suffix: '',
      sub: `Window: ${dateRange}`,
      icon: FileCheck2,
      gradient: 'from-indigo-500/12 via-blue-500/5 to-transparent dark:from-indigo-500/20 dark:via-blue-500/10',
      iconClass: 'text-indigo-500',
    },
    {
      label: 'Compliance Violations',
      value: analytics.violations,
      decimals: 0,
      suffix: '',
      sub: 'Flagged by active rulebook',
      icon: ShieldAlert,
      gradient: 'from-rose-500/12 via-amber-500/5 to-transparent dark:from-rose-500/20 dark:via-amber-500/10',
      iconClass: 'text-rose-500',
    },
    {
      label: 'Pass Rate',
      value: analytics.passRate,
      decimals: 1,
      suffix: '%',
      sub: 'First-pass supervisory clearance',
      icon: TrendingUp,
      gradient: 'from-emerald-500/12 via-teal-500/5 to-transparent dark:from-emerald-500/20 dark:via-teal-500/10',
      iconClass: 'text-emerald-500',
    },
    {
      label: 'Average Review Time',
      value: analytics.avgMinutes,
      decimals: 1,
      suffix: ' min',
      sub: 'Target SLA: < 20.0 min',
      icon: Timer,
      gradient: 'from-cyan-500/12 via-violet-500/5 to-transparent dark:from-cyan-500/20 dark:via-violet-500/10',
      iconClass: 'text-cyan-500',
    },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header + Date Filters + Section Tabs */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Enterprise Admin Console
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Compliance analytics, RBAC directory roles, regulatory policies ({enabledRules}/{rules.length} active), and engine flags.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Date Range Filter */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1320] border border-slate-200 dark:border-[#253047]">
            <Calendar className="w-3.5 h-3.5 text-slate-400 ml-2 mr-1" />
            {(['7D', '30D', 'QTD', 'YTD'] as DateRange[]).map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => handleDateChange(range)}
                className={cn(
                  'relative px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap',
                  dateRange === range
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                )}
              >
                {dateRange === range && (
                  <motion.span
                    layoutId="admin-date-range"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-white dark:bg-[#121A29] shadow-sm border border-slate-200/80 dark:border-[#253047]"
                  />
                )}
                <span className="relative z-10">{range}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleDateChange(dateRange)}
            title="Refresh compliance analytics"
            className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-500 inline-flex items-center gap-1.5"
          >
            <RefreshCw className={cn('w-3.5 h-3.5', refreshing && 'animate-spin text-indigo-500')} />
            Refresh
          </button>

          {/* Admin Section Tabs */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1320] border border-slate-200 dark:border-[#253047]">
            {(
              [
                { id: 'users', label: 'Users & RBAC' },
                { id: 'policies', label: 'Compliance Policies' },
                { id: 'health', label: 'System Health & Flags' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'relative px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap',
                  activeTab === tab.id
                    ? 'text-slate-900 dark:text-slate-100'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                )}
              >
                {activeTab === tab.id && (
                  <motion.span
                    layoutId="admin-active-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-white dark:bg-[#121A29] shadow-sm border border-slate-200/80 dark:border-[#253047]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Compliance Analytics 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {complianceKpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04, duration: 0.25 }}
              whileHover={{ y: -2 }}
              className={cn(
                'p-4 rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] bg-gradient-to-br transition-shadow hover:shadow-md',
                kpi.gradient
              )}
            >
              {refreshing ? (
                <div className="space-y-2.5">
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-7 w-20" />
                  <Skeleton className="h-3 w-28" />
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-medium truncate">{kpi.label}</span>
                    <Icon className={cn('w-4 h-4 shrink-0', kpi.iconClass)} />
                  </div>
                  <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                    <AnimatedCounter value={kpi.value} decimals={kpi.decimals} suffix={kpi.suffix} />
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{kpi.sub}</div>
                </>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Interactive Admin Analytics Charts: Review Trends & Violation Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 p-5 rounded-xl border border-slate-200 dark:border-[#253047] bg-white/95 dark:bg-[#121A29]/95 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Review Trends ({dateRange})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Documents reviewed vs. supervisory clearance volume
              </p>
            </div>
            <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400">
              {analytics.passRate}% Pass Rate
            </span>
          </div>

          <div className="h-56 w-full">
            {refreshing ? (
              <Skeleton className="w-full h-full rounded-lg" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.trends} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="adminRevGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366F1" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="adminAppGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="period" tick={{ fontSize: 11, fill: axisTickColor }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: axisTickColor }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Area type="monotone" dataKey="reviewed" name="Reviewed" stroke="#6366F1" strokeWidth={2} fill="url(#adminRevGrad)" />
                  <Area type="monotone" dataKey="approved" name="Approved" stroke="#10B981" strokeWidth={2} fill="url(#adminAppGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 p-5 rounded-xl border border-slate-200 dark:border-[#253047] bg-white/95 dark:bg-[#121A29]/95 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Violation Distribution ({dateRange})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Breakdown by policy family & severity
              </p>
            </div>
            <span className="text-[11px] font-mono text-rose-500">{analytics.violations} Total</span>
          </div>

          <div className="h-56 w-full">
            {refreshing ? (
              <Skeleton className="w-full h-full rounded-lg" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.distribution} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="category" tick={{ fontSize: 11, fill: axisTickColor }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: axisTickColor }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="critical" name="Critical" stackId="a" fill="#F43F5E" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="high" name="High" stackId="a" fill="#F59E0B" />
                  <Bar dataKey="medium" name="Medium" stackId="a" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* 5 Directory & Platform Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="p-4 rounded-xl border border-slate-200 dark:border-[#253047] bg-white/95 dark:bg-[#121A29]/95"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="truncate">{card.label}</span>
                <Icon className={cn('w-4 h-4 shrink-0', card.color)} />
              </div>
              <div className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                <AnimatedCounter value={card.value} suffix={card.suffix ?? ''} />
              </div>
            </div>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
        >
          {activeTab === 'users' && <UserManagementTab />}
          {activeTab === 'policies' && <PolicyManagerTab />}
          {activeTab === 'health' && <SystemHealthTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

