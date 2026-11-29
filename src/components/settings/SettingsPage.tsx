import React, { useState } from 'react';
import { Save, RotateCcw, Sun, Moon } from 'lucide-react';
import { SecurityTag } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { ConfirmDialog } from '../shared/ConfirmDialog';

export const SettingsPage: React.FC = () => {
  const { theme, setTheme, settings, updateSettings, resetDemoData, addToast } = useWorkspaceStore();

  const [displayName, setDisplayName] = useState(settings.displayName);
  const [title, setTitle] = useState(settings.title);
  const [email, setEmail] = useState(settings.email);
  const [defaultClassification, setDefaultClassification] = useState<SecurityTag>(settings.defaultClassification);
  const [autoFlagThreshold, setAutoFlagThreshold] = useState(settings.autoFlagThreshold);
  const [digestFrequency, setDigestFrequency] = useState(settings.digestFrequency);
  const [retentionYears, setRetentionYears] = useState(settings.retentionYears);
  const [strictModeAudit, setStrictModeAudit] = useState(settings.strictModeAudit);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      displayName: displayName.trim() || 'Alex Mercer',
      title: title.trim(),
      email: email.trim(),
      defaultClassification,
      autoFlagThreshold,
      digestFrequency,
      retentionYears,
      strictModeAudit,
    });
    addToast({ type: 'success', title: 'Workspace settings saved' });
  };

  return (
    <div className="p-4 lg:p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Workspace Settings
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Configure executive profile details, default VDR security classifications, and SEC archival preferences.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="p-5 rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Executive Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="space-y-1.5">
              <span className="font-medium text-slate-700 dark:text-slate-300">Display Name</span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#090D16] focus:outline-none focus:border-indigo-500"
              />
            </label>
            <label className="space-y-1.5">
              <span className="font-medium text-slate-700 dark:text-slate-300">Role Title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#090D16] focus:outline-none focus:border-indigo-500"
              />
            </label>
            <label className="space-y-1.5 sm:col-span-2">
              <span className="font-medium text-slate-700 dark:text-slate-300">Notification Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#090D16] focus:outline-none focus:border-indigo-500"
              />
            </label>
          </div>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Compliance & Archival Controls</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="space-y-1.5">
              <span className="font-medium text-slate-700 dark:text-slate-300">Default Upload Security Tag</span>
              <select
                value={defaultClassification}
                onChange={(e) => setDefaultClassification(e.target.value as SecurityTag)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#090D16]"
              >
                <option value="Confidential">Confidential</option>
                <option value="Restricted">Restricted</option>
                <option value="Internal Only">Internal Only</option>
                <option value="Public">Public</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="font-medium text-slate-700 dark:text-slate-300">Auto-Escalation Threshold</span>
              <select
                value={autoFlagThreshold}
                onChange={(e) => setAutoFlagThreshold(e.target.value as 'Medium' | 'High' | 'Critical')}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#090D16]"
              >
                <option value="Critical">Critical Only</option>
                <option value="High">High & Critical</option>
                <option value="Medium">Medium, High & Critical</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="font-medium text-slate-700 dark:text-slate-300">Alert Digest Cadence</span>
              <select
                value={digestFrequency}
                onChange={(e) => setDigestFrequency(e.target.value as 'Realtime' | 'Hourly' | 'Daily')}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#090D16]"
              >
                <option value="Realtime">Realtime</option>
                <option value="Hourly">Hourly Summary</option>
                <option value="Daily">Daily CCO Briefing</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="font-medium text-slate-700 dark:text-slate-300">SEC 17a-4 Retention (Years)</span>
              <input
                type="number"
                min={3}
                max={15}
                value={retentionYears}
                onChange={(e) => setRetentionYears(Number(e.target.value) || 6)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#090D16] font-mono tabular-nums"
              />
            </label>
          </div>

          <label className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-[#253047] text-xs cursor-pointer">
            <div>
              <div className="font-medium text-slate-900 dark:text-slate-100">Strict Audit Logging</div>
              <div className="text-slate-500 dark:text-slate-400">
                Record every document preview and permission change in immutable custody log.
              </div>
            </div>
            <input
              type="checkbox"
              checked={strictModeAudit}
              onChange={(e) => setStrictModeAudit(e.target.checked)}
              className="w-4 h-4 rounded accent-indigo-600"
            />
          </label>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Interface Appearance</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose dark executive theme or high-contrast light mode.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#090D16] border border-slate-200 dark:border-[#253047]">
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium ${
                theme === 'dark' ? 'bg-[#121A29] text-white shadow-sm' : 'text-slate-500'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              Dark
            </button>
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium ${
                theme === 'light' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              Light
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 text-xs font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Workspace Data
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
          >
            <Save className="w-3.5 h-3.5" />
            Save Settings
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          resetDemoData();
          addToast({ type: 'info', title: 'Workspace restored to default demonstration state' });
        }}
        title="Reset Workspace Data"
        description="Restore all folders, documents, chat threads, users, compliance rules, and tree editor nodes to initial defaults?"
        confirmLabel="Reset Data"
      />
    </div>
  );
};
