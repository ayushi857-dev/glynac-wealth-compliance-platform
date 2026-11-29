import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Upload, Eye, Download, Flag, ShieldCheck } from 'lucide-react';
import { AuditActionType } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { Avatar } from '../shared/Avatar';
import { formatTimestamp } from '../../lib/utils';

interface AuditLogDrawerProps {
  open: boolean;
  onClose: () => void;
  documentId?: string;
}

const ACTION_FILTERS: Array<'All' | AuditActionType> = [
  'All',
  'Uploaded',
  'Viewed',
  'Downloaded',
  'Flagged',
  'Permission Changed',
];

export const AuditLogDrawer: React.FC<AuditLogDrawerProps> = ({ open, onClose, documentId }) => {
  const { auditEvents } = useWorkspaceStore();
  const [filter, setFilter] = useState<'All' | AuditActionType>('All');
  const [scopeDocOnly, setScopeDocOnly] = useState(false);

  const filtered = auditEvents.filter((ev) => {
    if (scopeDocOnly && documentId && ev.documentId !== documentId) return false;
    if (filter !== 'All' && ev.action !== filter) return false;
    return true;
  });

  const getActionIcon = (action: AuditActionType) => {
    switch (action) {
      case 'Uploaded':
        return <Upload className="w-3.5 h-3.5 text-cyan-500" />;
      case 'Viewed':
        return <Eye className="w-3.5 h-3.5 text-slate-400" />;
      case 'Downloaded':
        return <Download className="w-3.5 h-3.5 text-emerald-500" />;
      case 'Flagged':
        return <Flag className="w-3.5 h-3.5 text-rose-500" />;
      case 'Permission Changed':
        return <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />;
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/65 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: 420 }}
            animate={{ x: 0 }}
            exit={{ x: 420 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md h-full bg-white/95 dark:bg-[#0D1322]/95 backdrop-blur-xl border-l border-violet-200/70 dark:border-[#253047] flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-[#253047]">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Audit Log Timeline
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Immutable SEC 17a-4 custody & access history
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close audit log"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-slate-200 dark:border-[#253047] space-y-2.5">
              <div className="flex flex-wrap gap-1.5">
                {ACTION_FILTERS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setFilter(item)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
                      filter === item
                        ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white'
                        : 'bg-slate-100 dark:bg-[#121A2E] text-slate-600 dark:text-slate-300 hover:bg-violet-500/10'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              {documentId && (
                <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={scopeDocOnly}
                    onChange={(e) => setScopeDocOnly(e.target.checked)}
                    className="rounded accent-violet-600"
                  />
                  Show events for selected document only
                </label>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {filtered.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
                  No audit events match the current filter.
                </div>
              ) : (
                filtered.map((ev) => (
                  <div key={ev.id} className="relative pl-7 pb-4 border-l border-violet-200 dark:border-[#253047] last:pb-0">
                    <div className="absolute -left-3 top-0 w-6 h-6 rounded-full bg-white dark:bg-[#121A2E] border border-violet-200 dark:border-[#253047] flex items-center justify-center shadow-xs">
                      {getActionIcon(ev.action)}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {ev.action}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {formatTimestamp(ev.timestamp)}
                      </span>
                    </div>

                    {ev.documentName && (
                      <div className="mt-0.5 text-[11px] font-mono text-violet-600 dark:text-cyan-400 truncate">
                        {ev.documentName}
                      </div>
                    )}

                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {ev.details}
                    </p>

                    <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <Avatar name={ev.actorName} src={ev.actorAvatar} size="xs" />
                      <span>{ev.actorName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ev.actorRole}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
