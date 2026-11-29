import React from 'react';
import { motion } from 'motion/react';
import {
  FileText,
  FileCheck2,
  ShieldAlert,
  Award,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  UploadCloud,
  MessageSquareText,
  GitFork,
  UserPlus,
  Server,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import {
  DASHBOARD_REVIEW_ACTIVITY,
  DASHBOARD_REVIEW_PERFORMANCE,
  DASHBOARD_RULE_DISTRIBUTION,
  DASHBOARD_VIOLATIONS_BY_CAT,
  KPI_SPARKLINES,
} from '../../data/mockRules';
import { Avatar } from '../shared/Avatar';
import { AnimatedCounter } from '../shared/AnimatedCounter';
import { cn, formatRelativeTime } from '../../lib/utils';

const CARD_VARIANTS = {
  hidden: { opacity: 0, y: 14 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.05,
      duration: 0.28,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  }),
};

export const OverviewDashboard: React.FC = () => {
  const {
    theme,
    documents,
    auditEvents,
    users,
    rules,
    settings,
    setActiveRoute,
    selectDocument,
  } = useWorkspaceStore();

  const flaggedCount = documents.filter((d) => d.complianceStatus === 'Flagged').length;
  const totalDocs = documents.length;
  const totalReviews = 1420 + documents.length;
  const violationsDetected = 19 + flaggedCount;
  const complianceScore = Number(
    (((documents.length - flaggedCount * 0.6) / Math.max(documents.length, 1)) * 100).toFixed(1)
  );

  const isDark = theme === 'dark';
  const gridStroke = isDark ? '#1E293B' : '#E2E8F0';
  const axisTickColor = isDark ? '#94A3B8' : '#64748B';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0D1322' : '#FFFFFF',
    borderColor: isDark ? '#2E3B59' : '#DDD6FE',
    borderRadius: '10px',
    fontSize: '12px',
    color: isDark ? '#F1F5F9' : '#0F172A',
  };

  const firstName = settings.displayName.split(' ')[0] || 'Alex';

  const kpis = [
    {
      label: 'Total Documents',
      numValue: totalDocs,
      decimals: 0,
      suffix: ' files',
      change: '+12.5%',
      icon: FileText,
      iconBg: 'from-violet-500/20 to-indigo-500/20 text-violet-600 dark:text-violet-300',
      glowBorder: 'hover:border-violet-400/60 dark:hover:border-violet-500/60 hover:shadow-lg hover:shadow-violet-500/10',
      pastelBg: 'bg-gradient-to-br from-white via-white to-violet-50/70 dark:from-[#121A2E] dark:to-[#171636]',
      sparkStroke: '#8B5CF6',
      sparkData: KPI_SPARKLINES.reviewed.map((v, i) => ({ i, v })),
      onClick: () => setActiveRoute('vdr'),
    },
    {
      label: 'Compliance Reviews',
      numValue: totalReviews,
      decimals: 0,
      suffix: '',
      change: '+14.2%',
      icon: FileCheck2,
      iconBg: 'from-cyan-500/20 to-blue-500/20 text-cyan-600 dark:text-cyan-300',
      glowBorder: 'hover:border-cyan-400/60 dark:hover:border-cyan-500/60 hover:shadow-lg hover:shadow-cyan-500/10',
      pastelBg: 'bg-gradient-to-br from-white via-white to-cyan-50/70 dark:from-[#121A2E] dark:to-[#102038]',
      sparkStroke: '#06B6D4',
      sparkData: KPI_SPARKLINES.reviewed.map((v, i) => ({ i, v })),
      onClick: () => setActiveRoute('admin'),
    },
    {
      label: 'Violations Detected',
      numValue: violationsDetected,
      decimals: 0,
      suffix: '',
      change: '-8.4%',
      icon: ShieldAlert,
      iconBg: 'from-amber-500/20 to-rose-500/20 text-amber-600 dark:text-amber-300',
      glowBorder: 'hover:border-amber-400/60 dark:hover:border-amber-500/60 hover:shadow-lg hover:shadow-amber-500/10',
      pastelBg: 'bg-gradient-to-br from-white via-white to-amber-50/70 dark:from-[#121A2E] dark:to-[#241B29]',
      sparkStroke: '#F59E0B',
      sparkData: KPI_SPARKLINES.violations.map((v, i) => ({ i, v })),
      onClick: () => setActiveRoute('vdr'),
    },
    {
      label: 'Overall Compliance Score',
      numValue: complianceScore,
      decimals: 1,
      suffix: '%',
      change: '+2.3%',
      icon: Award,
      iconBg: 'from-emerald-500/20 to-teal-500/20 text-emerald-600 dark:text-emerald-300',
      glowBorder: 'hover:border-emerald-400/60 dark:hover:border-emerald-500/60 hover:shadow-lg hover:shadow-emerald-500/10',
      pastelBg: 'bg-gradient-to-br from-white via-white to-emerald-50/70 dark:from-[#121A2E] dark:to-[#0E2429]',
      sparkStroke: '#10B981',
      sparkData: KPI_SPARKLINES.passRate.map((v, i) => ({ i, v })),
      onClick: () => setActiveRoute('tree'),
    },
  ];

  const quickActions = [
    {
      label: 'Upload Filing to Data Room',
      sub: 'Scan PDF, JSON, or Markdown',
      icon: UploadCloud,
      color: 'text-violet-600 dark:text-violet-300 bg-violet-500/12',
      onClick: () => setActiveRoute('vdr'),
    },
    {
      label: 'Run AI Compliance Audit',
      sub: 'FINRA 2210 & SEC 17a-4 checks',
      icon: MessageSquareText,
      color: 'text-cyan-600 dark:text-cyan-300 bg-cyan-500/12',
      onClick: () => setActiveRoute('chat'),
    },
    {
      label: 'Edit Policy Decision Tree',
      sub: 'Visual rules & escalation flow',
      icon: GitFork,
      color: 'text-emerald-600 dark:text-emerald-300 bg-emerald-500/12',
      onClick: () => setActiveRoute('tree'),
    },
    {
      label: 'Manage Users & Policies',
      sub: 'RBAC matrix & rule severity',
      icon: UserPlus,
      color: 'text-pink-600 dark:text-pink-300 bg-pink-500/12',
      onClick: () => setActiveRoute('admin'),
    },
  ];

  const recentDocs = [...documents]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const activeTeam = users.filter((u) => u.status === 'Active').slice(0, 4);
  const enabledRulesCount = rules.filter((r) => r.enabled).length;

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Executive Greeting Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-slate-900 via-violet-900 to-indigo-700 dark:from-white dark:via-violet-200 dark:to-cyan-200 bg-clip-text text-transparent">
            Good morning, {firstName}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Here&apos;s what&apos;s happening across your compliance workspace.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveRoute('vdr')}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-violet-200 dark:border-[#253047] bg-white/90 dark:bg-[#121A2E] text-slate-700 dark:text-slate-200 hover:border-violet-400 transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
          >
            Open Data Room
          </button>
          <button
            type="button"
            onClick={() => setActiveRoute('chat')}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white shadow-md shadow-violet-600/20 transition-all active:scale-[0.98] whitespace-nowrap shrink-0 animate-gradient-pan"
          >
            Ask Compliance Assistant
          </button>
        </div>
      </motion.div>

      {/* 4 Animated KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.button
              key={kpi.label}
              type="button"
              custom={idx}
              initial="hidden"
              animate="visible"
              variants={CARD_VARIANTS}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.99 }}
              onClick={kpi.onClick}
              className={cn(
                'text-left p-5 rounded-2xl border border-violet-200/70 dark:border-[#253047] shadow-sm transition-all',
                kpi.pastelBg,
                kpi.glowBorder
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate">
                  {kpi.label}
                </span>
                <div className={cn('p-2 rounded-lg bg-gradient-to-br shrink-0', kpi.iconBg)}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div className="mt-3 flex items-end justify-between gap-3">
                <div>
                  <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
                    <AnimatedCounter
                      value={kpi.numValue}
                      decimals={kpi.decimals}
                      suffix={kpi.suffix}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5 text-xs tabular-nums">
                    {kpi.change.startsWith('+') ? (
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5 text-emerald-500" />
                    )}
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">{kpi.change}</span>
                    <span className="text-slate-400">vs prior 30d</span>
                  </div>
                </div>

                <div className="w-20 h-10 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={kpi.sparkData}>
                      <Line
                        type="monotone"
                        dataKey="v"
                        stroke={kpi.sparkStroke}
                        strokeWidth={2.2}
                        dot={false}
                        isAnimationActive
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {kpi.label === 'Overall Compliance Score' && (
                <div className="mt-3 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, complianceScore)}%` }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500"
                  />
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Quick Actions & Simulated System Health Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 p-5 rounded-2xl border border-violet-200/70 dark:border-[#253047] bg-white/90 dark:bg-[#121A2E]/90 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Quick Actions</h2>
            <span className="text-[11px] text-slate-400">Direct module launch</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {quickActions.map((qa) => {
              const Icon = qa.icon;
              return (
                <button
                  key={qa.label}
                  type="button"
                  onClick={qa.onClick}
                  className="p-3.5 rounded-xl border border-slate-200/90 dark:border-[#253047] bg-slate-50/70 dark:bg-[#0D1322]/70 hover:border-violet-400/60 dark:hover:border-cyan-500/40 hover:-translate-y-0.5 transition-all text-left space-y-2"
                >
                  <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', qa.color)}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{qa.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{qa.sub}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 p-5 rounded-2xl border border-violet-200/70 dark:border-[#253047] bg-gradient-to-br from-white via-white to-indigo-50/60 dark:from-[#121A2E] dark:to-[#161936] flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-cyan-500" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                System Health (Simulated)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveRoute('admin')}
              className="text-xs font-medium text-violet-600 dark:text-cyan-400 hover:underline"
            >
              Console
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0B101D] border border-slate-200/80 dark:border-[#253047]">
              <div className="text-[11px] text-slate-400">API p95</div>
              <div className="mt-0.5 font-mono font-semibold text-cyan-600 dark:text-cyan-400 tabular-nums">48 ms</div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0B101D] border border-slate-200/80 dark:border-[#253047]">
              <div className="text-[11px] text-slate-400">Rules Active</div>
              <div className="mt-0.5 font-mono font-semibold text-violet-600 dark:text-violet-300 tabular-nums">
                {enabledRulesCount}/{rules.length}
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0B101D] border border-slate-200/80 dark:border-[#253047]">
              <div className="text-[11px] text-slate-400">Error Rate</div>
              <div className="mt-0.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">0.04%</div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-500" />
              WORM Vault & Policy Engine Online
            </span>
            <span>Simulated telemetry</span>
          </div>
        </div>
      </div>

      {/* Primary Charts Grid: Compliance Trends & Violation Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 p-5 rounded-2xl border border-violet-200/70 dark:border-[#253047] bg-white/90 dark:bg-[#121A2E]/90">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Compliance Trends & Review Volume
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Monthly supervisory volume across reviewed and approved filings
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 shrink-0">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-violet-500" />
                Reviewed
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                Approved
              </span>
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DASHBOARD_REVIEW_ACTIVITY} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="reviewedFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="approvedFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="month" tick={{ fill: axisTickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisTickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="reviewed" stroke="#8B5CF6" strokeWidth={2.5} fill="url(#reviewedFill)" />
                <Area type="monotone" dataKey="approved" stroke="#06B6D4" strokeWidth={2.5} fill="url(#approvedFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 p-5 rounded-2xl border border-violet-200/70 dark:border-[#253047] bg-white/90 dark:bg-[#121A2E]/90">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Compliance Violations by Category
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Stacked severity distribution across regulatory frameworks
            </p>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DASHBOARD_VIOLATIONS_BY_CAT} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="category" tick={{ fill: axisTickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisTickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="critical" name="Critical" stackId="a" fill="#F43F5E" />
                <Bar dataKey="high" name="High" stackId="a" fill="#F59E0B" />
                <Bar dataKey="medium" name="Medium" stackId="a" fill="#3B82F6" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Secondary Charts Grid: Rule Distribution Donut & Review Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 p-5 rounded-2xl border border-violet-200/70 dark:border-[#253047] bg-white/90 dark:bg-[#121A2E]/90">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Rule Trigger Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Share of policy alerts by primary regulatory rule
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="w-48 h-48 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={DASHBOARD_RULE_DISTRIBUTION}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={54}
                    outerRadius={78}
                    paddingAngle={4}
                  >
                    {DASHBOARD_RULE_DISTRIBUTION.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex-1 w-full space-y-2.5">
              {DASHBOARD_RULE_DISTRIBUTION.map((item) => (
                <div key={item.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="font-mono text-slate-700 dark:text-slate-200 truncate">{item.name}</span>
                    </div>
                    <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">{item.value}%</span>
                  </div>
                  <div className="h-1 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.value}%` }}
                      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-5 rounded-2xl border border-violet-200/70 dark:border-[#253047] bg-white/90 dark:bg-[#121A2E]/90">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Review Analytics & SLA Turnaround
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Weekly average review latency (minutes) vs. 20m supervisory SLA
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveRoute('tree')}
              className="text-xs font-medium text-violet-600 dark:text-cyan-400 hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              Tune Policy Tree
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={DASHBOARD_REVIEW_PERFORMANCE} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="week" tick={{ fill: axisTickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fill: axisTickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" tick={{ fill: axisTickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar yAxisId="right" dataKey="throughput" name="Docs Cleared" fill={isDark ? '#252F4D' : '#E0E7FF'} radius={[5, 5, 0, 0]} />
                <Line yAxisId="left" type="monotone" dataKey="avgMinutes" name="Avg Review (min)" stroke="#06B6D4" strokeWidth={2.5} dot={{ r: 3.5, fill: '#06B6D4' }} />
                <Line yAxisId="left" type="monotone" dataKey="slaTarget" name="SLA Target (min)" stroke="#A78BFA" strokeDasharray="4 4" strokeWidth={1.5} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Activity Panels */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Recent Activities */}
        <div className="xl:col-span-6 rounded-2xl border border-violet-200/70 dark:border-[#253047] bg-white/90 dark:bg-[#121A2E]/90 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-[#253047]">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Recent Activities</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Latest immutable audit events</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveRoute('activity')}
              className="text-xs font-medium text-violet-600 dark:text-cyan-400 hover:underline whitespace-nowrap shrink-0"
            >
              View all
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#253047] text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-5">Event</th>
                  <th className="py-2.5 px-4">Actor</th>
                  <th className="py-2.5 px-5 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#253047]/60 text-xs">
                {auditEvents.slice(0, 5).map((ev) => (
                  <tr key={ev.id} className="hover:bg-violet-500/5 transition-colors">
                    <td className="py-3 px-5">
                      <div className="font-medium text-slate-900 dark:text-slate-100">{ev.action}</div>
                      <div className="text-slate-500 dark:text-slate-400 truncate max-w-[260px]">{ev.details}</div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600 dark:text-slate-300">
                      {ev.actorName}
                    </td>
                    <td className="py-3 px-5 text-right text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {formatRelativeTime(ev.timestamp)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Documents */}
        <div className="xl:col-span-3 rounded-2xl border border-violet-200/70 dark:border-[#253047] bg-white/90 dark:bg-[#121A2E]/90 flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-[#253047]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Recent Documents</h2>
            <button
              type="button"
              onClick={() => setActiveRoute('vdr')}
              className="text-xs font-medium text-violet-600 dark:text-cyan-400 hover:underline whitespace-nowrap shrink-0"
            >
              Data Room
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-[#253047]/60 flex-1">
            {recentDocs.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => {
                  selectDocument(doc.id);
                  setActiveRoute('vdr');
                }}
                className="w-full text-left px-5 py-3 hover:bg-violet-500/5 transition-colors flex items-start gap-3"
              >
                <FileText className="w-4 h-4 text-violet-500 mt-0.5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                    {doc.name}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <span
                      className={
                        doc.complianceStatus === 'Flagged'
                          ? 'text-rose-500 font-medium'
                          : doc.complianceStatus === 'Pending Review'
                          ? 'text-amber-500 font-medium'
                          : 'text-emerald-500 font-medium'
                      }
                    >
                      {doc.complianceStatus}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{doc.securityTag}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Team Activity Panel */}
        <div className="xl:col-span-3 rounded-2xl border border-violet-200/70 dark:border-[#253047] bg-white/90 dark:bg-[#121A2E]/90 flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-[#253047]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Team Activity</h2>
            <button
              type="button"
              onClick={() => setActiveRoute('admin')}
              className="text-xs font-medium text-violet-600 dark:text-cyan-400 hover:underline whitespace-nowrap shrink-0"
            >
              Directory
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-[#253047]/60 flex-1">
            {activeTeam.map((member) => (
              <div key={member.id} className="px-5 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar name={member.name} src={member.avatar} size="sm" />
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                      {member.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {member.role}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                  {formatRelativeTime(member.lastActive)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
