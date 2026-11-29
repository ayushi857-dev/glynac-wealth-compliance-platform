import { WorkflowNode, WorkflowEdge } from '../types';

export const INITIAL_TREE_NODES: WorkflowNode[] = [
  {
    id: 'node_root_intake',
    type: 'workflowNode',
    position: { x: 420, y: 40 },
    data: {
      label: 'Document Intake Gate',
      nodeType: 'root',
      ruleId: 'SYS-INGEST-01',
      description: 'Entry classifier for uploaded wealth agreements, marketing decks, and advisor communications.',
      severity: 'Low',
      status: 'Active',
      parameters: { maxFileSizeMB: '50', ocrEnabled: 'true', hashAlgorithm: 'SHA-256' },
      tags: ['intake', 'vdr', 'pipeline'],
    },
  },
  {
    id: 'node_rule_pii',
    type: 'workflowNode',
    position: { x: 160, y: 190 },
    data: {
      label: 'Presidio PII & TIN Scan',
      nodeType: 'rule',
      ruleId: 'PII-001',
      description: 'Detects unmasked Taxpayer IDs, SSNs, and custodian settlement accounts under Reg S-P.',
      severity: 'Critical',
      status: 'Active',
      parameters: { confidenceThreshold: '0.88', entities: 'US_TIN,US_SSN,BANK_ACCT' },
      tags: ['privacy', 'reg-sp'],
    },
  },
  {
    id: 'node_rule_finra2210',
    type: 'workflowNode',
    position: { x: 420, y: 190 },
    data: {
      label: 'FINRA 2210 Lexicon Check',
      nodeType: 'rule',
      ruleId: 'FINRA-2210',
      description: 'Scans for promissory return claims, guaranteed yields, and unbalanced performance statements.',
      severity: 'Critical',
      status: 'Active',
      parameters: { mode: 'AI_SUBSTRING', strictness: 'HIGH' },
      tags: ['finra', 'marketing'],
    },
  },
  {
    id: 'node_rule_regbi',
    type: 'workflowNode',
    position: { x: 690, y: 190 },
    data: {
      label: 'Concentration & Reg BI Check',
      nodeType: 'rule',
      ruleId: 'RISK-002',
      description: 'Evaluates single-issuer exposure against the 25% fiduciary diversification cap.',
      severity: 'High',
      status: 'Active',
      parameters: { maxSingleIssuerPct: '25', requireExhibitC: 'true' },
      tags: ['fiduciary', 'reg-bi'],
    },
  },
  {
    id: 'node_cond_pii_hit',
    type: 'workflowNode',
    position: { x: 160, y: 350 },
    data: {
      label: 'Unmasked Identifier Found?',
      nodeType: 'condition',
      ruleId: 'COND-PII-MATCH',
      description: 'Routes documents with plain-text TIN/account numbers to automated redaction and Restricted tagging.',
      severity: 'High',
      status: 'Active',
      parameters: { operator: 'COUNT > 0', autoTag: 'Restricted' },
      tags: ['branch', 'dlp'],
    },
  },
  {
    id: 'node_cond_finra_sev',
    type: 'workflowNode',
    position: { x: 420, y: 350 },
    data: {
      label: 'Promissory Claim Detected?',
      nodeType: 'condition',
      ruleId: 'COND-2210-SEV',
      description: 'Checks whether flagged marketing language carries Critical severity or missing net-of-fee table.',
      severity: 'Critical',
      status: 'Active',
      parameters: { threshold: 'Critical', checkNetOfFee: 'true' },
      tags: ['branch', 'finra'],
    },
  },
  {
    id: 'node_cond_waiver',
    type: 'workflowNode',
    position: { x: 690, y: 350 },
    data: {
      label: 'Exhibit C Waiver Attached?',
      nodeType: 'condition',
      ruleId: 'COND-WAIVER-01',
      description: 'Verifies whether client signed concentrated position acknowledgment is indexed.',
      severity: 'Medium',
      status: 'Active',
      parameters: { requiredDoc: 'Exhibit_C', maxAgeDays: '365' },
      tags: ['branch', 'suitability'],
    },
  },
  {
    id: 'node_act_quarantine',
    type: 'workflowNode',
    position: { x: 60, y: 520 },
    data: {
      label: 'Quarantine & Mask PII',
      nodeType: 'action',
      ruleId: 'ACT-MASK-QUARANTINE',
      description: 'Applies Restricted access tag, tokenizes PII fields, and notifies Security Operations.',
      severity: 'Critical',
      status: 'Active',
      parameters: { notifyRole: 'Admin', revokeExternalShare: 'true' },
      tags: ['remediation', 'security'],
    },
  },
  {
    id: 'node_act_cco_escalate',
    type: 'workflowNode',
    position: { x: 310, y: 520 },
    data: {
      label: 'Escalate to CCO Review',
      nodeType: 'action',
      ruleId: 'ACT-CCO-ESCALATE',
      description: 'Blocks external release and assigns mandatory supervisory redline task to Chief Compliance Officer.',
      severity: 'Critical',
      status: 'Active',
      parameters: { assignee: 'Sarah Chen', slaHours: '4' },
      tags: ['escalation', 'cco'],
    },
  },
  {
    id: 'node_act_advisor_nudge',
    type: 'workflowNode',
    position: { x: 560, y: 520 },
    data: {
      label: 'Request Exhibit C Waiver',
      nodeType: 'action',
      ruleId: 'ACT-WAIVER-REQ',
      description: 'Generates DocuSign waiver workflow for Lead Advisor and Trust Protector signature.',
      severity: 'High',
      status: 'Warning',
      parameters: { templateId: 'EXH-C-2026', reminderDays: '3' },
      tags: ['workflow', 'advisor'],
    },
  },
  {
    id: 'node_act_worm_commit',
    type: 'workflowNode',
    position: { x: 820, y: 520 },
    data: {
      label: 'Commit to SEC 17a-4 WORM',
      nodeType: 'action',
      ruleId: 'ACT-WORM-LOCK',
      description: 'Marks document Compliant and seals immutable snapshot in 6-year SEC 17a-4 vault.',
      severity: 'Low',
      status: 'Active',
      parameters: { retentionYears: '6', bucket: 'mwp-client-comms-archive' },
      tags: ['archival', 'sec-17a4'],
    },
  },
];

