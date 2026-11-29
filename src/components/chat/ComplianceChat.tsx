import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Send,
  Square,
  Paperclip,
  X,
  PanelRight,
  FileText,
  Info,
  Sparkles,
  Search,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ChatAttachment, ChatMessage } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { generateSimulatedComplianceReply } from '../../data/mockChats';
import { ChatSidebar } from './ChatSidebar';
import { ChatMessageRenderer } from './ChatMessageRenderer';
import { cn, formatBytes, generateId } from '../../lib/utils';

const SUGGESTED_PROMPTS = [
  'Review investment agreement',
  'Check guaranteed return clauses',
  'Identify compliance violations',
  'Summarize regulatory requirements',
];

export const ComplianceChat: React.FC = () => {
  const {
    chatThreads,
    activeThreadId,
    documents,
    addMessageToThread,
    updateMessageInThread,
    truncateThreadFromMessage,
    toggleThreadContextDoc,
    selectDocument,
    setActiveRoute,
    addToast,
  } = useWorkspaceStore();

  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [contextPanelOpen, setContextPanelOpen] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [threadSearch, setThreadSearch] = useState('');

  // Streaming state
  const [isTyping, setIsTyping] = useState(false);
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [streamedContent, setStreamedContent] = useState('');
  const streamTimerRef = useRef<number | null>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeThread = useMemo(
    () => chatThreads.find((t) => t.id === activeThreadId) ?? chatThreads[0],
    [chatThreads, activeThreadId]
  );

  const attachedContextDocs = useMemo(
    () => documents.filter((d) => activeThread?.attachedContextDocIds.includes(d.id)),
    [documents, activeThread]
  );

  const displayedMessages = useMemo(() => {
    const list = activeThread?.messages ?? [];
    const q = threadSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (m) =>
        m.content.toLowerCase().includes(q) ||
        m.attachments?.some((a) => a.name.toLowerCase().includes(q)) ||
        m.citations?.some((c) => c.label.toLowerCase().includes(q))
    );
  }, [activeThread?.messages, threadSearch]);

  useEffect(() => {
    setThreadSearch('');
  }, [activeThreadId]);

  useEffect(() => {
    if (!threadSearch.trim()) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeThread?.messages.length, streamedContent, isTyping, threadSearch]);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
    };
  }, []);

  const stopGeneration = () => {
    if (streamTimerRef.current) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    if (streamingMsgId && activeThread && streamedContent) {
      updateMessageInThread(activeThread.id, streamingMsgId, {
        content: streamedContent + '\n\n*[Generation stopped by user]*',
      });
    }
    setIsTyping(false);
    setStreamingMsgId(null);
    setStreamedContent('');
  };

  const runSimulatedStream = (threadId: string, promptText: string, attachedNames: string[]) => {
    const reply = generateSimulatedComplianceReply(promptText, attachedNames);
    setIsTyping(true);

    const typingDelay = window.setTimeout(() => {
      setIsTyping(false);
      const msgId = generateId('msg');
      const fullText = reply.content;
      const assistantMsg: ChatMessage = {
        id: msgId,
        role: 'assistant',
        content: '',
        timestamp: new Date().toISOString(),
        citations: reply.citations,
        feedback: null,
      };
      addMessageToThread(threadId, assistantMsg);
      setStreamingMsgId(msgId);
      setStreamedContent('');

      let cursor = 0;
      const words = fullText.split(' ');
      streamTimerRef.current = window.setInterval(() => {
        cursor = Math.min(cursor + 4, words.length);
        const partial = words.slice(0, cursor).join(' ');
        setStreamedContent(partial);
        updateMessageInThread(threadId, msgId, { content: partial });

        if (cursor >= words.length) {
          if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
          streamTimerRef.current = null;
          setStreamingMsgId(null);
          setStreamedContent('');
        }
      }, 35);
    }, 480);

    return () => window.clearTimeout(typingDelay);
  };

  const handleSend = (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || !activeThread || isTyping || streamingMsgId) return;

    const allAttachmentNames = [
      ...attachments.map((a) => a.name),
      ...attachedContextDocs.map((d) => d.name),
    ];

    const userMsg: ChatMessage = {
      id: generateId('msg'),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
      attachments: attachments.length > 0 ? attachments : undefined,
    };

    addMessageToThread(activeThread.id, userMsg);
    if (!overrideText) setInput('');
    setAttachments([]);
    setThreadSearch('');

    runSimulatedStream(activeThread.id, text, allAttachmentNames);
  };

  const handleRegenerate = (assistantMsgId: string) => {
    if (!activeThread || isTyping || streamingMsgId) return;
    const idx = activeThread.messages.findIndex((m) => m.id === assistantMsgId);
    if (idx <= 0) return;
    const priorUserMsg = [...activeThread.messages.slice(0, idx)].reverse().find((m) => m.role === 'user');
    if (!priorUserMsg) return;

    truncateThreadFromMessage(activeThread.id, assistantMsgId);
    runSimulatedStream(
      activeThread.id,
      priorUserMsg.content,
      attachedContextDocs.map((d) => d.name)
    );
  };

  const handleEditPrompt = (userMsgId: string, newText: string) => {
    if (!activeThread || isTyping || streamingMsgId) return;
    truncateThreadFromMessage(activeThread.id, userMsgId);
    const updatedUserMsg: ChatMessage = {
      id: generateId('msg'),
      role: 'user',
      content: newText,
      timestamp: new Date().toISOString(),
    };
    addMessageToThread(activeThread.id, updatedUserMsg);
    runSimulatedStream(
      activeThread.id,
      newText,
      attachedContextDocs.map((d) => d.name)
    );
  };

  const handleFilesSelected = (files: FileList | File[]) => {
    const added: ChatAttachment[] = Array.from(files).map((f) => ({
      id: generateId('att'),
      name: f.name,
      sizeBytes: f.size,
      type: f.type || 'document',
    }));
    setAttachments((prev) => [...prev, ...added]);
    addToast({ type: 'info', title: `Attached ${added.length} file${added.length > 1 ? 's' : ''} to message` });
  };

  return (
    <div className="h-[calc(100vh-3.5rem)] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Conversation Sidebar */}
      <div className="lg:col-span-3 xl:col-span-2 min-h-[160px] lg:min-h-0 overflow-hidden">
        <ChatSidebar />
      </div>

      {/* Main Chat Viewport */}
      <div
        className={cn(
          'flex flex-col min-h-0 bg-slate-50/40 dark:bg-[#090D16]/70 relative',
          contextPanelOpen ? 'lg:col-span-6 xl:col-span-7' : 'lg:col-span-9 xl:col-span-10',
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
          if (e.dataTransfer.files?.length) handleFilesSelected(e.dataTransfer.files);
        }}
      >
        {/* Chat Header with In-Thread Message Search */}
        <div className="px-4 lg:px-6 py-3 border-b border-slate-200/80 dark:border-[#253047] bg-white/90 dark:bg-[#0D1320]/90 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="min-w-0 flex-1">
            <h1 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {activeThread?.title ?? 'Compliance Assistant'}
            </h1>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <Info className="w-3 h-3 text-indigo-500 shrink-0" />
              <span className="truncate">
                Simulated AI Assistant · Mock regulatory citations are for prototype evaluation, not legal advice
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Search within current conversation */}
            <div className="relative w-44 sm:w-52">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={threadSearch}
                onChange={(e) => setThreadSearch(e.target.value)}
                placeholder="Search in messages..."
                aria-label="Search messages in current conversation"
                className="w-full h-8 pl-8 pr-7 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#121A29] text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
              />
              {threadSearch && (
                <button
                  type="button"
                  onClick={() => setThreadSearch('')}
                  aria-label="Clear message search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => setContextPanelOpen((o) => !o)}
              className={cn(
                'inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                contextPanelOpen
                  ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300'
                  : 'border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] text-slate-600 dark:text-slate-300'
              )}
            >
              <PanelRight className="w-3.5 h-3.5" />
              Context ({attachedContextDocs.length})
            </motion.button>
          </div>
        </div>

        {/* Active Search Filter Banner */}
        <AnimatePresence>
          {threadSearch.trim() && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="px-4 lg:px-6 py-2 bg-indigo-500/10 border-b border-indigo-500/20 flex items-center justify-between text-xs text-indigo-700 dark:text-indigo-300"
            >
              <span>
                Showing <span className="font-semibold tabular-nums">{displayedMessages.length}</span> matching message
                {displayedMessages.length === 1 ? '' : 's'} for &ldquo;{threadSearch.trim()}&rdquo;
              </span>
              <button
                type="button"
                onClick={() => setThreadSearch('')}
                className="font-medium hover:underline"
              >
                Show all
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-5">
          {!activeThread || activeThread.messages.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="max-w-2xl mx-auto py-12 text-center space-y-6"
            >
              <div className="inline-flex p-3.5 rounded-2xl bg-gradient-to-br from-violet-500/15 to-cyan-500/15 border border-indigo-500/20 text-indigo-500 shadow-sm">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Glynac AI Compliance Assistant
                </h2>
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                  Analyze wealth management agreements, identify FINRA 2210 or SEC Marketing Rule gaps, or attach files
                  from your Virtual Data Room. Responses are simulated for prototype evaluation.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <motion.button
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.99 }}
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] hover:border-indigo-500/50 hover:shadow-md text-xs font-medium text-slate-700 dark:text-slate-200 transition-all text-left"
                  >
                    {prompt}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : displayedMessages.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500 dark:text-slate-400">
              No messages in this thread matched &ldquo;{threadSearch.trim()}&rdquo;.
            </div>
          ) : (
            <>
              <AnimatePresence initial={false}>
                {displayedMessages.map((msg) => (
                  <ChatMessageRenderer
                    key={msg.id}
                    message={msg}
                    isStreamingThis={msg.id === streamingMsgId}
                    highlightQuery={threadSearch.trim()}
                    onCopy={() => addToast({ type: 'success', title: 'Copied message to clipboard' })}
                    onFeedback={(id, fb) =>
                      updateMessageInThread(activeThread.id, id, {
                        feedback: msg.feedback === fb ? null : fb,
                      })
                    }
                    onRegenerate={handleRegenerate}
                    onEditPrompt={handleEditPrompt}
                    onOpenLinkedDoc={(docId) => {
                      selectDocument(docId);
                      setActiveRoute('vdr');
                    }}
                  />
                ))}
              </AnimatePresence>

              <AnimatePresence>
                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-indigo-500/30 bg-white dark:bg-[#121A29] text-xs text-slate-500 dark:text-slate-400 shadow-sm"
                  >
                    <span className="flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-bounce" />
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:120ms]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-bounce [animation-delay:240ms]" />
                    </span>
                    Evaluating regulatory rules (simulated)...
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={scrollEndRef} />
            </>
          )}
        </div>

        {/* Composer */}
        <div className="p-4 border-t border-slate-200/80 dark:border-[#253047] bg-white/90 dark:bg-[#0D1320]/90 backdrop-blur-md space-y-2.5 shrink-0">
          {/* Quick Prompt Chips when thread already has messages */}
          {activeThread && activeThread.messages.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setInput(prompt)}
                  className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#121A29] text-[11px] text-slate-600 dark:text-slate-300 hover:border-indigo-500/40 hover:text-indigo-600 dark:hover:text-indigo-300 whitespace-nowrap shrink-0 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Attached Files Chips */}
          <AnimatePresence>
            {attachments.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-wrap gap-1.5"
              >
                {attachments.map((att) => (
                  <motion.span
                    key={att.id}
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-500/10 border border-indigo-500/30 text-[11px] text-indigo-600 dark:text-indigo-300"
                  >
                    <FileText className="w-3 h-3" />
                    <span className="max-w-[160px] truncate">{att.name}</span>
                    <span className="text-[10px] opacity-75 tabular-nums">({formatBytes(att.sizeBytes)})</span>
                    <button
                      type="button"
                      onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                      aria-label={`Remove ${att.name}`}
                      className="hover:text-red-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </motion.span>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-end gap-2">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) handleFilesSelected(e.target.files);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Attach files"
              className="h-10 w-10 flex items-center justify-center rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#121A29] text-slate-500 hover:text-indigo-500 shrink-0 transition-colors"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              rows={1}
              placeholder="Ask about FINRA 2210, SEC 17a-4, Reg BI, or drop a document to analyze..."
              className="flex-1 min-h-[40px] max-h-32 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#121A29] text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 resize-none"
            />

            {isTyping || streamingMsgId ? (
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={stopGeneration}
                className="h-10 px-4 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-medium inline-flex items-center gap-1.5 shrink-0"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                Stop
              </motion.button>
            ) : (
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => handleSend()}
                disabled={!input.trim()}
                className="h-10 px-4 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-medium inline-flex items-center gap-1.5 shrink-0 transition-all shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
                Send
              </motion.button>
            )}
          </div>
        </div>
      </div>

      {/* Right Document Context Panel */}
      {contextPanelOpen && (
        <aside className="lg:col-span-3 xl:col-span-3 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-[#253047] bg-white/95 dark:bg-[#0D1320]/95 flex flex-col min-h-[200px] lg:min-h-0 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-[#253047] flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Document Context</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Link VDR files to this thread
              </p>
            </div>
            <button
              type="button"
              onClick={() => setContextPanelOpen(false)}
              aria-label="Close context panel"
              className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {documents.map((doc) => {
              const checked = activeThread?.attachedContextDocIds.includes(doc.id) ?? false;
              return (
                <label
                  key={doc.id}
                  className={cn(
                    'flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors text-xs',
                    checked
                      ? 'border-indigo-500/40 bg-indigo-500/8'
                      : 'border-slate-200 dark:border-[#253047] hover:bg-slate-50 dark:hover:bg-[#121A29]'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => activeThread && toggleThreadContextDoc(activeThread.id, doc.id)}
                    className="mt-0.5 rounded accent-indigo-600"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-slate-900 dark:text-slate-100 truncate">{doc.name}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {doc.securityTag} · {doc.complianceStatus}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </aside>
      )}
    </div>
  );
};

