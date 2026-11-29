import React, { useCallback, useMemo, useState } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  MiniMap,
  BackgroundVariant,
  addEdge,
  useReactFlow,
  type Connection,
  type OnNodesChange,
  type OnEdgesChange,
} from '@xyflow/react';
import {
  Workflow,
  ShieldAlert,
  GitBranch,
  Zap,
  Search,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  Grid,
  LayoutTemplate,
  Download,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Copy,
} from 'lucide-react';
import { TreeNodeData, TreeNodeType, WorkflowEdge, WorkflowNode } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { validateWorkflowGraph } from '../../data/mockTree';
import { CustomWorkflowNode } from './CustomWorkflowNode';
import { NodeInspector } from './NodeInspector';
import { Modal } from '../shared/Modal';
import { cn, generateId } from '../../lib/utils';

const nodeTypes = {
  workflowNode: CustomWorkflowNode,
};

const PALETTE_ITEMS: Array<{
  type: TreeNodeType;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}> = [
  {
    type: 'root',
    label: 'Root Node',
    description: 'Pipeline intake trigger',
    icon: Workflow,
    color: 'text-indigo-500',
  },
  {
    type: 'rule',
    label: 'Rule Node',
    description: 'FINRA / SEC check',
    icon: ShieldAlert,
    color: 'text-blue-500',
  },
  {
    type: 'condition',
    label: 'Condition Node',
    description: 'Branch logic gate',
    icon: GitBranch,
    color: 'text-amber-500',
  },
  {
    type: 'action',
    label: 'Action Node',
    description: 'Escalate, mask, or archive',
    icon: Zap,
    color: 'text-emerald-500',
  },
];

