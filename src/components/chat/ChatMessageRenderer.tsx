import React, { useState } from 'react';
import { Copy, Check, ThumbsUp, ThumbsDown, RotateCcw, Pencil, BookOpen, ExternalLink, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ChatMessage, Citation } from '../../types';
import { CITATION_LIBRARY } from '../../data/mockChats';
import { cn, formatTimestamp } from '../../lib/utils';

interface ChatMessageRendererProps {
  message: ChatMessage;
  isStreamingThis?: boolean;
  highlightQuery?: string;
  onCopy: (text: string) => void;
  onFeedback: (msgId: string, fb: 'up' | 'down') => void;
  onRegenerate: (msgId: string) => void;
  onEditPrompt: (msgId: string, newText: string) => void;
  onOpenLinkedDoc: (docId: string) => void;
}

const ALL_CITATIONS = Object.values(CITATION_LIBRARY);

export const ChatMessageRenderer: React.FC<ChatMessageRendererProps> = ({
  message,
  isStreamingThis,
  highlightQuery = '',
  onCopy,
  onFeedback,
  onRegenerate,
  onEditPrompt,
  onOpenLinkedDoc,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeCitation, setActiveCitation] = useState<Citation | null>(null);
  const [editing, setEditing] = useState(false);
  const [draftText, setDraftText] = useState(message.content);

  const handleCopyText = (text: string, id = 'msg') => {
    navigator.clipboard?.writeText(text);
    onCopy(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const findCitationByLabel = (bracketLabel: string): Citation | undefined => {
    const clean = bracketLabel.replace(/^\[|\]$/g, '').trim();
    return (
      message.citations?.find((c) => c.label.toLowerCase() === clean.toLowerCase()) ||
      ALL_CITATIONS.find((c) => c.label.toLowerCase() === clean.toLowerCase())
    );
  };

  const renderInlineTokens = (text: string): React.ReactNode => {
    // Split on citation brackets [FINRA Rule 2210 §4], inline code `...`, or bold **...**
    const tokenRegex = /(\[(?:FINRA|SEC|Reg)[^\]]+\]|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
    const parts = text.split(tokenRegex);
    return parts.map((part, i) => {
      if (part.startsWith('[') && part.endsWith(']')) {
        const cit = findCitationByLabel(part);
        if (cit) {
          return (
            <button
              key={i}
              type="button"
              onClick={() => setActiveCitation((prev) => (prev?.id === cit.id ? null : cit))}
              className="inline-flex items-center gap-1 mx-0.5 px-1.5 py-0.5 rounded bg-indigo-500/12 border border-indigo-500/30 text-[11px] font-mono font-medium text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 transition-colors align-baseline"
            >
              <BookOpen className="w-2.5 h-2.5" />
              {cit.label}
            </button>
          );
        }
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={i}
            className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 font-mono text-[11px]"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-semibold text-slate-900 dark:text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return (
          <em key={i} className="italic text-slate-600 dark:text-slate-300">
            {part.slice(1, -1)}
          </em>
        );
      }
      if (highlightQuery) {
        const escaped = highlightQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const splitHighlight = part.split(new RegExp(`(${escaped})`, 'gi'));
        return (
          <React.Fragment key={i}>
            {splitHighlight.map((chunk, ci) =>
              chunk.toLowerCase() === highlightQuery.toLowerCase() ? (
                <mark
                  key={ci}
                  className="px-0.5 rounded bg-amber-400/35 text-slate-950 dark:text-white font-medium"
                >
                  {chunk}
                </mark>
              ) : (
                <React.Fragment key={ci}>{chunk}</React.Fragment>
              )
            )}
          </React.Fragment>
        );
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  const renderMarkdownBody = (content: string) => {
    const lines = content.split('\n');
    const nodes: React.ReactNode[] = [];
    let codeBuffer: string[] | null = null;
    let codeLang = '';
    let tableBuffer: string[] = [];

    const flushTable = (keyIdx: number) => {
      if (tableBuffer.length < 2) {
        tableBuffer = [];
        return;
      }
      const parseRow = (row: string) =>
        row
          .split('|')
          .map((c) => c.trim())
          .filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
      const headers = parseRow(tableBuffer[0]);
      const rows = tableBuffer.slice(2).map(parseRow);
      nodes.push(
        <div key={`tbl_${keyIdx}`} className="my-3 overflow-x-auto rounded-lg border border-slate-200 dark:border-[#253047]">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 dark:bg-[#090D16] border-b border-slate-200 dark:border-[#253047]">
                {headers.map((h, hi) => (
                  <th key={hi} className="py-2 px-3 font-semibold text-slate-800 dark:text-slate-200">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#253047]">
              {rows.map((r, ri) => (
                <tr key={ri} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  {r.map((cell, ci) => (
                    <td key={ci} className="py-2 px-3 text-slate-700 dark:text-slate-300">
                      {renderInlineTokens(cell)}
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
      if (line.startsWith('```')) {
        if (tableBuffer.length > 0) flushTable(idx);
        if (codeBuffer === null) {
          codeLang = line.slice(3).trim() || 'json';
          codeBuffer = [];
        } else {
          const codeStr = codeBuffer.join('\n');
          const blockId = `code_${idx}`;
          nodes.push(
            <div key={blockId} className="my-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-950 overflow-hidden">
              <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[11px] font-mono text-slate-400">
                <span>{codeLang}</span>
                <button
                  type="button"
                  onClick={() => handleCopyText(codeStr, blockId)}
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  {copiedId === blockId ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copiedId === blockId ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="p-3 text-xs font-mono text-slate-100 overflow-x-auto">{codeStr}</pre>
            </div>
          );
          codeBuffer = null;
        }
        return;
      }

      if (codeBuffer !== null) {
        codeBuffer.push(line);
        return;
      }

      if (line.trim().startsWith('|')) {
        tableBuffer.push(line);
        return;
      } else if (tableBuffer.length > 0) {
        flushTable(idx);
      }

      if (line.startsWith('### ')) {
        nodes.push(
          <h4 key={idx} className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1 mb-2">
            {renderInlineTokens(line.slice(4))}
          </h4>
        );
      } else if (/^\d+\.\s/.test(line)) {
        const num = line.match(/^(\d+\.)\s/)?.[1];
        const rest = line.replace(/^\d+\.\s/, '');
        nodes.push(
          <div key={idx} className="flex items-start gap-2 my-1.5 text-[13px] leading-relaxed">
            <span className="font-mono text-xs font-semibold text-indigo-500 mt-0.5 shrink-0">{num}</span>
            <span>{renderInlineTokens(rest)}</span>
          </div>
        );
      } else if (line.startsWith('- ')) {
        nodes.push(
          <div key={idx} className="flex items-start gap-2 my-1 text-[13px] leading-relaxed pl-1">
            <span className="text-indigo-500 mt-1">•</span>
            <span>{renderInlineTokens(line.slice(2))}</span>
          </div>
        );
      } else if (line.trim() === '') {
        nodes.push(<div key={idx} className="h-2" />);
      } else {
        nodes.push(
          <p key={idx} className="text-[13px] leading-relaxed my-1">
            {renderInlineTokens(line)}
          </p>
        );
      }
    });

    if (tableBuffer.length > 0) flushTable(lines.length);
    return nodes;
  };

  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={cn('flex flex-col gap-1.5', isUser ? 'items-end' : 'items-start')}
    >
      <div
        className={cn(
          'max-w-3xl w-full sm:w-auto rounded-xl px-4 py-3 text-slate-700 dark:text-slate-200 shadow-sm',
          isUser
            ? 'bg-gradient-to-br from-indigo-600/12 to-violet-600/12 border border-indigo-500/30 dark:from-indigo-500/20 dark:to-violet-500/15'
            : 'bg-white dark:bg-[#121A29] border border-slate-200 dark:border-[#253047]'
        )}
      >
        <div className="flex items-center justify-between gap-4 mb-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {isUser ? 'Alex Mercer' : 'Glynac Compliance Assistant (Simulated)'}
          </span>
          <span className="font-mono tabular-nums">{formatTimestamp(message.timestamp)}</span>
        </div>

        {/* Attachments */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {message.attachments.map((att) => (
              <span
                key={att.id}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-100 dark:bg-[#090D16] border border-slate-200 dark:border-[#253047] text-[11px] font-mono text-slate-600 dark:text-slate-300"
              >
                {att.name}
              </span>
            ))}
          </div>
        )}

        {editing ? (
          <div className="space-y-2 min-w-[280px] sm:min-w-[420px]">
            <textarea
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              rows={3}
              className="w-full p-2.5 text-xs rounded-lg border border-indigo-500 bg-white dark:bg-[#090D16] text-slate-900 dark:text-slate-100 focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setDraftText(message.content);
                }}
                className="px-2.5 py-1 text-xs rounded border border-slate-200 dark:border-[#253047]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (draftText.trim()) {
                    onEditPrompt(message.id, draftText.trim());
                    setEditing(false);
                  }
                }}
                className="px-3 py-1 text-xs font-medium rounded bg-indigo-600 text-white hover:bg-indigo-500"
              >
                Save & Re-run
              </button>
            </div>
          </div>
        ) : (
          <div>
            {renderMarkdownBody(message.content)}
            {isStreamingThis && (
              <span className="inline-block w-1.5 h-4 ml-1 bg-indigo-500 align-middle animate-pulse" />
            )}
          </div>
        )}

        {/* Clickable Citation Popover Card */}
        <AnimatePresence>
          {activeCitation && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="mt-3 p-3.5 rounded-lg border border-indigo-500/40 bg-slate-50 dark:bg-[#090D16] space-y-2 shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                    {activeCitation.sourceName}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {activeCitation.sectionRef}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveCitation(null)}
                  aria-label="Close citation popover"
                  className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                &ldquo;{activeCitation.excerpt}&rdquo;
              </p>
              <div className="pt-1 flex items-center justify-between gap-2 text-[11px]">
                <span className="text-slate-400">Simulated citation — not verified legal advice</span>
                {activeCitation.linkedDocId && (
                  <button
                    type="button"
                    onClick={() => onOpenLinkedDoc(activeCitation.linkedDocId!)}
                    className="inline-flex items-center gap-1 font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    {activeCitation.docLinkLabel}
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Action Bar */}
      {!isStreamingThis && !editing && (
        <div className="flex items-center gap-1 px-1 text-slate-400">
          <button
            type="button"
            onClick={() => handleCopyText(message.content)}
            title="Copy message"
            className="p-1 rounded hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800/60"
          >
            {copiedId === 'msg' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          {isUser ? (
            <button
              type="button"
              onClick={() => {
                setDraftText(message.content);
                setEditing(true);
              }}
              title="Edit prompt"
              className="p-1 rounded hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800/60"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onRegenerate(message.id)}
                title="Regenerate response"
                className="p-1 rounded hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800/60"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onFeedback(message.id, 'up')}
                title="Helpful"
                className={cn(
                  'p-1 rounded hover:bg-slate-200/60 dark:hover:bg-slate-800/60',
                  message.feedback === 'up' ? 'text-emerald-500' : 'hover:text-slate-700 dark:hover:text-slate-200'
                )}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onFeedback(message.id, 'down')}
                title="Needs improvement"
                className={cn(
                  'p-1 rounded hover:bg-slate-200/60 dark:hover:bg-slate-800/60',
                  message.feedback === 'down' ? 'text-red-500' : 'hover:text-slate-700 dark:hover:text-slate-200'
                )}
              >
                <ThumbsDown className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      )}
    </motion.div>
  );
};
