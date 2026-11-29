import React, { useMemo, useState } from 'react';
import { Search, Plus, Pencil, Eye } from 'lucide-react';
import { motion } from 'motion/react';
import { ComplianceRule, Severity } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { Modal } from '../shared/Modal';
import { cn, formatTimestamp, getSeverityColor } from '../../lib/utils';

const SEVERITIES: Severity[] = ['Low', 'Medium', 'High', 'Critical'];

export const PolicyManagerTab: React.FC = () => {
  const { rules, addRule, updateRule, toggleRuleEnabled, addToast } = useWorkspaceStore();

  const [search, setSearch] = useState('');
  const [sevFilter, setSevFilter] = useState<'All' | Severity>('All');

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<ComplianceRule | null>(null);
  const [detailRule, setDetailRule] = useState<ComplianceRule | null>(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Marketing & Client Comms');
  const [severity, setSeverity] = useState<Severity>('High');
  const [description, setDescription] = useState('');
  const [patternHint, setPatternHint] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rules.filter((r) => {
      if (sevFilter !== 'All' && r.severity !== sevFilter) return false;
      if (q) {
        return (
          r.code.toLowerCase().includes(q) ||
          r.name.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [rules, search, sevFilter]);

  const openAdd = () => {
    setEditingRule(null);
    setCode('');
    setName('');
    setCategory('Regulatory Supervision');
    setSeverity('High');
    setDescription('');
    setPatternHint('');
    setEditModalOpen(true);
  };

  const openEdit = (r: ComplianceRule) => {
    setEditingRule(r);
    setCode(r.code);
    setName(r.name);
    setCategory(r.category);
    setSeverity(r.severity);
    setDescription(r.description);
    setPatternHint(r.patternHint);
    setEditModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    if (editingRule) {
      updateRule(editingRule.id, {
        code: code.trim().toUpperCase(),
        name: name.trim(),
        category: category.trim(),
        severity,
        description: description.trim(),
        patternHint: patternHint.trim(),
      });
      addToast({ type: 'success', title: `Updated policy ${code.trim().toUpperCase()}` });
    } else {
      addRule({
        code: code.trim().toUpperCase(),
        name: name.trim(),
        category: category.trim(),
        severity,
        enabled: true,
        description: description.trim() || 'Custom enterprise compliance control.',
        patternHint: patternHint.trim() || 'custom_pattern',
      });
      addToast({ type: 'success', title: `Added custom policy ${code.trim().toUpperCase()}` });
    }
    setEditModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search rules by code (e.g. FINRA-2210) or title..."
              className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={sevFilter}
            onChange={(e) => setSevFilter(e.target.value as 'All' | Severity)}
            aria-label="Filter by severity"
            className="h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] text-xs text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="All">All Severities</option>
            {SEVERITIES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Custom Rule
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#0D1320] text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Rule Code</th>
                <th className="py-3 px-4">Policy Definition</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-4 text-right">Triggers</th>
                <th className="py-3 px-4 text-center">Enabled</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#253047]/60">
              {filtered.map((rule) => {
                const sev = getSeverityColor(rule.severity);
                return (
                  <tr key={rule.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                      {rule.code}
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <div className="font-medium text-slate-900 dark:text-slate-100 truncate">{rule.name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{rule.description}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">{rule.category}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <select
                        value={rule.severity}
                        onChange={(e) => {
                          updateRule(rule.id, { severity: e.target.value as Severity });
                          addToast({ type: 'info', title: `${rule.code} severity set to ${e.target.value}` });
                        }}
                        aria-label={`Severity for ${rule.code}`}
                        className={cn(
                          'px-2 py-1 rounded border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16] text-xs font-medium focus:outline-none',
                          sev.text
                        )}
                      >
                        {SEVERITIES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {rule.triggeredCount}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={rule.enabled}
                        aria-label={`Toggle ${rule.code}`}
                        onClick={() => {
                          toggleRuleEnabled(rule.id);
                          addToast({
                            type: 'info',
                            title: `${rule.code} ${!rule.enabled ? 'enabled' : 'disabled'}`,
                          });
                        }}
                        className={cn(
                          'relative inline-flex h-5 w-9 items-center rounded-full transition-colors',
                          rule.enabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                        )}
                      >
                        <motion.span
                          layout
                          transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                          className={cn(
                            'inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm',
                            rule.enabled ? 'translate-x-4.5' : 'translate-x-1'
                          )}
                        />
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setDetailRule(rule)}
                          title="View rule details"
                          className="p-1.5 rounded text-slate-400 hover:text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(rule)}
                          title="Edit rule"
                          className="p-1.5 rounded text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Rule Modal */}
      <Modal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={editingRule ? `Edit Policy: ${editingRule.code}` : 'Add Custom Compliance Rule'}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#253047]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="rule-form"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white"
            >
              Save Policy
            </button>
          </>
        }
      >
        <form id="rule-form" onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1.5">
              <span className="font-medium text-slate-700 dark:text-slate-300">Rule Code</span>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. FINRA-3110"
                required
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16] font-mono"
              />
            </label>
            <label className="space-y-1.5">
              <span className="font-medium text-slate-700 dark:text-slate-300">Severity</span>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as Severity)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16]"
              >
                {SEVERITIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1.5">
              <span className="font-medium text-slate-700 dark:text-slate-300">Rule Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16]"
              />
            </label>
            <label className="space-y-1.5">
              <span className="font-medium text-slate-700 dark:text-slate-300">Category</span>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16]"
              />
            </label>
          </div>
          <label className="block space-y-1.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">Detection Pattern Hint</span>
            <input
              type="text"
              value={patternHint}
              onChange={(e) => setPatternHint(e.target.value)}
              placeholder="regex or keyword matcher..."
              className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16] font-mono"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">Policy Description</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16]"
            />
          </label>
        </form>
      </Modal>

      {/* Rule Details Modal */}
      <Modal
        open={!!detailRule}
        onClose={() => setDetailRule(null)}
        title={detailRule ? `${detailRule.code} — ${detailRule.name}` : ''}
        size="md"
        footer={
          <button
            type="button"
            onClick={() => setDetailRule(null)}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-indigo-600 text-white"
          >
            Close
          </button>
        }
      >
        {detailRule && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#0D1320]">
              <div>
                <div className="text-slate-400">Category</div>
                <div className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">{detailRule.category}</div>
              </div>
              <div>
                <div className="text-slate-400">Severity</div>
                <div className={cn('mt-0.5 font-medium', getSeverityColor(detailRule.severity).text)}>
                  {detailRule.severity}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Triggers (30d)</div>
                <div className="mt-0.5 font-mono tabular-nums">{detailRule.triggeredCount}</div>
              </div>
              <div>
                <div className="text-slate-400">Last Updated</div>
                <div className="mt-0.5 font-mono tabular-nums">{formatTimestamp(detailRule.lastUpdated)}</div>
              </div>
            </div>
            <div>
              <div className="font-medium text-slate-700 dark:text-slate-300 mb-1">Rule Description</div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{detailRule.description}</p>
            </div>
            <div>
              <div className="font-medium text-slate-700 dark:text-slate-300 mb-1">Pattern Matcher Expression</div>
              <div className="p-2.5 rounded-lg bg-slate-950 text-indigo-300 font-mono text-[11px]">
                {detailRule.patternHint}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