const TreeEditorCanvasInner: React.FC = () => {
  const {
    theme,
    treeNodes,
    treeEdges,
    selectedTreeNodeId,
    setTreeNodes,
    setTreeEdges,
    selectTreeNode,
    resetTreeToDefault,
    addToast,
  } = useWorkspaceStore();

  const reactFlow = useReactFlow();
  const [searchQuery, setSearchQuery] = useState('');
  const [showGrid, setShowGrid] = useState(true);
  const [jsonModalMode, setJsonModalMode] = useState<'export' | 'import' | null>(null);
  const [jsonImportText, setJsonImportText] = useState('');
  const [jsonError, setJsonError] = useState('');

  const validation = useMemo(
    () => validateWorkflowGraph(treeNodes, treeEdges),
    [treeNodes, treeEdges]
  );

  const errorNodeSet = useMemo(
    () => new Set([...validation.orphanedNodeIds, ...validation.cycleNodeIds]),
    [validation]
  );

  const decoratedNodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return treeNodes.map((n) => ({
      ...n,
      selected: n.id === selectedTreeNodeId,
      data: {
        ...n.data,
        hasError: errorNodeSet.has(n.id),
        isMatched:
          q.length > 0 &&
          (n.data.label.toLowerCase().includes(q) ||
            n.data.ruleId.toLowerCase().includes(q) ||
            n.data.tags.some((t) => t.toLowerCase().includes(q))),
      },
    }));
  }, [treeNodes, selectedTreeNodeId, errorNodeSet, searchQuery]);

  const selectedNode = useMemo(
    () => treeNodes.find((n) => n.id === selectedTreeNodeId) ?? null,
    [treeNodes, selectedTreeNodeId]
  );

  const decoratedEdges = useMemo(
    () =>
      treeEdges.map((edge) => {
        const connected =
          selectedTreeNodeId !== null &&
          (edge.source === selectedTreeNodeId || edge.target === selectedTreeNodeId);
        return {
          ...edge,
          animated: connected || edge.animated,
          style: connected
            ? { stroke: '#6366F1', strokeWidth: 2.2 }
            : { stroke: theme === 'dark' ? '#334155' : '#94A3B8', strokeWidth: 1.5 },
        };
      }),
    [treeEdges, selectedTreeNodeId, theme]
  );

  const onNodesChange: OnNodesChange<WorkflowNode> = useCallback(
    (changes) => {
      const updated = changes.applyTo(treeNodes) as WorkflowNode[];
      setTreeNodes(updated);
    },
    [treeNodes, setTreeNodes]
  );

  const onEdgesChange: OnEdgesChange<WorkflowEdge> = useCallback(
    (changes) => {
      const updated = changes.applyTo(treeEdges) as WorkflowEdge[];
      setTreeEdges(updated);
    },
    [treeEdges, setTreeEdges]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      const updated = addEdge({ ...connection, animated: false }, treeEdges);
      setTreeEdges(updated);
      addToast({ type: 'success', title: 'Connected workflow nodes' });
    },
    [treeEdges, setTreeEdges, addToast]
  );

  const addNodeAtPosition = (type: TreeNodeType, pos?: { x: number; y: number }) => {
    const newId = generateId('node');
    const defaults: Record<TreeNodeType, { label: string; ruleId: string; desc: string }> = {
      root: { label: 'New Intake Gate', ruleId: 'SYS-GATE-NEW', desc: 'Entry classifier node.' },
      rule: { label: 'New Compliance Rule', ruleId: 'RULE-NEW', desc: 'Evaluate filing against policy.' },
      condition: { label: 'New Branch Condition', ruleId: 'COND-NEW', desc: 'Conditional routing expression.' },
      action: { label: 'New Remediation Action', ruleId: 'ACT-NEW', desc: 'Automated compliance action.' },
    };
    const d = defaults[type];
    const newNode: WorkflowNode = {
      id: newId,
      type: 'workflowNode',
      position: pos ?? { x: 340 + Math.round(Math.random() * 120), y: 260 + Math.round(Math.random() * 120) },
      data: {
        label: d.label,
        nodeType: type,
        ruleId: d.ruleId,
        description: d.desc,
        severity: type === 'action' ? 'Low' : 'Medium',
        status: 'Draft',
        parameters: { mode: 'standard' },
        tags: [type],
      },
    };
    setTreeNodes([...treeNodes, newNode]);
    selectTreeNode(newId);
    addToast({ type: 'success', title: `Added ${d.label}` });
  };

  const handleAutoLayout = () => {
    // Topological / BFS layering
    const inDeg = new Map<string, number>();
    const adj = new Map<string, string[]>();
    treeNodes.forEach((n) => {
      inDeg.set(n.id, 0);
      adj.set(n.id, []);
    });
    treeEdges.forEach((e) => {
      if (inDeg.has(e.target)) inDeg.set(e.target, (inDeg.get(e.target) ?? 0) + 1);
      if (adj.has(e.source)) adj.get(e.source)!.push(e.target);
    });

    const level = new Map<string, number>();
    const queue: string[] = [];
    treeNodes.forEach((n) => {
      if ((inDeg.get(n.id) ?? 0) === 0) {
        level.set(n.id, 0);
        queue.push(n.id);
      }
    });

    while (queue.length > 0) {
      const curr = queue.shift()!;
      const currLvl = level.get(curr) ?? 0;
      for (const nxt of adj.get(curr) ?? []) {
        const nextLvl = Math.max(level.get(nxt) ?? 0, currLvl + 1);
        if (nextLvl <= treeNodes.length) {
          level.set(nxt, nextLvl);
          if (!queue.includes(nxt)) queue.push(nxt);
        }
      }
    }

    const groups = new Map<number, WorkflowNode[]>();
    treeNodes.forEach((n) => {
      const l = level.get(n.id) ?? 0;
      if (!groups.has(l)) groups.set(l, []);
      groups.get(l)!.push(n);
    });

    const laidOut = treeNodes.map((n) => {
      const l = level.get(n.id) ?? 0;
      const row = groups.get(l) ?? [n];
      const idx = row.findIndex((item) => item.id === n.id);
      const totalW = row.length * 260;
      const x = Math.round(450 - totalW / 2 + idx * 260);
      const y = 40 + l * 165;
      return { ...n, position: { x, y } };
    });

    setTreeNodes(laidOut);
    setTimeout(() => reactFlow.fitView({ padding: 0.2, duration: 250 }), 40);
    addToast({ type: 'info', title: 'Auto-layout applied to workflow tree' });
  };

  const handleReparent = (childId: string, newParentId: string | '') => {
    const withoutOldParent = treeEdges.filter((e) => e.target !== childId);
    if (!newParentId) {
      setTreeEdges(withoutOldParent);
      return;
    }
    const newEdge: WorkflowEdge = {
      id: generateId('edge'),
      source: newParentId,
      target: childId,
    };
    setTreeEdges([...withoutOldParent, newEdge]);
    addToast({ type: 'success', title: 'Updated parent node connection' });
  };

  const exportedJson = useMemo(
    () =>
      JSON.stringify(
        {
          schemaVersion: '1.0',
          exportedAt: new Date().toISOString(),
          nodes: treeNodes,
          edges: treeEdges,
        },
        null,
        2
      ),
    [treeNodes, treeEdges]
  );

  const handleDownloadJson = () => {
    const blob = new Blob([exportedJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'glynac_compliance_policy_tree.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    addToast({ type: 'success', title: 'Downloaded policy tree JSON' });
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(jsonImportText);
      if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
        setJsonError('JSON must contain "nodes" and "edges" arrays.');
        return;
      }
      setTreeNodes(parsed.nodes);
      setTreeEdges(parsed.edges);
      selectTreeNode(parsed.nodes[0]?.id ?? null);
      setJsonModalMode(null);
      setJsonError('');
      setTimeout(() => reactFlow.fitView({ padding: 0.2 }), 50);
      addToast({ type: 'success', title: `Imported ${parsed.nodes.length} workflow nodes` });
    } catch {
      setJsonError('Invalid JSON syntax. Please check formatting and try again.');
    }
  };

  const focusNode = (nodeId: string) => {
    const target = treeNodes.find((n) => n.id === nodeId);
    if (!target) return;
    selectTreeNode(nodeId);
    reactFlow.setCenter(target.position.x + 110, target.position.y + 50, {
      zoom: 1.05,
      duration: 280,
    });
  };

  return (
    <div className="h-[calc(100vh-3.5rem)] flex flex-col">
      {/* Top Toolbar */}
      <div className="px-4 lg:px-5 py-2.5 border-b border-slate-200 dark:border-[#253047] bg-white dark:bg-[#0D1320] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative w-52 sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Highlight nodes by label or rule..."
              className="w-full h-8 pl-8 pr-2.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#121A29] text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="button"
            onClick={handleAutoLayout}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <LayoutTemplate className="w-3.5 h-3.5 text-indigo-500" />
            Auto-Layout
          </button>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="flex items-center rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] p-0.5">
            <button
              type="button"
              onClick={() => reactFlow.zoomIn({ duration: 150 })}
              title="Zoom in"
              className="p-1.5 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => reactFlow.zoomOut({ duration: 150 })}
              title="Zoom out"
              className="p-1.5 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => reactFlow.fitView({ padding: 0.2, duration: 200 })}
              title="Fit view"
              className="p-1.5 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowGrid((g) => !g)}
              title="Toggle grid"
              className={cn(
                'p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800',
                showGrid ? 'text-indigo-500' : 'text-slate-400'
              )}
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                resetTreeToDefault();
                setTimeout(() => reactFlow.fitView({ padding: 0.2 }), 50);
                addToast({ type: 'info', title: 'Reset workflow canvas to baseline' });
              }}
              title="Reset canvas"
              className="p-1.5 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setJsonImportText('');
              setJsonError('');
              setJsonModalMode('import');
            }}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            Import JSON
          </button>
          <button
            type="button"
            onClick={() => setJsonModalMode('export')}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Copy className="w-3.5 h-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </button>
        </div>
      </div>

      {/* 3-Column Editor Workspace */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Node Palette & Validation Engine */}
        <aside className="lg:col-span-3 xl:col-span-2 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-[#253047] bg-slate-50/70 dark:bg-[#0D1320] flex flex-col min-h-[200px] lg:min-h-0 overflow-y-auto">
          <div className="p-3.5 border-b border-slate-200 dark:border-[#253047] space-y-2.5">
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">Node Palette</div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Click or drag nodes onto the canvas
            </p>
            <div className="space-y-2">
              {PALETTE_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.type}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('application/glynac-node-type', item.type);
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    onClick={() => addNodeAtPosition(item.type)}
                    className="w-full flex items-center gap-2.5 p-2.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] hover:border-indigo-500/50 transition-colors text-left cursor-grab active:cursor-grabbing"
                  >
                    <Icon className={cn('w-4 h-4 shrink-0', item.color)} />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-900 dark:text-slate-100">{item.label}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {item.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Graph Validation Engine */}
          <div className="p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-slate-100">
              <span>Validation Engine</span>
              {validation.isValid ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-500" />
              )}
            </div>

            {validation.isValid ? (
              <div className="p-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/8 text-[11px] text-emerald-600 dark:text-emerald-400">
                Graph verified: 0 orphaned nodes, 0 circular references.
              </div>
            ) : (
              <div className="space-y-1.5">
                {validation.messages.map((msg) => (
                  <button
                    key={msg.id}
                    type="button"
                    onClick={() => msg.nodeId && focusNode(msg.nodeId)}
                    className={cn(
                      'w-full text-left p-2.5 rounded-lg border text-[11px] leading-snug transition-colors',
                      msg.type === 'error'
                        ? 'border-red-500/35 bg-red-500/10 text-red-600 dark:text-red-300 hover:bg-red-500/15'
                        : 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/15'
                    )}
                  >
                    {msg.text}
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Center Interactive React Flow Canvas */}
        <div
          className="lg:col-span-6 xl:col-span-7 min-h-[420px] lg:min-h-0 bg-slate-100 dark:bg-[#090D16] relative"
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
          }}
          onDrop={(e) => {
            e.preventDefault();
            const type = e.dataTransfer.getData('application/glynac-node-type') as TreeNodeType;
            if (!type) return;
            const position = reactFlow.screenToFlowPosition({
              x: e.clientX,
              y: e.clientY,
            });
            addNodeAtPosition(type, position);
          }}
        >
          <ReactFlow
            nodes={decoratedNodes}
            edges={decoratedEdges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_, node) => selectTreeNode(node.id)}
            onPaneClick={() => selectTreeNode(null)}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            deleteKeyCode={['Backspace', 'Delete']}
          >
            {showGrid && (
              <Background
                variant={BackgroundVariant.Dots}
                gap={20}
                size={1.2}
                color={theme === 'dark' ? '#253047' : '#CBD5E1'}
              />
            )}
            <MiniMap
              nodeStrokeWidth={2}
              nodeColor={(n) => {
                const d = n.data as TreeNodeData;
                if (d?.nodeType === 'root') return '#6366F1';
                if (d?.nodeType === 'condition') return '#F59E0B';
                if (d?.nodeType === 'action') return '#10B981';
                return '#3B82F6';
              }}
              maskColor={theme === 'dark' ? 'rgba(9, 13, 22, 0.72)' : 'rgba(241, 245, 249, 0.72)'}
              className="!rounded-lg !overflow-hidden"
            />
          </ReactFlow>
        </div>

        {/* Right Node Properties Inspector */}
        <aside className="lg:col-span-3 xl:col-span-3 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-[#253047] bg-white dark:bg-[#0D1320] min-h-[280px] lg:min-h-0 overflow-hidden">
          <NodeInspector
            selectedNode={selectedNode}
            allNodes={treeNodes}
            edges={treeEdges}
            onReparent={handleReparent}
          />
        </aside>
      </div>

      {/* JSON Export / Import Modal */}
      <Modal
        open={jsonModalMode !== null}
        onClose={() => setJsonModalMode(null)}
        title={jsonModalMode === 'export' ? 'Export Policy Tree JSON' : 'Import Policy Tree JSON'}
        size="lg"
        footer={
          jsonModalMode === 'export' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(exportedJson);
                  addToast({ type: 'success', title: 'Copied JSON to clipboard' });
                }}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#253047]"
              >
                Copy JSON
              </button>
              <button
                type="button"
                onClick={handleDownloadJson}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                Download .json
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setJsonModalMode(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#253047]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleImportJson}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                Apply Imported Graph
              </button>
            </>
          )
        }
      >
        {jsonModalMode === 'export' ? (
          <pre className="p-4 rounded-lg bg-slate-950 text-indigo-200 font-mono text-[11px] max-h-96 overflow-auto">
            {exportedJson}
          </pre>
        ) : (
          <div className="space-y-3 text-xs">
            {jsonError && (
              <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-500">
                {jsonError}
              </div>
            )}
            <p className="text-slate-500 dark:text-slate-400">
              Paste a valid Glynac workflow JSON payload containing <code className="font-mono">nodes</code> and{' '}
              <code className="font-mono">edges</code> arrays.
            </p>
            <textarea
              rows={12}
              value={jsonImportText}
              onChange={(e) => setJsonImportText(e.target.value)}
              placeholder='{"nodes": [...], "edges": [...]}'
              className="w-full p-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-slate-950 text-indigo-200 font-mono text-[11px] focus:outline-none focus:border-indigo-500"
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export const VisualTreeEditor: React.FC = () => (
  <ReactFlowProvider>
    <TreeEditorCanvasInner />
  </ReactFlowProvider>
);
