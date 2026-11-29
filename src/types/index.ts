import type { Node, Edge } from '@xyflow/react';

export type NavRoute =
  | 'overview'
  | 'vdr'
  | 'chat'
  | 'admin'
  | 'tree'
  | 'activity'
  | 'settings'
  | 'support';

export type WorkspaceName =
  | 'Meridian Wealth Partners'
  | 'Apex Institutional Trust'
  | 'Northstar Private Client';

export type SecurityTag = 'Confidential' | 'Public' | 'Internal Only' | 'Restricted';

export type RoleName = 'Admin' | 'Compliance Officer' | 'Advisor' | 'Auditor';

export type Severity = 'Low' | 'Medium' | 'High' | 'Critical';

export type DocumentType = 'pdf' | 'markdown' | 'text' | 'json' | 'image';

export interface PermissionMatrixEntry {
  view: boolean;
  edit: boolean;
  share: boolean;
}

export type DocPermissionMatrix = Record<RoleName, PermissionMatrixEntry>;

export interface FlaggedSection {
  id: string;
  ruleId: string;
  excerpt: string;
  severity: Severity;
  explanation: string;
  lineRef?: string;
}

export interface VdrFolder {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: string;
}

export interface VdrDocument {
  id: string;
  folderId: string;
  name: string;
  type: DocumentType;
  sizeBytes: number;
  updatedAt: string;
  uploadedBy: string;
  securityTag: SecurityTag;
  complianceStatus: 'Compliant' | 'Flagged' | 'Pending Review';
  content: string;
  flaggedSections: FlaggedSection[];
  permissions: DocPermissionMatrix;
  checksum: string;
  mimeType: string;
  imageDataUrl?: string;
}

export type AuditActionType =
  | 'Uploaded'
  | 'Viewed'
  | 'Downloaded'
  | 'Flagged'
  | 'Permission Changed';

export interface AuditEvent {
  id: string;
  documentId?: string;
  documentName?: string;
  action: AuditActionType;
  actorName: string;
  actorRole: RoleName;
  actorAvatar?: string;
  timestamp: string;
  details: string;
  category: 'VDR' | 'Policy' | 'Access' | 'System';
}

export interface Citation {
  id: string;
  label: string;
  sourceName: string;
  sectionRef: string;
  excerpt: string;
  docLinkLabel: string;
  linkedDocId?: string;
}

export interface ChatAttachment {
  id: string;
  name: string;
  sizeBytes: number;
  type: string;
  previewText?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: Citation[];
  attachments?: ChatAttachment[];
  feedback?: 'up' | 'down' | null;
}

export interface ChatThread {
  id: string;
  title: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
  attachedContextDocIds: string[];
}

export type UserStatus = 'Active' | 'Pending' | 'Suspended';

export interface EnterpriseUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: RoleName;
  department: string;
  status: UserStatus;
  lastActive: string;
}

export type RbacPermission = 'read' | 'write' | 'approve' | 'admin';

export type RolePermissionConfig = Record<RoleName, Record<RbacPermission, boolean>>;

export interface ComplianceRule {
  id: string;
  code: string;
  name: string;
  category: string;
  severity: Severity;
  enabled: boolean;
  description: string;
  patternHint: string;
  lastUpdated: string;
  triggeredCount: number;
}

export interface FeatureFlags {
  aiSubstringValidation: boolean;
  presidioPiiMasking: boolean;
  precedentLookup: boolean;
}

export type TreeNodeType = 'root' | 'rule' | 'condition' | 'action';

export interface TreeNodeData extends Record<string, unknown> {
  label: string;
  nodeType: TreeNodeType;
  ruleId: string;
  description: string;
  severity: Severity;
  status: 'Active' | 'Draft' | 'Warning';
  parameters: Record<string, string>;
  tags: string[];
  isMatched?: boolean;
  hasError?: boolean;
}

export type WorkflowNode = Node<TreeNodeData, 'workflowNode'>;
export type WorkflowEdge = Edge;

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  route: NavRoute;
  severity: 'info' | 'warning' | 'critical';
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}

export interface WorkspaceSettings {
  displayName: string;
  title: string;
  email: string;
  defaultClassification: SecurityTag;
  autoFlagThreshold: 'Medium' | 'High' | 'Critical';
  digestFrequency: 'Realtime' | 'Hourly' | 'Daily';
  retentionYears: number;
  strictModeAudit: boolean;
}
