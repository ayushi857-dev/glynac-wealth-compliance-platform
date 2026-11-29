import React, { useState } from 'react';
import {
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  FolderPlus,
  Pencil,
  Trash2,
  Layers,
  Check,
  X,
} from 'lucide-react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { cn } from '../../lib/utils';
import { ConfirmDialog } from '../shared/ConfirmDialog';

export const FolderTree: React.FC = () => {
  const {
    folders,
    documents,
    selectedFolderId,
    selectFolder,
    createFolder,
    renameFolder,
    deleteFolder,
    addToast,
  } = useWorkspaceStore();

  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    fld_root_agreements: true,
    fld_root_filings: true,
  });
  const [creatingParentId, setCreatingParentId] = useState<string | null | undefined>(undefined);
  const [newFolderName, setNewFolderName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const countDocsRecursive = (folderId: string): number => {
    const direct = documents.filter((d) => d.folderId === folderId).length;
    const children = folders.filter((f) => f.parentId === folderId);
    return direct + children.reduce((sum, child) => sum + countDocsRecursive(child.id), 0);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    createFolder(newFolderName.trim(), creatingParentId ?? null);
    if (creatingParentId) {
      setExpanded((prev) => ({ ...prev, [creatingParentId]: true }));
    }
    addToast({ type: 'success', title: `Folder "${newFolderName.trim()}" created` });
    setNewFolderName('');
    setCreatingParentId(undefined);
  };

  const handleRenameSubmit = (folderId: string) => {
    if (!editingName.trim()) {
      setEditingId(null);
      return;
    }
    renameFolder(folderId, editingName.trim());
    addToast({ type: 'success', title: 'Folder renamed' });
    setEditingId(null);
  };

  const renderFolderBranch = (parentId: string | null, depth = 0) => {
    const branch = folders.filter((f) => f.parentId === parentId);
    return branch.map((folder) => {
      const children = folders.filter((f) => f.parentId === folder.id);
      const hasChildren = children.length > 0;
      const isExpanded = !!expanded[folder.id];
      const isSelected = selectedFolderId === folder.id;
      const docCount = countDocsRecursive(folder.id);

      return (
        <div key={folder.id}>
          <div
            className={cn(
              'group flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs transition-colors',
              isSelected
                ? 'bg-indigo-600/12 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300 font-medium'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50'
            )}
            style={{ paddingLeft: `${8 + depth * 14}px` }}
          >
            <button
              type="button"
              onClick={() => setExpanded((prev) => ({ ...prev, [folder.id]: !isExpanded }))}
              className={cn('p-0.5 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700/60', !hasChildren && 'opacity-30')}
              aria-label={isExpanded ? 'Collapse folder' : 'Expand folder'}
            >
              {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            </button>

            {editingId === folder.id ? (
              <div className="flex items-center gap-1 flex-1 min-w-0">
                <input
                  type="text"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRenameSubmit(folder.id);
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  autoFocus
                  className="w-full px-1.5 py-0.5 text-xs rounded border border-indigo-500 bg-white dark:bg-[#090D16] text-slate-900 dark:text-slate-100 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleRenameSubmit(folder.id)}
                  className="p-0.5 text-emerald-500 hover:text-emerald-400"
                  aria-label="Save rename"
                >
                  <Check className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="p-0.5 text-slate-400 hover:text-slate-200"
                  aria-label="Cancel rename"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => selectFolder(folder.id)}
                  className="flex items-center gap-2 flex-1 min-w-0 text-left"
                >
                  {isExpanded && hasChildren ? (
                    <FolderOpen className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  ) : (
                    <Folder className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                  )}
                  <span className="truncate">{folder.name}</span>
                </button>

                <span className="text-[11px] text-slate-400 tabular-nums shrink-0 group-hover:hidden">
                  {docCount}
                </span>

                <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    title="New subfolder"
                    onClick={() => {
                      setCreatingParentId(folder.id);
                      setNewFolderName('');
                      setExpanded((prev) => ({ ...prev, [folder.id]: true }));
                    }}
                    className="p-1 rounded text-slate-400 hover:text-indigo-500"
                  >
                    <FolderPlus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    title="Rename folder"
                    onClick={() => {
                      setEditingId(folder.id);
                      setEditingName(folder.name);
                    }}
                    className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    title="Delete folder"
                    onClick={() => setDeleteTargetId(folder.id)}
                    className="p-1 rounded text-slate-400 hover:text-red-500"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </>
            )}
          </div>

          {isExpanded && hasChildren && <div className="mt-0.5">{renderFolderBranch(folder.id, depth + 1)}</div>}
        </div>
      );
    });
  };

  const folderToDelete = folders.find((f) => f.id === deleteTargetId);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-[#253047]">
        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">Folders</span>
        <button
          type="button"
          onClick={() => {
            setCreatingParentId(null);
            setNewFolderName('');
          }}
          title="Create root folder"
          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/10 transition-colors"
        >
          <FolderPlus className="w-3.5 h-3.5" />
          New
        </button>
      </div>

      <div className="p-2.5 flex-1 overflow-y-auto space-y-1">
        <button
          type="button"
          onClick={() => selectFolder('all')}
          className={cn(
            'w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-colors',
            selectedFolderId === 'all'
              ? 'bg-indigo-600/12 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300 font-medium'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50'
          )}
        >
          <span className="flex items-center gap-2">
            <Layers className="w-3.5 h-3.5 text-indigo-500" />
            All Documents
          </span>
          <span className="text-[11px] text-slate-400 tabular-nums">{documents.length}</span>
        </button>

        {creatingParentId !== undefined && (
          <form onSubmit={handleCreateSubmit} className="p-2 rounded-lg border border-indigo-500/40 bg-indigo-500/5 space-y-2">
            <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
              {creatingParentId
                ? `Subfolder in ${folders.find((f) => f.id === creatingParentId)?.name ?? 'Folder'}`
                : 'New Root Folder'}
            </div>
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Folder name..."
              autoFocus
              className="w-full px-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16] text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
            />
            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setCreatingParentId(undefined)}
                className="px-2 py-1 text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-2.5 py-1 text-[11px] font-medium rounded bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                Create
              </button>
            </div>
          </form>
        )}

        <div className="pt-1 space-y-0.5">{renderFolderBranch(null)}</div>
      </div>

      <ConfirmDialog
        open={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={() => {
          if (deleteTargetId) {
            deleteFolder(deleteTargetId);
            addToast({ type: 'info', title: `Deleted folder "${folderToDelete?.name}"` });
          }
        }}
        title="Delete Folder"
        description={`Delete "${folderToDelete?.name ?? ''}" and all subfolders and documents inside it? This action cannot be undone.`}
        confirmLabel="Delete Folder"
      />
    </div>
  );
};
