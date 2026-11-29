import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pin,
  Pencil,
  Trash2,
  MessageSquareText,
  Check,
  X,
} from 'lucide-react';
import { ChatThread } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { ConfirmDialog } from '../shared/ConfirmDialog';
import { cn } from '../../lib/utils';

function getThreadGroup(isoDate: string): 'Today' | 'Yesterday' | 'Previous 7 Days' {
  const date = new Date(isoDate);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86400 * 1000;
  const t = date.getTime();
  if (t >= startOfToday) return 'Today';
  if (t >= startOfYesterday) return 'Yesterday';
  return 'Previous 7 Days';
}

export const ChatSidebar: React.FC = () => {
  const {
    chatThreads,
    activeThreadId,
    selectThread,
    createThread,
    renameThread,
    togglePinThread,
    deleteThread,
    addToast,
  } = useWorkspaceStore();

  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ChatThread | null>(null);

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = chatThreads.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.messages.some((m) => m.content.toLowerCase().includes(q))
    );

    const pinned = filtered.filter((t) => t.pinned);
    const unpinned = filtered.filter((t) => !t.pinned);

    const buckets: Record<'Today' | 'Yesterday' | 'Previous 7 Days', ChatThread[]> = {
      Today: [],
      Yesterday: [],
      'Previous 7 Days': [],
    };

    unpinned.forEach((thr) => {
      buckets[getThreadGroup(thr.updatedAt)].push(thr);
    });

    return { pinned, buckets };
  }, [chatThreads, query]);

  const renderThreadRow = (thread: ChatThread) => {
    const isActive = thread.id === activeThreadId;
    return (
      <div
        key={thread.id}
        className={cn(
          'group flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors',
          isActive
            ? 'bg-indigo-600/12 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300 font-medium'
            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
        )}
      >
        {editingId === thread.id ? (
          <div className="flex items-center gap-1 flex-1 min-w-0">
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  renameThread(thread.id, editTitle);
                  setEditingId(null);
                }
                if (e.key === 'Escape') setEditingId(null);
              }}
              autoFocus
              className="w-full px-1.5 py-0.5 text-xs rounded border border-indigo-500 bg-white dark:bg-[#090D16] text-slate-900 dark:text-slate-100 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                renameThread(thread.id, editTitle);
                setEditingId(null);
              }}
              className="p-0.5 text-emerald-500"
              aria-label="Save thread title"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="p-0.5 text-slate-400"
              aria-label="Cancel rename"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => selectThread(thread.id)}
              className="flex items-center gap-2 flex-1 min-w-0 text-left"
            >
              <MessageSquareText className="w-3.5 h-3.5 shrink-0 opacity-70" />
              <span className="truncate">{thread.title}</span>
            </button>

            <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                title={thread.pinned ? 'Unpin' : 'Pin'}
                onClick={() => togglePinThread(thread.id)}
                className={cn(
                  'p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700',
                  thread.pinned ? 'text-indigo-500' : 'text-slate-400'
                )}
              >
                <Pin className="w-3 h-3" />
              </button>
              <button
                type="button"
                title="Rename"
                onClick={() => {
                  setEditingId(thread.id);
                  setEditTitle(thread.title);
                }}
                className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <Pencil className="w-3 h-3" />
              </button>
              <button
                type="button"
                title="Delete"
                onClick={() => setDeleteTarget(thread)}
                className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/70 dark:bg-[#0D1320]/60 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-[#253047]">
      <div className="p-3 border-b border-slate-200 dark:border-[#253047] space-y-2.5">
        <button
          type="button"
          onClick={() => createThread()}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          New Compliance Thread
        </button>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search conversations..."
            className="w-full h-8 pl-8 pr-2.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-4">
        {grouped.pinned.length > 0 && (
          <div className="space-y-1">
            <div className="px-2 text-[11px] font-medium text-slate-400 dark:text-slate-500 flex items-center gap-1">
              <Pin className="w-3 h-3" />
              Pinned
            </div>
            {grouped.pinned.map(renderThreadRow)}
          </div>
        )}

        {(['Today', 'Yesterday', 'Previous 7 Days'] as const).map((group) => {
          const items = grouped.buckets[group];
          if (items.length === 0) return null;
          return (
            <div key={group} className="space-y-1">
              <div className="px-2 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                {group}
              </div>
              {items.map(renderThreadRow)}
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteThread(deleteTarget.id);
            addToast({ type: 'info', title: 'Conversation deleted' });
          }
        }}
        title="Delete Conversation"
        description={`Delete "${deleteTarget?.title ?? ''}" from your local chat history?`}
        confirmLabel="Delete"
      />
    </div>
  );
};
