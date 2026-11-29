import React, { useState } from 'react';
import { BookOpen, Keyboard, Send, ShieldCheck } from 'lucide-react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

export const SupportPage: React.FC = () => {
  const { addToast, setActiveRoute } = useWorkspaceStore();
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('FINRA / SEC Rule Configuration');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    addToast({
      type: 'success',
      title: 'Support request logged (Demo)',
      message: `Case assigned to Compliance Engineering Desk: "${subject.trim()}"`,
    });
    setSubject('');
    setMessage('');
  };

  return (
    <div className="p-4 lg:p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Help & Compliance Documentation
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Quick reference for Glynac supervisory workflows, keyboard shortcuts, and regulatory policy rules.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setActiveRoute('vdr')}
          className="text-left p-4 rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] hover:border-indigo-500/40 transition-colors space-y-2"
        >
          <BookOpen className="w-4 h-4 text-indigo-500" />
          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">Virtual Data Room Guide</div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Upload PDF, Markdown, JSON, or image artifacts, configure role permissions, and review SEC 17a-4 custody logs.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveRoute('tree')}
          className="text-left p-4 rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] hover:border-indigo-500/40 transition-colors space-y-2"
        >
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">Visual Policy Tree</div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Compose automated compliance evaluation graphs with cycle/orphan validation and JSON import/export.
          </p>
        </button>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] space-y-2">
          <Keyboard className="w-4 h-4 text-blue-500" />
          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">Keyboard Shortcuts</div>
          <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex justify-between">
              <span>Global Search</span>
              <kbd className="font-mono text-[11px] px-1.5 rounded bg-slate-100 dark:bg-[#090D16]">⌘ / Ctrl + K</kbd>
            </div>
            <div className="flex justify-between">
              <span>Send Chat Message</span>
              <kbd className="font-mono text-[11px] px-1.5 rounded bg-slate-100 dark:bg-[#090D16]">Enter</kbd>
            </div>
            <div className="flex justify-between">
              <span>Delete Selected Node</span>
              <kbd className="font-mono text-[11px] px-1.5 rounded bg-slate-100 dark:bg-[#090D16]">Backspace</kbd>
            </div>
          </div>
        </div>
      </div>

      {/* Support Request Form */}
      <form
        onSubmit={handleSubmit}
        className="p-5 rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] space-y-4 text-xs"
      >
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Contact Compliance Engineering Support
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">Subject</span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Custom FINRA 2210 lexicon rule request"
              required
              className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#090D16] focus:outline-none focus:border-indigo-500"
            />
          </label>
          <label className="space-y-1.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">Topic</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#090D16]"
            >
              <option>FINRA / SEC Rule Configuration</option>
              <option>Virtual Data Room Permissions</option>
              <option>WORM Archive Verification</option>
              <option>SSO & RBAC Provisioning</option>
            </select>
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="font-medium text-slate-700 dark:text-slate-300">Details</span>
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your compliance workflow question or issue..."
            required
            className="w-full p-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#090D16] focus:outline-none focus:border-indigo-500"
          />
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium"
          >
            <Send className="w-3.5 h-3.5" />
            Submit Request
          </button>
        </div>
      </form>
    </div>
  );
};
