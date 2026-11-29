import React, { useState } from 'react';
import { Copy, Trash2, Plus, X, SlidersHorizontal, GitFork } from 'lucide-react';
import { motion } from 'motion/react';
import { Severity, TreeNodeType, WorkflowEdge, WorkflowNode } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

interface NodeInspectorProps {
  selectedNode: WorkflowNode | null;
  allNodes: WorkflowNode[];
  edges: WorkflowEdge[];
  onReparent: (childId: string, newParentId: string | '') => void;
}

const SEVERITIES: Severity[] = ['Low', 'Medium', 'High', 'Critical'];
const NODE_TYPES: Array<{ value: TreeNodeType; label: string }> = [
  { value: 'root', label: 'Root Node' },
  { value: 'rule', label: 'Rule Node' },
  { value: 'condition', label: 'Condition Node' },
  { value: 'action', label: 'Action Node' },
];

export const NodeInspector: React.FC<NodeInspectorProps> = ({
  selectedNode,
  allNodes,
  edges,
  onReparent,
}) => {
  const { updateTreeNodeData, addChildTreeNode, duplicateTreeNode, deleteTreeNode, addToast } = useWorkspaceStore();

  const [newParamKey, setNewParamKey] = useState('');
  const [newParamVal, setNewParamVal] = useState('');
  const [newTag, setNewTag] = useState('');

  if (!selectedNode) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center">
        <SlidersHorizontal className="w-7 h-7 text-slate-400 mb-2.5" />
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">No Node Selected</p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Click any node on the canvas to inspect or edit its regulatory rule properties, parameters, and parent link.
        </p>
      </div>
    );
  }

  const currentParentEdge = edges.find((e) => e.target === selectedNode.id);
  const currentParentId = currentParentEdge?.source ?? '';
  const potentialParents = allNodes.filter((n) => n.id !== selectedNode.id);

  const handleAddParam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newParamKey.trim()) return;
    updateTreeNodeData(selectedNode.id, {
      parameters: {
        ...selectedNode.data.parameters,
        [newParamKey.trim()]: newParamVal.trim() || 'true',
      },
    });
    setNewParamKey('');
    setNewParamVal('');
  };

  const handleRemoveParam = (key: string) => {
    const next = { ...selectedNode.data.parameters };
    delete next[key];
    updateTreeNodeData(selectedNode.id, { parameters: next });
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTag.trim().toLowerCase();
    if (!cleaned || selectedNode.data.tags.includes(cleaned)) return;
    updateTreeNodeData(selectedNode.id, {
      tags: [...selectedNode.data.tags, cleaned],
    });
    setNewTag('');
  };

  return (
    <motion.div
      key={selectedNode.id}
      initial={{ opacity: 0, x: 8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.16 }}
      className="flex flex-col h-full"
    >
      <div className="px-4 py-3 border-b border-slate-200 dark:border-[#253047] flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
            Node Properties
          </h2>
          <p className="text-[11px] font-mono text-slate-400 truncate">{selectedNode.id}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            title="Add child node"
            onClick={() => {
              addChildTreeNode(selectedNode.id);
              addToast({ type: 'success', title: `Added child node under "${selectedNode.data.label}"` });
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-indigo-500/35 bg-indigo-500/10 text-[11px] font-medium text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20"
          >
            <GitFork className="w-3 h-3" />
            Child
          </button>
          <button
            type="button"
            title="Duplicate node"
            onClick={() => {
              duplicateTreeNode(selectedNode.id);
              addToast({ type: 'success', title: 'Node duplicated' });
            }}
            className="p-1.5 rounded-md border border-slate-200 dark:border-[#253047] text-slate-500 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Delete node"
            onClick={() => {
              deleteTreeNode(selectedNode.id);
              addToast({ type: 'info', title: `Deleted "${selectedNode.data.label}"` });
            }}
            className="p-1.5 rounded-md border border-slate-200 dark:border-[#253047] text-slate-500 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
        <label className="block space-y-1.5">
          <span className="font-medium text-slate-700 dark:text-slate-300">Node Label</span>
          <input
            type="text"
            value={selectedNode.data.label}
            onChange={(e) => updateTreeNodeData(selectedNode.id, { label: e.target.value })}
            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16] text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
          />
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block space-y-1.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">Rule ID</span>
            <input
              type="text"
              value={selectedNode.data.ruleId}
              onChange={(e) => updateTreeNodeData(selectedNode.id, { ruleId: e.target.value })}
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16] font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">Node Type</span>
            <select
              value={selectedNode.data.nodeType}
              onChange={(e) => updateTreeNodeData(selectedNode.id, { nodeType: e.target.value as TreeNodeType })}
              className="w-full h-8 px-2 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16]"
            >
              {NODE_TYPES.map((nt) => (
                <option key={nt.value} value={nt.value}>
                  {nt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block space-y-1.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">Severity</span>
            <select
              value={selectedNode.data.severity}
              onChange={(e) => updateTreeNodeData(selectedNode.id, { severity: e.target.value as Severity })}
              className="w-full h-8 px-2 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16]"
            >
              {SEVERITIES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">Status</span>
            <select
              value={selectedNode.data.status}
              onChange={(e) =>
                updateTreeNodeData(selectedNode.id, { status: e.target.value as 'Active' | 'Draft' | 'Warning' })
              }
              className="w-full h-8 px-2 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16]"
            >
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
              <option value="Warning">Warning</option>
            </select>
          </label>
        </div>

        {/* Re-parent Node Control */}
        {selectedNode.data.nodeType !== 'root' && (
          <label className="block space-y-1.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">Parent Node Connection</span>
            <select
              value={currentParentId}
              onChange={(e) => onReparent(selectedNode.id, e.target.value)}
              className="w-full h-8 px-2 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16]"
            >
              <option value="">(Unconnected / Orphaned)</option>
              {potentialParents.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.data.label} ({p.data.ruleId})
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="block space-y-1.5">
          <span className="font-medium text-slate-700 dark:text-slate-300">Description</span>
          <textarea
            rows={3}
            value={selectedNode.data.description}
            onChange={(e) => updateTreeNodeData(selectedNode.id, { description: e.target.value })}
            className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16] leading-relaxed focus:outline-none focus:border-indigo-500"
          />
        </label>

        {/* Parameters Key-Value Editor */}
        <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-[#253047]">
          <span className="font-semibold text-slate-900 dark:text-slate-100">Parameters</span>
          <div className="space-y-1.5">
            {Object.entries(selectedNode.data.parameters).map(([k, v]) => (
              <div key={k} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={k}
                  readOnly
                  className="w-2/5 h-7 px-2 rounded border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#0D1320] font-mono text-[11px] text-slate-500"
                />
                <input
                  type="text"
                  value={v}
                  onChange={(e) =>
                    updateTreeNodeData(selectedNode.id, {
                      parameters: { ...selectedNode.data.parameters, [k]: e.target.value },
                    })
                  }
                  className="flex-1 h-7 px-2 rounded border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16] font-mono text-[11px]"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveParam(k)}
                  className="p-1 text-slate-400 hover:text-red-500"
                  aria-label={`Remove parameter ${k}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddParam} className="flex items-center gap-1.5">
            <input
              type="text"
              value={newParamKey}
              onChange={(e) => setNewParamKey(e.target.value)}
              placeholder="key"
              className="w-2/5 h-7 px-2 rounded border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16] font-mono text-[11px]"
            />
            <input
              type="text"
              value={newParamVal}
              onChange={(e) => setNewParamVal(e.target.value)}
              placeholder="value"
              className="flex-1 h-7 px-2 rounded border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16] font-mono text-[11px]"
            />
            <button
              type="submit"
              aria-label="Add parameter"
              className="h-7 px-2 rounded bg-indigo-600 text-white hover:bg-indigo-500"
            >
              <Plus className="w-3 h-3" />
            </button>
          </form>
        </div>

        {/* Metadata Tags Editor */}
        <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-[#253047]">
          <span className="font-semibold text-slate-900 dark:text-slate-100">Metadata Tags</span>
          <div className="flex flex-wrap gap-1.5">
            {selectedNode.data.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-[#090D16] border border-slate-200 dark:border-[#253047] font-mono text-[11px] text-slate-600 dark:text-slate-300"
              >
                #{tag}
                <button
                  type="button"
                  onClick={() =>
                    updateTreeNodeData(selectedNode.id, {
                      tags: selectedNode.data.tags.filter((t) => t !== tag),
                    })
                  }
                  aria-label={`Remove tag ${tag}`}
                  className="hover:text-red-500"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </span>
            ))}
          </div>

          <form onSubmit={handleAddTag} className="flex items-center gap-1.5">
            <input
              type="text"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="Add tag..."
              className="flex-1 h-7 px-2 rounded border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16] font-mono text-[11px]"
            />
            <button
              type="submit"
              className="h-7 px-2.5 rounded border border-slate-200 dark:border-[#253047] hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-medium"
            >
              Add
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  );
};
