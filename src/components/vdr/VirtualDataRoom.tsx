import React, { useMemo, useRef, useState } from 'react';
import {
  Search,
  UploadCloud,
  LayoutGrid,
  List,
  Trash2,
  Download,
  Pencil,
  Shield,
  History,
  FileText,
  FileJson,
  FileCode2,
  Image as ImageIcon,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Check,
  X,
} from 'lucide-react';
import { DocumentType, SecurityTag, VdrDocument } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { FolderTree } from './FolderTree';
import { DocumentPreviewPanel } from './DocumentPreviewPanel';
import { PermissionModal } from './PermissionModal';
import { AuditLogDrawer } from './AuditLogDrawer';
import { UploadModal } from './UploadModal';
import { ConfirmDialog } from '../shared/ConfirmDialog';
import { cn, formatBytes, formatRelativeTime, getSecurityTagColor } from '../../lib/utils';

type SortField = 'name' | 'date' | 'type' | 'sensitivity';

const SENSITIVITY_RANK: Record<SecurityTag, number> = {
  Restricted: 4,
  Confidential: 3,
  'Internal Only': 2,
  Public: 1,
};

function inferDocType(fileName: string): DocumentType {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.json')) return 'json';
  if (lower.endsWith('.md') || lower.endsWith('.markdown')) return 'markdown';
  if (lower.endsWith('.pdf')) return 'pdf';
  if (/\.(png|jpe?g|gif|webp|svg)$/.test(lower)) return 'image';
  return 'text';
}

