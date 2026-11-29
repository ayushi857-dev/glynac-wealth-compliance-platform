import React, { useMemo, useState } from 'react';
import { Search, Download, Upload, Eye, Flag, ShieldCheck } from 'lucide-react';
import { AuditActionType } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { Avatar } from '../shared/Avatar';
import { cn, formatTimestamp } from '../../lib/utils';

export const RecentActivityPage: React.FC = () => {
  const { auditEvents, selectDocument, setActiveRoute, addToast } = useWorkspaceStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'VDR' | 'Policy' | 'Access' | 'System'>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return auditEvents.filter((ev) => {
      if (categoryFilter !== 'All' && ev.category !== categoryFilter) return false;
      if (q) {
        return (
          ev.actorName.toLowerCase().includes(q) ||
          ev.details.toLowerCase().includes(q) ||
          (ev.documentName ?? '').toLowerCase().includes(q) ||
          ev.action.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [auditEvents, search, categoryFilter]);

  const handleExportCsv = () => {
    const header = 'Timestamp,Category,Action,Actor,Role,Document,Details\n';
    const rows = filtered
      .map(
        (e) =>
          `"${e.timestamp}","${e.category}","${e.action}","${e.actorName}","${e.actorRole}","${e.documentName ?? ''}","${e.details.replace(/"/g, '""')}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'glynac_audit_activity_log.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    addToast({ type: 'success', title: 'Exported audit activity CSV' });
  };

  const getIcon = (action: AuditActionType) => {
    switch (action) {
      case 'Uploaded':
        return <Upload className="w-3.5 h-3.5 text-blue-500" />;
      case 'Viewed':
        return <Eye className="w-3.5 h-3.5 text-slate-400" />;
      case 'Downloaded':
        return <Download className="w-3.5 h-3.5 text-emerald-500" />;
      case 'Flagged':
        return <Flag className="w-3.5 h-3.5 text-red-500" />;
      case 'Permission Changed':
        return <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Workspace Activity & Audit Trail
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Chronological log of document access, compliance flags, RBAC updates, and policy events.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap self-start"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events, actors, or filenames..."
            className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1320] border border-slate-200 dark:border-[#253047]">
          {(['All', 'VDR', 'Policy', 'Access', 'System'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={cn(
                'px-3 py-1 text-xs font-medium rounded-md transition-colors',
                categoryFilter === cat
                  ? 'bg-white dark:bg-[#121A29] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#0D1320] text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#253047]/60">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500 dark:text-slate-400">
                    No activity events match the active filters.
                  </td>
                </tr>
              ) : (
                filtered.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-2 font-medium text-slate-900 dark:text-slate-100">
                        {getIcon(ev.action)}
                        {ev.action}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                      {ev.category}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Avatar name={ev.actorName} src={ev.actorAvatar} size="xs" />
                        <span className="text-slate-700 dark:text-slate-200">{ev.actorName}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 max-w-md">
                      <div className="text-slate-600 dark:text-slate-300">{ev.details}</div>
                      {ev.documentId && ev.documentName && (
                        <button
                          type="button"
                          onClick={() => {
                            selectDocument(ev.documentId!);
                            setActiveRoute('vdr');
                          }}
                          className="mt-0.5 font-mono text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          {ev.documentName}
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap">
                      {formatTimestamp(ev.timestamp)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