export const INITIAL_TREE_EDGES: WorkflowEdge[] = [
  { id: 'e_root_pii', source: 'node_root_intake', target: 'node_rule_pii', animated: true },
  { id: 'e_root_finra', source: 'node_root_intake', target: 'node_rule_finra2210', animated: true },
  { id: 'e_root_regbi', source: 'node_root_intake', target: 'node_rule_regbi', animated: true },
  { id: 'e_pii_cond', source: 'node_rule_pii', target: 'node_cond_pii_hit' },
  { id: 'e_finra_cond', source: 'node_rule_finra2210', target: 'node_cond_finra_sev' },
  { id: 'e_regbi_cond', source: 'node_rule_regbi', target: 'node_cond_waiver' },
  { id: 'e_cond_quarantine', source: 'node_cond_pii_hit', target: 'node_act_quarantine', label: 'Yes' },
  { id: 'e_cond_cco', source: 'node_cond_finra_sev', target: 'node_act_cco_escalate', label: 'Flagged' },
  { id: 'e_cond_waiver_req', source: 'node_cond_waiver', target: 'node_act_advisor_nudge', label: 'Missing' },
  { id: 'e_cond_worm', source: 'node_cond_waiver', target: 'node_act_worm_commit', label: 'Verified' },
];

export interface TreeValidationResult {
  isValid: boolean;
  orphanedNodeIds: string[];
  cycleNodeIds: string[];
  messages: Array<{ id: string; type: 'error' | 'warning'; text: string; nodeId?: string }>;
}

export function validateWorkflowGraph(nodes: WorkflowNode[], edges: WorkflowEdge[]): TreeValidationResult {
  const messages: TreeValidationResult['messages'] = [];
  const orphanedNodeIds: string[] = [];
  const cycleNodeIds: string[] = [];

  if (nodes.length === 0) {
    return { isValid: true, orphanedNodeIds: [], cycleNodeIds: [], messages: [] };
  }

  const incoming = new Map<string, number>();
  const outgoing = new Map<string, string[]>();
  nodes.forEach((n) => {
    incoming.set(n.id, 0);
    outgoing.set(n.id, []);
  });

  edges.forEach((e) => {
    if (incoming.has(e.target)) {
      incoming.set(e.target, (incoming.get(e.target) ?? 0) + 1);
    }
    if (outgoing.has(e.source)) {
      outgoing.get(e.source)!.push(e.target);
    }
  });

  // Detect orphaned nodes (non-root nodes with 0 incoming edges, or isolated nodes when > 1 node)
  nodes.forEach((n) => {
    const inDeg = incoming.get(n.id) ?? 0;
    const outDeg = (outgoing.get(n.id) ?? []).length;
    if (n.data.nodeType !== 'root' && inDeg === 0) {
      orphanedNodeIds.push(n.id);
      messages.push({
        id: `orphan_${n.id}`,
        type: 'warning',
        text: `Orphaned node "${n.data.label}" (${n.data.ruleId}) has no incoming parent connection.`,
        nodeId: n.id,
      });
    } else if (n.data.nodeType === 'root' && nodes.length > 1 && outDeg === 0 && inDeg === 0) {
      orphanedNodeIds.push(n.id);
      messages.push({
        id: `orphan_root_${n.id}`,
        type: 'warning',
        text: `Root node "${n.data.label}" is disconnected from downstream rules.`,
        nodeId: n.id,
      });
    }
  });

  // Detect cycles via DFS
  const state = new Map<string, 0 | 1 | 2>(); // 0=unvisited, 1=visiting, 2=visited
  nodes.forEach((n) => state.set(n.id, 0));

  const dfs = (nodeId: string) => {
    state.set(nodeId, 1);
    for (const next of outgoing.get(nodeId) ?? []) {
      const nextState = state.get(next);
      if (nextState === 1) {
        if (!cycleNodeIds.includes(next)) cycleNodeIds.push(next);
        if (!cycleNodeIds.includes(nodeId)) cycleNodeIds.push(nodeId);
        const srcNode = nodes.find((n) => n.id === nodeId);
        const dstNode = nodes.find((n) => n.id === next);
        messages.push({
          id: `cycle_${nodeId}_${next}`,
          type: 'error',
          text: `Circular reference detected between "${srcNode?.data.label ?? nodeId}" and "${dstNode?.data.label ?? next}".`,
          nodeId: next,
        });
      } else if (nextState === 0) {
        dfs(next);
      }
    }
    state.set(nodeId, 2);
  };

  nodes.forEach((n) => {
    if (state.get(n.id) === 0) dfs(n.id);
  });

  return {
    isValid: messages.length === 0,
    orphanedNodeIds,
    cycleNodeIds,
    messages,
  };
}
