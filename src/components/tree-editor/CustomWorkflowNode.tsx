import React from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { ShieldAlert, GitBranch, Zap, Workflow, AlertTriangle, Plus } from 'lucide-react';
import { TreeNodeData, TreeNodeType } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { cn, getSeverityColor } from '../../lib/utils';

const TYPE_STYLES: Record<
  TreeNodeType,
  {
    label: string;
    accentText: string;
    accentBg: string;
    border: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  root: {
    label: 'Root Gate',
    accentText: 'text-indigo-600 dark:text-indigo-300',
    accentBg: 'bg-indigo-500/15',
    border: 'border-indigo-500/40',
    icon: Workflow,
  },
  rule: {
    label: 'Rule Check',
    accentText: 'text-blue-600 dark:text-blue-300',
    accentBg: 'bg-blue-500/15',
    border: 'border-blue-500/40',
    icon: ShieldAlert,
  },
  condition: {
    label: 'Condition',
    accentText: 'text-amber-600 dark:text-amber-300',
    accentBg: 'bg-amber-500/15',
    border: 'border-amber-500/40',
    icon: GitBranch,
  },
  action: {
    label: 'Action',
    accentText: 'text-emerald-600 dark:text-emerald-300',
    accentBg: 'bg-emerald-500/15',
    border: 'border-emerald-500/40',
    icon: Zap,
  },
};

export const CustomWorkflowNode: React.FC<NodeProps> = ({ id, data, selected }) => {
  const nodeData = data as unknown as TreeNodeData;
  const style = TYPE_STYLES[nodeData.nodeType] ?? TYPE_STYLES.rule;
  const Icon = style.icon;
  const sev = getSeverityColor(nodeData.severity);
  const addChildTreeNode = useWorkspaceStore((s) => s.addChildTreeNode);
  const addToast = useWorkspaceStore((s) => s.addToast);

  return (
    <div
      className={cn(
        'group w-56 rounded-xl border bg-white dark:bg-[#121A29] shadow-md transition-all',
        selected
          ? 'border-indigo-500 ring-2 ring-indigo-500/35 shadow-[0_0_24px_rgba(99,102,241,0.32)]'
          : nodeData.hasError
          ? 'border-red-500 ring-2 ring-red-500/25'
          : nodeData.isMatched
          ? 'border-cyan-400 ring-2 ring-cyan-400/45 shadow-[0_0_18px_rgba(6,182,212,0.28)]'
          : 'border-slate-200 dark:border-[#253047] hover:border-indigo-500/40'
      )}
    >
      {nodeData.nodeType !== 'root' && (
        <Handle
          type="target"
          position={Position.Top}
          className="!w-2.5 !h-2.5 !bg-indigo-500 !border-2 !border-white dark:!border-[#090D16]"
        />
      )}

      {/* Header bar */}
      <div
        className={cn(
          'px-3 py-2 rounded-t-[11px] flex items-center justify-between gap-2 border-b border-slate-200 dark:border-[#253047]',
          style.accentBg
        )}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <Icon className={cn('w-3.5 h-3.5 shrink-0', style.accentText)} />
          <span className={cn('text-[11px] font-semibold truncate', style.accentText)}>
            {style.label}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {nodeData.hasError && (
            <AlertTriangle className="w-3.5 h-3.5 text-red-500" aria-label="Validation issue" />
          )}
          <span
            className={cn(
              'text-[10px] font-medium',
              nodeData.status === 'Active'
                ? 'text-emerald-600 dark:text-emerald-400'
                : nodeData.status === 'Warning'
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-slate-500'
            )}
          >
            {nodeData.status}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-3 space-y-2">
        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
          {nodeData.label}
        </div>
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-mono text-slate-500 dark:text-slate-400 truncate">{nodeData.ruleId}</span>
          <span className={cn('font-medium shrink-0', sev.text)}>{nodeData.severity}</span>
        </div>

        <div className="pt-1 border-t border-slate-100 dark:border-[#253047]/70 flex items-center justify-end">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              addChildTreeNode(id);
              addToast({ type: 'success', title: `Added child node under ${nodeData.label}` });
            }}
            className={cn(
              'nodrag nopan inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium transition-colors',
              'bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 border border-indigo-500/25'
            )}
          >
            <Plus className="w-2.5 h-2.5" />
            Add Child
          </button>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-2.5 !h-2.5 !bg-indigo-500 !border-2 !border-white dark:!border-[#090D16]"
      />
    </div>
  );
};

