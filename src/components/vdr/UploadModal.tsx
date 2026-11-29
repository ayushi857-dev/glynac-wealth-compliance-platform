import React, { useRef, useState } from 'react';
import { UploadCloud, FileText, X } from 'lucide-react';
import { SecurityTag } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { Modal } from '../shared/Modal';
import { cn, formatBytes } from '../../lib/utils';

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
  defaultFolderId: string;
  onUploadConfirmed: (files: File[], folderId: string, securityTag: SecurityTag) => void;
}

const SECURITY_TAGS: SecurityTag[] = ['Confidential', 'Restricted', 'Internal Only', 'Public'];

export const UploadModal: React.FC<UploadModalProps> = ({
  open,
  onClose,
  defaultFolderId,
  onUploadConfirmed,
}) => {
  const { folders, settings } = useWorkspaceStore();
  const [targetFolderId, setTargetFolderId] = useState(
    defaultFolderId === 'all' ? folders[0]?.id ?? 'fld_root_agreements' : defaultFolderId
  );
  const [securityTag, setSecurityTag] = useState<SecurityTag>(settings.defaultClassification);
  const [queuedFiles, setQueuedFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFilesAdded = (list: FileList | null) => {
    if (!list) return;
    setQueuedFiles((prev) => [...prev, ...Array.from(list)]);
  };

  const handleUpload = () => {
    if (queuedFiles.length === 0) return;
    onUploadConfirmed(queuedFiles, targetFolderId, securityTag);
    setQueuedFiles([]);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        setQueuedFiles([]);
        onClose();
      }}
      title="Upload Documents to Virtual Data Room"
      subtitle="Files undergo simulated FINRA 2210 & PII compliance scanning upon intake."
      size="md"
      footer={
        <>
          <button
            type="button"
            onClick={() => {
              setQueuedFiles([]);
              onClose();
            }}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#253047] text-slate-700 dark:text-slate-300"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={queuedFiles.length === 0}
            onClick={handleUpload}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-40 text-white"
          >
            Upload {queuedFiles.length > 0 ? `(${queuedFiles.length})` : ''}
          </button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="space-y-1.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">Destination Folder</span>
            <select
              value={targetFolderId}
              onChange={(e) => setTargetFolderId(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#090D16]"
            >
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">Security Classification</span>
            <select
              value={securityTag}
              onChange={(e) => setSecurityTag(e.target.value as SecurityTag)}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#090D16]"
            >
              {SECURITY_TAGS.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Drag & Drop Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFilesAdded(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          className={cn(
            'cursor-pointer rounded-xl border-2 border-dashed p-7 text-center transition-colors',
            dragging
              ? 'border-violet-500 bg-violet-500/10'
              : 'border-slate-300 dark:border-[#2E3B59] hover:border-violet-400 bg-slate-50/70 dark:bg-[#090D16]/60'
          )}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => handleFilesAdded(e.target.files)}
          />
          <UploadCloud className="w-8 h-8 mx-auto text-violet-500 mb-2" />
          <p className="font-semibold text-slate-800 dark:text-slate-200">
            Drag and drop files here, or click to browse
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Supports PDF, Markdown (.md), JSON, TXT, and image exhibits
          </p>
        </div>

        {queuedFiles.length > 0 && (
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {queuedFiles.map((file, idx) => (
              <div
                key={`${file.name}_${idx}`}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#0D1322]"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                  <span className="truncate font-medium text-slate-900 dark:text-slate-100">{file.name}</span>
                  <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                    ({formatBytes(file.size)})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setQueuedFiles((prev) => prev.filter((_, i) => i !== idx))}
                  className="p-1 text-slate-400 hover:text-rose-500"
                  aria-label={`Remove ${file.name}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
};
