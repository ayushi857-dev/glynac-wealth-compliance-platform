import React, { useState } from 'react';
import { Activity, Database, Server, AlertCircle, Info, ToggleRight } from 'lucide-react';
import { motion } from 'motion/react';
import { FeatureFlags } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { cn, formatTimestamp } from '../../lib/utils';

export const SystemHealthTab: React.FC = () => {
  const { featureFlags, toggleFeatureFlag, auditEvents, addToast } = useWorkspaceStore();
  const [logFilter, setLogFilter] = useState<'All' | 'VDR' | 'Policy' | 'Access' | 'System'>('All');

  const flagItems: Array<{
    key: keyof FeatureFlags;
    label: string;
    description: string;
  }> = [
    {
      key: 'aiSubstringValidation',
      label: 'Enable AI Substring Validation',
      description: 'Cross-check LLM-generated compliance findings against exact verbatim spans in source filings.',
    },
    {
      key: 'presidioPiiMasking',
      label: 'Enable Presidio PII Masking',
      description: 'Automatically redact SSNs, EINs, and custodian routing identifiers prior to chat context injection.',
    },
    {
      key: 'precedentLookup',
      label: 'Enable Precedent Lookup',
      description: 'Surface historical FINRA disciplinary precedents and prior CCO disposition memos during review.',
    },
  ];

  const services = [
    { name: 'Document Ingestion & OCR Pipeline', status: 'Operational', latency: '42 ms', uptime: '99.98%' },
    { name: 'SEC 17a-4 WORM Archival Vault', status: 'Connected', latency: '18 ms', uptime: '100.00%' },
    { name: 'Policy Lexicon & Substring Engine', status: 'Operational', latency: '64 ms', uptime: '99.95%' },
    { name: 'Presidio PII Entity Redactor', status: featureFlags.presidioPiiMasking ? 'Active' : 'Standby', latency: '31 ms', uptime: '99.97%' },
  ];

  const filteredLogs = auditEvents.filter((e) => logFilter === 'All' || e.category === logFilter);

  return (
    <div className="space-y-6">
      {/* Clear Simulated Telemetry Disclosure */}
      <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-blue-500/30 bg-blue-500/8 text-xs text-slate-700 dark:text-slate-200">
        <Info className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
        <div>
          <span className="font-semibold">Simulated Demonstration Data:</span> The service health metrics, API latency,
          and database telemetry displayed below are simulated frontend demonstration figures for prototype evaluation.
        </div>
      </div>

      {/* Simulated Health Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29]">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>API Latency (p95 · Sim)</span>
            <Activity className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            48 ms
          </div>
          <div className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400">Nominal threshold (&lt; 120 ms)</div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29]">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Database Status (Sim)</span>
            <Database className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-xl font-semibold text-emerald-600 dark:text-emerald-400">Connected</div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono">Primary + WORM Replica</div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29]">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Error Rate (24h · Sim)</span>
            <AlertCircle className="w-4 h-4 text-blue-500" />
          </div>
          <div className="mt-2 text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            0.04%
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">2 transient retries</div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29]">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Services Healthy (Sim)</span>
            <Server className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            4 / 4
          </div>
          <div className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400">All workers responding</div>
        </div>
      </div>

      {/* Feature Flags & Service Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 p-5 rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] space-y-4">
          <div className="flex items-center gap-2">
            <ToggleRight className="w-4 h-4 text-indigo-500" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Compliance Engine Feature Flags
            </h3>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-[#253047]">
            {flagItems.map((item) => {
              const enabled = featureFlags[item.key];
              return (
                <div key={item.key} className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{item.label}</div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    aria-label={item.label}
                    onClick={() => {
                      toggleFeatureFlag(item.key);
                      addToast({
                        type: 'info',
                        title: `${item.label}: ${!enabled ? 'Enabled' : 'Disabled'}`,
                      });
                    }}
                    className={cn(
                      'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors mt-0.5',
                      enabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                    )}
                  >
                    <motion.span
                      layout
                      transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                      className={cn(
                        'inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm',
                        enabled ? 'translate-x-4.5' : 'translate-x-1'
                      )}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 p-5 rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Service Status (Simulated)
          </h3>
          <div className="divide-y divide-slate-200 dark:divide-[#253047] text-xs">
            {services.map((svc) => (
              <div key={svc.name} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-slate-900 dark:text-slate-100">{svc.name}</div>
                  <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                    Latency {svc.latency} · Uptime {svc.uptime}
                  </div>
                </div>
                <span
                  className={cn(
                    'font-medium whitespace-nowrap',
                    svc.status === 'Standby'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  )}
                >
                  {svc.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filterable Activity Log */}
      <div className="rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-[#253047] flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Administrative & System Event Log
          </h3>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#090D16] border border-slate-200 dark:border-[#253047]">
            {(['All', 'VDR', 'Policy', 'Access', 'System'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setLogFilter(cat)}
                className={cn(
                  'px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors',
                  logFilter === cat
                    ? 'bg-white dark:bg-[#121A29] text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-[#253047]/60 text-xs">
          {filteredLogs.slice(0, 12).map((ev) => (
            <div key={ev.id} className="px-5 py-3 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-indigo-600 dark:text-indigo-400">{ev.category}</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">{ev.action}</span>
                  <span className="text-slate-400">by {ev.actorName}</span>
                </div>
                <p className="mt-0.5 text-slate-600 dark:text-slate-300 truncate">{ev.details}</p>
              </div>
              <span className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0">
                {formatTimestamp(ev.timestamp)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
