import React, { useMemo, useState } from 'react';
import {
  Download,
  Shield,
  History,
  AlertTriangle,
  FileText,
  ZoomIn,
  ZoomOut,
  MessageSquarePlus,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { SecurityTag, VdrDocument } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { cn, formatBytes, formatTimestamp, getSecurityTagColor, getSeverityColor } from '../../lib/utils';

interface DocumentPreviewPanelProps {
  doc: VdrDocument | null;
  onOpenPermissions: (doc: VdrDocument) => void;
  onOpenAudit: () => void;
  onDownload: (doc: VdrDocument) => void;
}

const SECURITY_TAGS: SecurityTag[] = ['Confidential', 'Public', 'Internal Only', 'Restricted'];

function highlightFlaggedText(text: string, excerpts: string[]): React.ReactNode {
  if (!excerpts.length) return text;
  const escaped = excerpts
    .filter(Boolean)
    .map((ex) => ex.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!escaped.length) return text;

  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, idx) => {
    const isMatch = excerpts.some((ex) => ex.toLowerCase() === part.toLowerCase());
    if (isMatch) {
      return (
        <mark
          key={idx}
          className="px-1 py-0.5 rounded bg-red-500/20 text-red-700 dark:text-red-300 border border-red-500/35 font-medium"
        >
          {part}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderFormattedJson(raw: string): React.ReactNode {
  const lines = raw.split('\n');
  return lines.map((line, i) => {
    const keyMatch = line.match(/^(\s*)"([^"]+)":(.*)$/);
    if (keyMatch) {
      const [, indent, key, rest] = keyMatch;
      const isStr = rest.trim().startsWith('"');
      const isNum = /^\s*-?\d+(\.\d+)?,?\s*$/.test(rest);
      const isBool = /^\s*(true|false|null),?\s*$/.test(rest);
      return (
        <div key={i} className="leading-5">
          <span>{indent}</span>
          <span className="text-indigo-600 dark:text-indigo-300">&quot;{key}&quot;</span>
          <span className="text-slate-500">:</span>
          <span
            className={
              isStr
                ? 'text-emerald-600 dark:text-emerald-300'
                : isNum
                ? 'text-amber-600 dark:text-amber-300'
                : isBool
                ? 'text-blue-600 dark:text-blue-300'
                : 'text-slate-700 dark:text-slate-200'
            }
          >
            {rest}
          </span>
        </div>
      );
    }
    return (
      <div key={i} className="leading-5 text-slate-600 dark:text-slate-300">
        {line}
      </div>
    );
  });
}

function renderSimpleMarkdown(md: string, excerpts: string[]): React.ReactNode {
  const lines = md.split('\n');
  const elements: React.ReactNode[] = [];
  let tableBuffer: string[] = [];

  const flushTable = (keyBase: number) => {
    if (tableBuffer.length < 2) {
      tableBuffer = [];
      return;
    }
    const parseRow = (r: string) =>
      r
        .split('|')
        .map((c) => c.trim())
        .filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
    const headers = parseRow(tableBuffer[0]);
    const rows = tableBuffer.slice(2).map(parseRow);
    elements.push(
      <div key={`tbl_${keyBase}`} className="my-3 overflow-x-auto border border-slate-200 dark:border-[#253047] rounded-lg">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-[#0D1320] border-b border-slate-200 dark:border-[#253047]">
              {headers.map((h, hi) => (
                <th key={hi} className="py-2 px-3 font-semibold text-slate-700 dark:text-slate-200">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-[#253047]">
            {rows.map((row, ri) => (
              <tr key={ri}>
                {row.map((cell, ci) => (
                  <td key={ci} className="py-2 px-3 text-slate-600 dark:text-slate-300 tabular-nums">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
    tableBuffer = [];
  };

  lines.forEach((line, idx) => {
    if (line.trim().startsWith('|')) {
      tableBuffer.push(line);
      return;
    } else if (tableBuffer.length > 0) {
      flushTable(idx);
    }

    if (line.startsWith('# ')) {
      elements.push(
        <h3 key={idx} className="text-base font-bold text-slate-900 dark:text-slate-100 mt-2 mb-2">
          {highlightFlaggedText(line.slice(2), excerpts)}
        </h3>
      );
    } else if (line.startsWith('## ')) {
      elements.push(
        <h4 key={idx} className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mt-4 mb-1.5">
          {highlightFlaggedText(line.slice(3), excerpts)}
        </h4>
      );
    } else if (line.startsWith('- ') || /^\d+\.\s/.test(line)) {
      const cleaned = line.replace(/^(-|\d+\.)\s/, '');
      elements.push(
        <div key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 my-1 pl-1">
          <span className="text-indigo-500 mt-0.5">•</span>
          <span>{highlightFlaggedText(cleaned.replace(/\*\*/g, ''), excerpts)}</span>
        </div>
      );
    } else if (line.trim() === '') {
      elements.push(<div key={idx} className="h-2" />);
    } else {
      elements.push(
        <p key={idx} className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed my-1">
          {highlightFlaggedText(line.replace(/\*\*/g, ''), excerpts)}
        </p>
      );
    }
  });
  if (tableBuffer.length > 0) flushTable(lines.length);

  return elements;
}

export const DocumentPreviewPanel: React.FC<DocumentPreviewPanelProps> = ({
  doc,
  onOpenPermissions,
  onOpenAudit,
  onDownload,
}) => {
  const { updateDocumentTag, createThread, setActiveRoute, addToast } = useWorkspaceStore();
  const [activeTab, setActiveTab] = useState<'preview' | 'metadata'>('preview');
  const [pdfZoom, setPdfZoom] = useState(100);
  const [pdfPage, setPdfPage] = useState(1);

  const flaggedExcerpts = useMemo(
    () => (doc ? doc.flaggedSections.map((f) => f.excerpt) : []),
    [doc]
  );

  if (!doc) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center">
        <FileText className="w-8 h-8 text-slate-400 mb-3" />
        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">No Document Selected</p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xs">
          Select any file from the Virtual Data Room explorer to inspect contents, compliance highlights, and metadata.
        </p>
      </div>
    );
  }

  const handleAnalyzeInChat = () => {
    createThread(`Review: ${doc.name}`, [doc.id]);
    setActiveRoute('chat');
    addToast({ type: 'info', title: 'Document attached to AI Compliance Chat' });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Preview Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-[#253047] space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate" title={doc.name}>
              {doc.name}
            </h3>
            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="uppercase font-mono">{doc.type}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatBytes(doc.sizeBytes)}</span>
              <span aria-hidden="true">·</span>
              <span className={cn('font-medium', getSecurityTagColor(doc.securityTag))}>{doc.securityTag}</span>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onDownload(doc)}
              title="Download document"
              className="p-1.5 rounded-md border border-slate-200 dark:border-[#253047] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onOpenPermissions(doc)}
              title="Manage permissions"
              className="p-1.5 rounded-md border border-slate-200 dark:border-[#253047] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Shield className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onOpenAudit}
              title="View audit log"
              className="p-1.5 rounded-md border border-slate-200 dark:border-[#253047] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <History className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Segmented tabs + AI Action */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-[#090D16] border border-slate-200 dark:border-[#253047]">
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={cn(
                'px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors',
                activeTab === 'preview'
                  ? 'bg-white dark:bg-[#121A29] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              )}
            >
              Document Preview
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('metadata')}
              className={cn(
                'px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors',
                activeTab === 'metadata'
                  ? 'bg-white dark:bg-[#121A29] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              )}
            >
              Metadata & Flags ({doc.flaggedSections.length})
            </button>
          </div>

          <button
            type="button"
            onClick={handleAnalyzeInChat}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-indigo-600/12 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300 hover:bg-indigo-600/20 transition-colors whitespace-nowrap"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            Ask AI
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === 'preview' ? (
          <>
            {/* Flagged Summary Strip if violations exist */}
            {doc.flaggedSections.length > 0 && (
              <div className="p-3 rounded-lg border border-red-500/30 bg-red-500/8 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-red-600 dark:text-red-400">
                  <span className="flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {doc.flaggedSections.length} Compliance Finding{doc.flaggedSections.length > 1 ? 's' : ''} Highlighted
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('metadata')}
                    className="text-[11px] underline hover:no-underline"
                  >
                    Inspect details
                  </button>
                </div>
                <p className="text-[11px] text-red-700/80 dark:text-red-300/80">
                  Triggered rules: {doc.flaggedSections.map((f) => f.ruleId).join(', ')}
                </p>
              </div>
            )}

            {/* Format-Specific Previews */}
            {doc.type === 'pdf' && (
              <div className="rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-100 dark:bg-[#090D16] overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] text-[11px] text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPdfPage(1)}
                      className={cn('px-1.5 py-0.5 rounded', pdfPage === 1 && 'bg-indigo-600 text-white')}
                    >
                      P1
                    </button>
                    <button
                      type="button"
                      onClick={() => setPdfPage(2)}
                      className={cn('px-1.5 py-0.5 rounded', pdfPage === 2 && 'bg-indigo-600 text-white')}
                    >
                      P2
                    </button>
                    <span className="tabular-nums">Page {pdfPage} of 2</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPdfZoom((z) => Math.max(80, z - 10))}
                      aria-label="Zoom out PDF"
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="tabular-nums font-mono">{pdfZoom}%</span>
                    <button
                      type="button"
                      onClick={() => setPdfZoom((z) => Math.min(130, z + 10))}
                      aria-label="Zoom in PDF"
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="p-4 overflow-auto max-h-[460px]">
                  <div
                    className="mx-auto bg-white dark:bg-[#141D2F] border border-slate-200 dark:border-[#253047] rounded shadow-sm p-6 text-slate-800 dark:text-slate-200 origin-top transition-transform"
                    style={{ transform: `scale(${pdfZoom / 100})`, fontSize: '12px', lineHeight: '1.65' }}
                  >
                    <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-[#253047] text-[10px] font-mono text-slate-400">
                      <span>MERIDIAN WEALTH PARTNERS · {doc.securityTag.toUpperCase()}</span>
                      <span>PAGE {pdfPage}</span>
                    </div>
                    {pdfPage === 1 ? (
                      <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed">
                        {highlightFlaggedText(doc.content, flaggedExcerpts)}
                      </pre>
                    ) : (
                      <div className="space-y-3 text-xs">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          EXECUTION & REGULATORY ARCHIVAL ATTESTATION
                        </p>
                        <p className="text-slate-600 dark:text-slate-300">
                          Executed electronically via Meridian Wealth Partners WORM Vault. Cryptographic digest{' '}
                          <span className="font-mono">{doc.checksum}</span> verified for SEC Rule 17a-4 retention.
                        </p>
                        <div className="pt-4 grid grid-cols-2 gap-4 border-t border-slate-200 dark:border-[#253047]">
                          <div>
                            <div className="text-[10px] text-slate-400">CUSTODIAN SIGNATORY</div>
                            <div className="mt-1 font-medium">Alex Mercer, Managing Partner</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-400">SUPERVISORY PRINCIPAL</div>
                            <div className="mt-1 font-medium">Sarah Chen, CCO</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {doc.type === 'markdown' && (
              <div className="p-4 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50/70 dark:bg-[#090D16]/70">
                {renderSimpleMarkdown(doc.content, flaggedExcerpts)}
              </div>
            )}

            {doc.type === 'json' && (
              <div className="p-4 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-950 text-slate-100 font-mono text-[11px] overflow-x-auto">
                {renderFormattedJson(doc.content)}
              </div>
            )}

            {doc.type === 'text' && (
              <div className="p-4 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50/70 dark:bg-[#090D16]/70">
                <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {highlightFlaggedText(doc.content, flaggedExcerpts)}
                </pre>
              </div>
            )}

            {doc.type === 'image' && (
              <div className="rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#090D16] p-4 space-y-3">
                {doc.imageDataUrl ? (
                  <img
                    src={doc.imageDataUrl}
                    alt={doc.name}
                    className="w-full rounded-md border border-slate-200 dark:border-[#253047] object-contain max-h-72"
                  />
                ) : (
                  <div className="rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] p-4">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">
                      HNW Tax-Alpha Strategic Allocation Blueprint
                    </div>
                    <svg viewBox="0 0 420 190" className="w-full h-auto" role="img" aria-label="Portfolio allocation diagram">
                      <rect x="0" y="0" width="420" height="190" rx="8" className="fill-slate-50 dark:fill-[#090D16]" />
                      <g transform="translate(24, 24)">
                        {[
                          { label: 'Direct Indexing Equities', pct: 38, color: '#6366F1', y: 0 },
                          { label: 'Tax-Exempt Municipal Ladder', pct: 28, color: '#3B82F6', y: 30 },
                          { label: 'Private Infrastructure & Credit', pct: 19, color: '#10B981', y: 60 },
                          { label: 'Buffered Options Overlay', pct: 10, color: '#F59E0B', y: 90 },
                          { label: 'Treasury Liquidity', pct: 5, color: '#64748B', y: 120 },
                        ].map((row) => (
                          <g key={row.label} transform={`translate(0, ${row.y})`}>
                            <text x="0" y="12" fontSize="10" className="fill-slate-600 dark:fill-slate-300 font-sans">
                              {row.label}
                            </text>
                            <rect x="175" y="2" width="160" height="12" rx="3" className="fill-slate-200 dark:fill-slate-800" />
                            <rect x="175" y="2" width={row.pct * 3.8} height="12" rx="3" fill={row.color} />
                            <text x="345" y="12" fontSize="10" className="fill-slate-700 dark:fill-slate-200 font-mono">
                              {row.pct}%
                            </text>
                          </g>
                        ))}
                      </g>
                    </svg>
                  </div>
                )}
                <p className="text-xs text-slate-600 dark:text-slate-400">{doc.content}</p>
              </div>
            )}
          </>
        ) : (
          /* Metadata & Flagged Sections Tab */
          <div className="space-y-5">
            <div className="space-y-3">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">Document Properties</div>
              <dl className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs border border-slate-200 dark:border-[#253047] rounded-lg p-3.5 bg-slate-50/50 dark:bg-[#090D16]/50">
                <dt className="text-slate-500 dark:text-slate-400">Compliance Status</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  {doc.complianceStatus === 'Compliant' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                  )}
                  {doc.complianceStatus}
                </dd>

                <dt className="text-slate-500 dark:text-slate-400">Security Classification</dt>
                <dd>
                  <select
                    value={doc.securityTag}
                    onChange={(e) => {
                      updateDocumentTag(doc.id, e.target.value as SecurityTag);
                      addToast({ type: 'success', title: `Classification set to ${e.target.value}` });
                    }}
                    aria-label="Security classification"
                    className="px-2 py-1 text-xs rounded border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                  >
                    {SECURITY_TAGS.map((tag) => (
                      <option key={tag} value={tag}>
                        {tag}
                      </option>
                    ))}
                  </select>
                </dd>

                <dt className="text-slate-500 dark:text-slate-400">Uploaded By</dt>
                <dd className="text-slate-900 dark:text-slate-100">{doc.uploadedBy}</dd>

                <dt className="text-slate-500 dark:text-slate-400">Last Modified</dt>
                <dd className="font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                  {formatTimestamp(doc.updatedAt)}
                </dd>

                <dt className="text-slate-500 dark:text-slate-400">SHA-256 Digest</dt>
                <dd className="font-mono text-[11px] text-slate-600 dark:text-slate-300 truncate">{doc.checksum}</dd>
              </dl>
            </div>

            {/* Flagged Sections */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Flagged Compliance Sections ({doc.flaggedSections.length})
                </span>
                <button
                  type="button"
                  onClick={() => onOpenPermissions(doc)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <Lock className="w-3 h-3" />
                  Edit Access
                </button>
              </div>

              {doc.flaggedSections.length === 0 ? (
                <div className="p-4 rounded-lg border border-slate-200 dark:border-[#253047] text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  Zero regulatory violations detected in automated policy scan.
                </div>
              ) : (
                doc.flaggedSections.map((flag) => {
                  const sev = getSeverityColor(flag.severity);
                  return (
                    <div
                      key={flag.id}
                      className="p-3.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#0D1320] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                          {flag.ruleId}
                        </span>
                        <span className={cn('font-medium', sev.text)}>
                          {flag.severity} {flag.lineRef ? `· ${flag.lineRef}` : ''}
                        </span>
                      </div>
                      <div className="p-2 rounded bg-red-500/8 border border-red-500/20 font-mono text-[11px] text-red-700 dark:text-red-300">
                        &ldquo;{flag.excerpt}&rdquo;
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {flag.explanation}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