export const VirtualDataRoom: React.FC = () => {
  const {
    folders,
    documents,
    selectedFolderId,
    selectedDocumentId,
    selectFolder,
    selectDocument,
    addDocument,
    renameDocument,
    deleteDocuments,
    recordAuditEvent,
    settings,
    addToast,
  } = useWorkspaceStore();

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortField>('date');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ name: string; pct: number } | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [permDoc, setPermDoc] = useState<VdrDocument | null>(null);
  const [auditOpen, setAuditOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [deleteConfirmIds, setDeleteConfirmIds] = useState<string[] | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Build folder breadcrumb chain
  const breadcrumbs = useMemo(() => {
    if (selectedFolderId === 'all') return [];
    const chain = [];
    let curr = folders.find((f) => f.id === selectedFolderId);
    while (curr) {
      chain.unshift(curr);
      curr = curr.parentId ? folders.find((f) => f.id === curr?.parentId) : undefined;
    }
    return chain;
  }, [folders, selectedFolderId]);

  // Collect folder + nested subfolder IDs
  const allowedFolderIds = useMemo(() => {
    if (selectedFolderId === 'all') return null;
    const collect = (id: string): string[] => {
      const children = folders.filter((f) => f.parentId === id).map((f) => f.id);
      return [id, ...children.flatMap(collect)];
    };
    return new Set(collect(selectedFolderId));
  }, [folders, selectedFolderId]);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = documents.filter((d) => {
      if (allowedFolderIds && !allowedFolderIds.has(d.folderId)) return false;
      if (q) {
        return (
          d.name.toLowerCase().includes(q) ||
          d.securityTag.toLowerCase().includes(q) ||
          d.uploadedBy.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'type':
          return a.type.localeCompare(b.type);
        case 'sensitivity':
          return SENSITIVITY_RANK[b.securityTag] - SENSITIVITY_RANK[a.securityTag];
        case 'date':
        default:
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
    });
  }, [documents, allowedFolderIds, search, sortBy]);

  const selectedDoc = useMemo(
    () => documents.find((d) => d.id === selectedDocumentId) ?? null,
    [documents, selectedDocumentId]
  );

  const simulateUploadFiles = (
    files: FileList | File[],
    overrideFolderId?: string,
    overrideSecurityTag?: SecurityTag
  ) => {
    const fileArr = Array.from(files);
    if (!fileArr.length) return;

    const targetFolderId =
      overrideFolderId ??
      (selectedFolderId === 'all' ? folders[0]?.id ?? 'fld_root_agreements' : selectedFolderId);
    const chosenTag = overrideSecurityTag ?? settings.defaultClassification;

    fileArr.forEach((file, idx) => {
      const docType = inferDocType(file.name);
      const reader = new FileReader();

      reader.onload = () => {
        let pct = 15;
        setUploadProgress({ name: file.name, pct });

        const interval = setInterval(() => {
          pct += 25;
          if (pct >= 100) {
            clearInterval(interval);
            setUploadProgress(null);

            const rawResult = typeof reader.result === 'string' ? reader.result : '';
            const content =
              docType === 'image'
                ? `Uploaded visual compliance asset (${file.name}).`
                : rawResult || `Uploaded document ${file.name} (${formatBytes(file.size)})`;

            const lower = content.toLowerCase();
            const hasPromissory = lower.includes('guaranteed') || lower.includes('risk-free');

            addDocument({
              folderId: targetFolderId,
              name: file.name,
              type: docType,
              sizeBytes: file.size || 24500,
              uploadedBy: settings.displayName,
              securityTag: chosenTag,
              complianceStatus: hasPromissory ? 'Flagged' : 'Compliant',
              content,
              imageDataUrl: docType === 'image' ? rawResult : undefined,
              mimeType: file.type || 'text/plain',
              flaggedSections: hasPromissory
                ? [
                    {
                      id: `flg_up_${Date.now()}`,
                      ruleId: 'FINRA-2210',
                      excerpt: lower.includes('guaranteed') ? 'guaranteed' : 'risk-free',
                      severity: 'Critical',
                      explanation: 'Automated intake scan detected potential promissory return wording.',
                      lineRef: 'Intake Scan',
                    },
                  ]
                : [],
            });

            if (idx === fileArr.length - 1) {
              addToast({
                type: 'success',
                title: `Uploaded ${fileArr.length} file${fileArr.length > 1 ? 's' : ''}`,
                message: hasPromissory ? 'Compliance scan flagged potential FINRA-2210 language.' : 'Scan passed cleanly.',
              });
            }
          } else {
            setUploadProgress({ name: file.name, pct });
          }
        }, 120);
      };

      if (docType === 'image') {
        reader.readAsDataURL(file);
      } else if (docType === 'pdf') {
        // Provide readable fallback text for binary PDF uploads while retaining name & size
        setTimeout(() => {
          setUploadProgress({ name: file.name, pct: 60 });
          setTimeout(() => {
            setUploadProgress(null);
            addDocument({
              folderId: targetFolderId,
              name: file.name,
              type: 'pdf',
              sizeBytes: file.size || 128400,
              uploadedBy: settings.displayName,
              securityTag: chosenTag,
              complianceStatus: 'Compliant',
              content: `UPLOADED PDF DOCUMENT: ${file.name}\nSize: ${formatBytes(file.size)}\nUploaded by: ${settings.displayName}\n\nAutomated SEC Rule 17a-4 intake checksum generated and archived cleanly.`,
              mimeType: 'application/pdf',
              flaggedSections: [],
            });
            addToast({ type: 'success', title: `Uploaded ${file.name}` });
          }, 260);
        }, 120);
      } else {
        reader.readAsText(file);
      }
    });
  };

  const handleDownload = (doc: VdrDocument) => {
    const blob = new Blob([doc.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.name.replace(/\.pdf$/i, '.txt');
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    recordAuditEvent({
      documentId: doc.id,
      documentName: doc.name,
      action: 'Downloaded',
      actorName: settings.displayName,
      actorRole: 'Admin',
      actorAvatar: '/src/assets/images/avatar_alex_mercer_1795947966673.jpg',
      details: `Downloaded copy of ${doc.name} (${doc.securityTag}).`,
      category: 'VDR',
    });
    addToast({ type: 'info', title: `Downloaded ${doc.name}` });
  };

  const toggleSelectId = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const getFileIcon = (type: DocumentType) => {
    switch (type) {
      case 'json':
        return <FileJson className="w-4 h-4 text-amber-500 shrink-0" />;
      case 'markdown':
        return <FileCode2 className="w-4 h-4 text-indigo-500 shrink-0" />;
      case 'image':
        return <ImageIcon className="w-4 h-4 text-emerald-500 shrink-0" />;
      case 'pdf':
        return <FileSpreadsheet className="w-4 h-4 text-red-500 shrink-0" />;
      default:
        return <FileText className="w-4 h-4 text-blue-500 shrink-0" />;
    }
  };

  return (
    <div className="h-[calc(100vh-3.5rem)] flex flex-col">
      {/* VDR Top Action Bar */}
      <div className="px-4 lg:px-6 py-3 border-b border-slate-200 dark:border-[#253047] bg-white dark:bg-[#0D1320] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 text-xs min-w-0">
          <button
            type="button"
            onClick={() => selectFolder('all')}
            className={cn(
              'font-medium hover:text-indigo-500 transition-colors whitespace-nowrap',
              selectedFolderId === 'all' ? 'text-slate-900 dark:text-slate-100' : 'text-slate-500'
            )}
          >
            Virtual Data Room
          </button>
          {breadcrumbs.map((crumb) => (
            <React.Fragment key={crumb.id}>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <button
                type="button"
                onClick={() => selectFolder(crumb.id)}
                className="font-medium text-slate-900 dark:text-slate-100 hover:text-indigo-500 truncate max-w-[160px]"
              >
                {crumb.name}
              </button>
            </React.Fragment>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setAuditOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 whitespace-nowrap"
          >
            <History className="w-3.5 h-3.5" />
            Audit Timeline
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) simulateUploadFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => setUploadModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-medium transition-all shadow-sm shadow-violet-600/20 whitespace-nowrap"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            Upload Files
          </button>
        </div>
      </div>

      {/* 3-Pane Workspace */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Folder Tree */}
        <div className="lg:col-span-3 xl:col-span-2 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-[#253047] bg-slate-50/70 dark:bg-[#0D1320]/60 min-h-[180px] lg:min-h-0 overflow-hidden">
          <FolderTree />
        </div>

        {/* Center File Explorer */}
        <div
          className={cn(
            'lg:col-span-5 xl:col-span-6 flex flex-col min-h-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16] relative',
            isDragging && 'ring-2 ring-inset ring-indigo-500 bg-indigo-500/5'
          )}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files?.length) {
              simulateUploadFiles(e.dataTransfer.files);
            }
          }}
        >
          {/* Explorer Toolbar */}
          <div className="p-3 border-b border-slate-200 dark:border-[#253047] flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter documents by name, tag, or owner..."
                className="w-full h-8 pl-8 pr-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#121A29] text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortField)}
                aria-label="Sort documents"
                className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#121A29] text-xs text-slate-700 dark:text-slate-200 focus:outline-none"
              >
                <option value="date">Sort: Recent</option>
                <option value="name">Sort: Name</option>
                <option value="type">Sort: Type</option>
                <option value="sensitivity">Sort: Sensitivity</option>
              </select>

              <div className="flex items-center p-0.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#121A29]">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  className={cn(
                    'p-1 rounded-md transition-colors',
                    viewMode === 'list' ? 'bg-white dark:bg-[#253047] text-indigo-500' : 'text-slate-400'
                  )}
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={cn(
                    'p-1 rounded-md transition-colors',
                    viewMode === 'grid' ? 'bg-white dark:bg-[#253047] text-indigo-500' : 'text-slate-400'
                  )}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Multi-Select Bulk Action Bar */}
          {selectedIds.length > 0 && (
            <div className="px-4 py-2 bg-indigo-600/10 border-b border-indigo-500/25 flex items-center justify-between text-xs">
              <span className="font-medium text-indigo-600 dark:text-indigo-300 tabular-nums">
                {selectedIds.length} document{selectedIds.length > 1 ? 's' : ''} selected
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    selectedIds.forEach((id) => {
                      const doc = documents.find((d) => d.id === id);
                      if (doc) handleDownload(doc);
                    });
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white dark:bg-[#121A29] border border-slate-200 dark:border-[#253047] text-slate-700 dark:text-slate-200 hover:bg-slate-50"
                >
                  <Download className="w-3 h-3" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteConfirmIds(selectedIds)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-600 text-white hover:bg-red-500"
                >
                  <Trash2 className="w-3 h-3" />
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 px-1"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {/* Upload Progress Simulation Bar */}
          {uploadProgress && (
            <div className="px-4 py-2.5 border-b border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#121A29] space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                  Encrypting & scanning {uploadProgress.name}...
                </span>
                <span className="font-mono text-indigo-500 tabular-nums">{uploadProgress.pct}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-indigo-500 transition-all duration-150"
                  style={{ width: `${uploadProgress.pct}%` }}
                />
              </div>
            </div>
          )}

          {/* Explorer Content */}
          <div className="flex-1 overflow-y-auto p-3">
            {filteredDocs.length === 0 ? (
              <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-200 dark:border-[#253047] rounded-xl">
                <UploadCloud className="w-8 h-8 text-slate-400 mb-2" />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  {search ? 'No matching documents' : 'Folder is empty'}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                  Drag and drop PDF, Markdown, JSON, or text files here, or click Upload Files.
                </p>
              </div>
            ) : viewMode === 'list' ? (
              <div className="border border-slate-200 dark:border-[#253047] rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#0D1320] text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 pl-3 pr-2 w-8">
                        <input
                          type="checkbox"
                          checked={selectedIds.length > 0 && selectedIds.length === filteredDocs.length}
                          onChange={(e) =>
                            setSelectedIds(e.target.checked ? filteredDocs.map((d) => d.id) : [])
                          }
                          aria-label="Select all documents"
                          className="rounded accent-indigo-600"
                        />
                      </th>
                      <th className="py-2.5 px-2">Document</th>
                      <th className="py-2.5 px-2 hidden sm:table-cell">Classification</th>
                      <th className="py-2.5 px-2 hidden md:table-cell">Status</th>
                      <th className="py-2.5 px-2 text-right hidden xl:table-cell">Modified</th>
                      <th className="py-2.5 pr-3 pl-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#253047]/60">
                    {filteredDocs.map((doc) => {
                      const isActive = doc.id === selectedDocumentId;
                      return (
                        <tr
                          key={doc.id}
                          onClick={() => selectDocument(doc.id)}
                          className={cn(
                            'cursor-pointer transition-colors',
                            isActive
                              ? 'bg-indigo-600/8 dark:bg-indigo-500/12'
                              : 'hover:bg-slate-50 dark:hover:bg-[#121A29]/80'
                          )}
                        >
                          <td className="py-2.5 pl-3 pr-2" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={selectedIds.includes(doc.id)}
                              onChange={() => toggleSelectId(doc.id)}
                              aria-label={`Select ${doc.name}`}
                              className="rounded accent-indigo-600"
                            />
                          </td>
                          <td className="py-2.5 px-2 max-w-[230px]">
                            {renamingId === doc.id ? (
                              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="text"
                                  value={renameValue}
                                  onChange={(e) => setRenameValue(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' && renameValue.trim()) {
                                      renameDocument(doc.id, renameValue);
                                      setRenamingId(null);
                                      addToast({ type: 'success', title: 'Document renamed' });
                                    }
                                    if (e.key === 'Escape') setRenamingId(null);
                                  }}
                                  autoFocus
                                  className="w-full px-1.5 py-0.5 text-xs rounded border border-indigo-500 bg-white dark:bg-[#090D16] focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (renameValue.trim()) {
                                      renameDocument(doc.id, renameValue);
                                      addToast({ type: 'success', title: 'Document renamed' });
                                    }
                                    setRenamingId(null);
                                  }}
                                  className="text-emerald-500 p-0.5"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setRenamingId(null)}
                                  className="text-slate-400 p-0.5"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2.5 min-w-0">
                                {getFileIcon(doc.type)}
                                <div className="min-w-0">
                                  <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                                    {doc.name}
                                  </div>
                                  <div className="text-[11px] text-slate-400 tabular-nums">
                                    {formatBytes(doc.sizeBytes)} · {doc.uploadedBy}
                                  </div>
                                </div>
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-2 hidden sm:table-cell whitespace-nowrap">
                            <span className={cn('font-medium', getSecurityTagColor(doc.securityTag))}>
                              {doc.securityTag}
                            </span>
                          </td>
                          <td className="py-2.5 px-2 hidden md:table-cell whitespace-nowrap">
                            <span className="inline-flex items-center gap-1">
                              {doc.complianceStatus === 'Flagged' ? (
                                <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                              ) : (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                              )}
                              <span
                                className={
                                  doc.complianceStatus === 'Flagged'
                                    ? 'text-red-600 dark:text-red-400 font-medium'
                                    : doc.complianceStatus === 'Pending Review'
                                    ? 'text-amber-600 dark:text-amber-400 font-medium'
                                    : 'text-emerald-600 dark:text-emerald-400 font-medium'
                                }
                              >
                                {doc.complianceStatus}
                              </span>
                            </span>
                          </td>
                          <td className="py-2.5 px-2 text-right text-slate-500 dark:text-slate-400 tabular-nums hidden xl:table-cell whitespace-nowrap">
                            {formatRelativeTime(doc.updatedAt)}
                          </td>
                          <td className="py-2.5 pr-3 pl-2 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                title="Permissions"
                                onClick={() => setPermDoc(doc)}
                                className="p-1 rounded text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                <Shield className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Rename"
                                onClick={() => {
                                  setRenamingId(doc.id);
                                  setRenameValue(doc.name);
                                }}
                                className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Download"
                                onClick={() => handleDownload(doc)}
                                className="p-1 rounded text-slate-400 hover:text-emerald-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Delete"
                                onClick={() => setDeleteConfirmIds([doc.id])}
                                className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredDocs.map((doc) => {
                  const isActive = doc.id === selectedDocumentId;
                  return (
                    <div
                      key={doc.id}
                      onClick={() => selectDocument(doc.id)}
                      className={cn(
                        'p-3.5 rounded-xl border cursor-pointer transition-colors space-y-2.5',
                        isActive
                          ? 'border-indigo-500 bg-indigo-500/8'
                          : 'border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] hover:border-slate-300 dark:hover:border-slate-600'
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {getFileIcon(doc.type)}
                          <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                            {doc.name}
                          </span>
                        </div>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(doc.id)}
                          onClick={(e) => e.stopPropagation()}
                          onChange={() => toggleSelectId(doc.id)}
                          aria-label={`Select ${doc.name}`}
                          className="rounded accent-indigo-600 shrink-0"
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span className={cn('font-medium', getSecurityTagColor(doc.securityTag))}>
                          {doc.securityTag}
                        </span>
                        <span className="tabular-nums">{formatBytes(doc.sizeBytes)}</span>
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-[#253047] flex items-center justify-between text-[11px]">
                        <span
                          className={
                            doc.complianceStatus === 'Flagged'
                              ? 'text-red-500 font-medium'
                              : 'text-emerald-500 font-medium'
                          }
                        >
                          {doc.complianceStatus}
                        </span>
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => setPermDoc(doc)}
                            className="p-1 text-slate-400 hover:text-indigo-500"
                            title="Permissions"
                          >
                            <Shield className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownload(doc)}
                            className="p-1 text-slate-400 hover:text-emerald-500"
                            title="Download"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Document Preview Panel */}
        <div className="lg:col-span-4 xl:col-span-4 bg-white dark:bg-[#0D1320] min-h-[340px] lg:min-h-0 overflow-hidden">
          <DocumentPreviewPanel
            doc={selectedDoc}
            onOpenPermissions={(doc) => setPermDoc(doc)}
            onOpenAudit={() => setAuditOpen(true)}
            onDownload={handleDownload}
          />
        </div>
      </div>

      <PermissionModal doc={permDoc} open={!!permDoc} onClose={() => setPermDoc(null)} />
      <AuditLogDrawer open={auditOpen} onClose={() => setAuditOpen(false)} documentId={selectedDoc?.id} />
      <UploadModal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        defaultFolderId={selectedFolderId}
        onUploadConfirmed={(files, folderId, tag) => simulateUploadFiles(files, folderId, tag)}
      />
      <ConfirmDialog
        open={!!deleteConfirmIds}
        onClose={() => setDeleteConfirmIds(null)}
        onConfirm={() => {
          if (deleteConfirmIds) {
            deleteDocuments(deleteConfirmIds);
            setSelectedIds((prev) => prev.filter((id) => !deleteConfirmIds.includes(id)));
            addToast({
              type: 'info',
              title: `Deleted ${deleteConfirmIds.length} document${deleteConfirmIds.length > 1 ? 's' : ''}`,
            });
          }
        }}
        title="Delete Document"
        description={`Permanently delete ${deleteConfirmIds?.length ?? 0} selected document(s) from the Virtual Data Room?`}
        confirmLabel="Delete"
      />
    </div>
  );
};
