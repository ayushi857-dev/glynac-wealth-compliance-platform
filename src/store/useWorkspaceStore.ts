import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  AuditEvent,
  ChatAttachment,
  ChatMessage,
  ChatThread,
  ComplianceRule,
  DocPermissionMatrix,
  EnterpriseUser,
  FeatureFlags,
  NavRoute,
  NotificationItem,
  RoleName,
  RolePermissionConfig,
  SecurityTag,
  ToastItem,
  TreeNodeType,
  VdrDocument,
  VdrFolder,
  WorkflowEdge,
  WorkflowNode,
  WorkspaceName,
  WorkspaceSettings,
} from '../types';
import { DEFAULT_PERMISSIONS, INITIAL_AUDIT_EVENTS, INITIAL_DOCUMENTS, INITIAL_FOLDERS } from '../data/mockDocs';
import { INITIAL_CHAT_THREADS } from '../data/mockChats';
import { INITIAL_NOTIFICATIONS, INITIAL_RBAC_CONFIG, INITIAL_USERS } from '../data/mockUsers';
import { INITIAL_FEATURE_FLAGS, INITIAL_RULES } from '../data/mockRules';
import { INITIAL_TREE_EDGES, INITIAL_TREE_NODES } from '../data/mockTree';
import { generateId } from '../lib/utils';

interface WorkspaceState {
  // Shell & UI
  theme: 'dark' | 'light';
  activeRoute: NavRoute;
  activeWorkspace: WorkspaceName;
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  notifications: NotificationItem[];
  toasts: ToastItem[];
  settings: WorkspaceSettings;

  // VDR
  folders: VdrFolder[];
  documents: VdrDocument[];
  selectedFolderId: string;
  selectedDocumentId: string | null;
  auditEvents: AuditEvent[];

  // Chat
  chatThreads: ChatThread[];
  activeThreadId: string;

  // Admin
  users: EnterpriseUser[];
  rbacConfig: RolePermissionConfig;
  rules: ComplianceRule[];
  featureFlags: FeatureFlags;

  // Tree Editor
  treeNodes: WorkflowNode[];
  treeEdges: WorkflowEdge[];
  selectedTreeNodeId: string | null;

  // Shell Actions
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;
  setActiveRoute: (route: NavRoute) => void;
  setActiveWorkspace: (workspace: WorkspaceName) => void;
  toggleSidebarCollapsed: () => void;
  setMobileSidebarOpen: (open: boolean) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  updateSettings: (partial: Partial<WorkspaceSettings>) => void;

  // VDR Actions
  selectFolder: (folderId: string) => void;
  selectDocument: (docId: string | null) => void;
  createFolder: (name: string, parentId: string | null) => void;
  renameFolder: (folderId: string, name: string) => void;
  deleteFolder: (folderId: string) => void;
  addDocument: (doc: Omit<VdrDocument, 'id' | 'updatedAt' | 'checksum' | 'permissions'>) => VdrDocument;
  renameDocument: (docId: string, name: string) => void;
  deleteDocuments: (docIds: string[]) => void;
  updateDocumentTag: (docId: string, tag: SecurityTag) => void;
  updateDocumentPermissions: (docId: string, permissions: DocPermissionMatrix) => void;
  recordAuditEvent: (event: Omit<AuditEvent, 'id' | 'timestamp'>) => void;

  // Chat Actions
  selectThread: (threadId: string) => void;
  createThread: (title?: string, attachedContextDocIds?: string[]) => string;
  renameThread: (threadId: string, title: string) => void;
  togglePinThread: (threadId: string) => void;
  deleteThread: (threadId: string) => void;
  addMessageToThread: (threadId: string, message: ChatMessage) => void;
  updateMessageInThread: (threadId: string, messageId: string, partial: Partial<ChatMessage>) => void;
  truncateThreadFromMessage: (threadId: string, messageId: string) => void;
  toggleThreadContextDoc: (threadId: string, docId: string) => void;

  // Admin Actions
  addUser: (user: Omit<EnterpriseUser, 'id' | 'lastActive'>) => void;
  updateUser: (userId: string, partial: Partial<EnterpriseUser>) => void;
  deleteUser: (userId: string) => void;
  updateRbacConfig: (role: RoleName, perm: 'read' | 'write' | 'approve' | 'admin', value: boolean) => void;
  addRule: (rule: Omit<ComplianceRule, 'id' | 'lastUpdated' | 'triggeredCount'>) => void;
  updateRule: (ruleId: string, partial: Partial<ComplianceRule>) => void;
  toggleRuleEnabled: (ruleId: string) => void;
  toggleFeatureFlag: (flag: keyof FeatureFlags) => void;

  // Tree Actions
  setTreeNodes: (nodes: WorkflowNode[]) => void;
  setTreeEdges: (edges: WorkflowEdge[]) => void;
  selectTreeNode: (nodeId: string | null) => void;
  updateTreeNodeData: (nodeId: string, partial: Partial<WorkflowNode['data']>) => void;
  addChildTreeNode: (parentId: string, childType?: TreeNodeType) => void;
  duplicateTreeNode: (nodeId: string) => void;
  deleteTreeNode: (nodeId: string) => void;
  resetTreeToDefault: () => void;

  // Global reset
  resetDemoData: () => void;
}

const DEFAULT_SETTINGS: WorkspaceSettings = {
  displayName: 'Alex Mercer',
  title: 'Managing Partner, Chief Fiduciary Officer',
  email: 'alex.mercer@glynac.io',
  defaultClassification: 'Confidential',
  autoFlagThreshold: 'High',
  digestFrequency: 'Realtime',
  retentionYears: 6,
  strictModeAudit: true,
};

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      activeRoute: 'overview',
      activeWorkspace: 'Meridian Wealth Partners',
      sidebarCollapsed: false,
      mobileSidebarOpen: false,
      notifications: INITIAL_NOTIFICATIONS,
      toasts: [],
      settings: DEFAULT_SETTINGS,

      folders: INITIAL_FOLDERS,
      documents: INITIAL_DOCUMENTS,
      selectedFolderId: 'all',
      selectedDocumentId: INITIAL_DOCUMENTS[0].id,
      auditEvents: INITIAL_AUDIT_EVENTS,

      chatThreads: INITIAL_CHAT_THREADS,
      activeThreadId: INITIAL_CHAT_THREADS[0].id,

      users: INITIAL_USERS,
      rbacConfig: INITIAL_RBAC_CONFIG,
      rules: INITIAL_RULES,
      featureFlags: INITIAL_FEATURE_FLAGS,

      treeNodes: INITIAL_TREE_NODES,
      treeEdges: INITIAL_TREE_EDGES,
      selectedTreeNodeId: INITIAL_TREE_NODES[2].id,

      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setActiveRoute: (activeRoute) => set({ activeRoute, mobileSidebarOpen: false }),
      setActiveWorkspace: (activeWorkspace) => set({ activeWorkspace }),
      toggleSidebarCollapsed: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setMobileSidebarOpen: (mobileSidebarOpen) => set({ mobileSidebarOpen }),

      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),

      markAllNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),

      addToast: (toast) => {
        const id = generateId('toast');
        set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id }] }));
        setTimeout(() => {
          set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
        }, 4000);
      },

      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      updateSettings: (partial) =>
        set((s) => ({ settings: { ...s.settings, ...partial } })),

      selectFolder: (selectedFolderId) => set({ selectedFolderId }),
      selectDocument: (selectedDocumentId) => {
        set({ selectedDocumentId });
        if (selectedDocumentId) {
          const doc = get().documents.find((d) => d.id === selectedDocumentId);
          if (doc) {
            get().recordAuditEvent({
              documentId: doc.id,
              documentName: doc.name,
              action: 'Viewed',
              actorName: get().settings.displayName,
              actorRole: 'Admin',
              actorAvatar: '/src/assets/images/avatar_alex_mercer_1795947966673.jpg',
              details: `Opened ${doc.name} in Virtual Data Room inspector.`,
              category: 'VDR',
            });
          }
        }
      },

      createFolder: (name, parentId) => {
        const folder: VdrFolder = {
          id: generateId('fld'),
          name: name.trim(),
          parentId,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ folders: [...s.folders, folder], selectedFolderId: folder.id }));
      },

      renameFolder: (folderId, name) =>
        set((s) => ({
          folders: s.folders.map((f) => (f.id === folderId ? { ...f, name: name.trim() } : f)),
        })),

      deleteFolder: (folderId) =>
        set((s) => {
          const collectIds = (id: string): string[] => {
            const children = s.folders.filter((f) => f.parentId === id).map((f) => f.id);
            return [id, ...children.flatMap(collectIds)];
          };
          const toRemove = new Set(collectIds(folderId));
          const remainingDocs = s.documents.filter((d) => !toRemove.has(d.folderId));
          return {
            folders: s.folders.filter((f) => !toRemove.has(f.id)),
            documents: remainingDocs,
            selectedFolderId: toRemove.has(s.selectedFolderId) ? 'all' : s.selectedFolderId,
            selectedDocumentId:
              s.selectedDocumentId && remainingDocs.some((d) => d.id === s.selectedDocumentId)
                ? s.selectedDocumentId
                : remainingDocs[0]?.id ?? null,
          };
        }),

      addDocument: (docInput) => {
        const newDoc: VdrDocument = {
          ...docInput,
          id: generateId('doc'),
          updatedAt: new Date().toISOString(),
          checksum: `sha256:${Math.random().toString(16).slice(2, 10)}...${Math.random().toString(16).slice(2, 6)}`,
          permissions: JSON.parse(JSON.stringify(DEFAULT_PERMISSIONS)),
        };
        set((s) => ({
          documents: [newDoc, ...s.documents],
          selectedDocumentId: newDoc.id,
        }));
        get().recordAuditEvent({
          documentId: newDoc.id,
          documentName: newDoc.name,
          action: 'Uploaded',
          actorName: newDoc.uploadedBy,
          actorRole: 'Admin',
          actorAvatar: '/src/assets/images/avatar_alex_mercer_1795947966673.jpg',
          details: `Uploaded ${newDoc.name} (${newDoc.securityTag}) to Virtual Data Room.`,
          category: 'VDR',
        });
        return newDoc;
      },

      renameDocument: (docId, name) =>
        set((s) => ({
          documents: s.documents.map((d) =>
            d.id === docId ? { ...d, name: name.trim(), updatedAt: new Date().toISOString() } : d
          ),
        })),

      deleteDocuments: (docIds) =>
        set((s) => {
          const removeSet = new Set(docIds);
          const remaining = s.documents.filter((d) => !removeSet.has(d.id));
          return {
            documents: remaining,
            selectedDocumentId:
              s.selectedDocumentId && removeSet.has(s.selectedDocumentId)
                ? remaining[0]?.id ?? null
                : s.selectedDocumentId,
          };
        }),

      updateDocumentTag: (docId, securityTag) => {
        const doc = get().documents.find((d) => d.id === docId);
        set((s) => ({
          documents: s.documents.map((d) =>
            d.id === docId ? { ...d, securityTag, updatedAt: new Date().toISOString() } : d
          ),
        }));
        if (doc) {
          get().recordAuditEvent({
            documentId: docId,
            documentName: doc.name,
            action: 'Permission Changed',
            actorName: get().settings.displayName,
            actorRole: 'Admin',
            actorAvatar: '/src/assets/images/avatar_alex_mercer_1795947966673.jpg',
            details: `Changed classification tag from ${doc.securityTag} to ${securityTag}.`,
            category: 'Access',
          });
        }
      },

      updateDocumentPermissions: (docId, permissions) => {
        const doc = get().documents.find((d) => d.id === docId);
        set((s) => ({
          documents: s.documents.map((d) =>
            d.id === docId ? { ...d, permissions, updatedAt: new Date().toISOString() } : d
          ),
        }));
        if (doc) {
          get().recordAuditEvent({
            documentId: docId,
            documentName: doc.name,
            action: 'Permission Changed',
            actorName: get().settings.displayName,
            actorRole: 'Admin',
            actorAvatar: '/src/assets/images/avatar_alex_mercer_1795947966673.jpg',
            details: `Updated RBAC View/Edit/Share matrix for ${doc.name}.`,
            category: 'Access',
          });
        }
      },

      recordAuditEvent: (event) =>
        set((s) => ({
          auditEvents: [
            {
              ...event,
              id: generateId('aud'),
              timestamp: new Date().toISOString(),
            },
            ...s.auditEvents,
          ].slice(0, 120),
        })),

      selectThread: (activeThreadId) => set({ activeThreadId }),

      createThread: (title = 'New Compliance Inquiry', attachedContextDocIds = []) => {
        const now = new Date().toISOString();
        const newThread: ChatThread = {
          id: generateId('thr'),
          title,
          pinned: false,
          createdAt: now,
          updatedAt: now,
          messages: [],
          attachedContextDocIds,
        };
        set((s) => ({
          chatThreads: [newThread, ...s.chatThreads],
          activeThreadId: newThread.id,
        }));
        return newThread.id;
      },

      renameThread: (threadId, title) =>
        set((s) => ({
          chatThreads: s.chatThreads.map((t) =>
            t.id === threadId ? { ...t, title: title.trim() || t.title } : t
          ),
        })),

      togglePinThread: (threadId) =>
        set((s) => ({
          chatThreads: s.chatThreads.map((t) => (t.id === threadId ? { ...t, pinned: !t.pinned } : t)),
        })),

      deleteThread: (threadId) =>
        set((s) => {
          const remaining = s.chatThreads.filter((t) => t.id !== threadId);
          if (remaining.length === 0) {
            const fallback: ChatThread = {
              id: generateId('thr'),
              title: 'New Compliance Inquiry',
              pinned: false,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              messages: [],
              attachedContextDocIds: [],
            };
            return { chatThreads: [fallback], activeThreadId: fallback.id };
          }
          return {
            chatThreads: remaining,
            activeThreadId: s.activeThreadId === threadId ? remaining[0].id : s.activeThreadId,
          };
        }),

      addMessageToThread: (threadId, message) =>
        set((s) => ({
          chatThreads: s.chatThreads.map((t) => {
            if (t.id !== threadId) return t;
            const autoTitle =
              t.messages.length === 0 && message.role === 'user'
                ? message.content.slice(0, 44) + (message.content.length > 44 ? '…' : '')
                : t.title;
            return {
              ...t,
              title: autoTitle,
              updatedAt: message.timestamp,
              messages: [...t.messages, message],
            };
          }),
        })),

      updateMessageInThread: (threadId, messageId, partial) =>
        set((s) => ({
          chatThreads: s.chatThreads.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  messages: t.messages.map((m) => (m.id === messageId ? { ...m, ...partial } : m)),
                }
              : t
          ),
        })),

      truncateThreadFromMessage: (threadId, messageId) =>
        set((s) => ({
          chatThreads: s.chatThreads.map((t) => {
            if (t.id !== threadId) return t;
            const idx = t.messages.findIndex((m) => m.id === messageId);
            if (idx === -1) return t;
            return { ...t, messages: t.messages.slice(0, idx) };
          }),
        })),

      toggleThreadContextDoc: (threadId, docId) =>
        set((s) => ({
          chatThreads: s.chatThreads.map((t) => {
            if (t.id !== threadId) return t;
            const exists = t.attachedContextDocIds.includes(docId);
            return {
              ...t,
              attachedContextDocIds: exists
                ? t.attachedContextDocIds.filter((id) => id !== docId)
                : [...t.attachedContextDocIds, docId],
            };
          }),
        })),

      addUser: (user) => {
        const created: EnterpriseUser = {
          ...user,
          id: generateId('usr'),
          lastActive: new Date().toISOString(),
        };
        set((s) => ({ users: [created, ...s.users] }));
        get().recordAuditEvent({
          action: 'Permission Changed',
          actorName: get().settings.displayName,
          actorRole: 'Admin',
          details: `Provisioned user ${created.name} (${created.role}) in ${created.department}.`,
          category: 'Access',
        });
      },

      updateUser: (userId, partial) =>
        set((s) => ({
          users: s.users.map((u) => (u.id === userId ? { ...u, ...partial } : u)),
        })),

      deleteUser: (userId) =>
        set((s) => ({
          users: s.users.filter((u) => u.id !== userId),
        })),

      updateRbacConfig: (role, perm, value) => {
        set((s) => ({
          rbacConfig: {
            ...s.rbacConfig,
            [role]: { ...s.rbacConfig[role], [perm]: value },
          },
        }));
        get().recordAuditEvent({
          action: 'Permission Changed',
          actorName: get().settings.displayName,
          actorRole: 'Admin',
          details: `Updated global RBAC role "${role}" permission "${perm}" to ${value ? 'Enabled' : 'Disabled'}.`,
          category: 'Access',
        });
      },

      addRule: (rule) => {
        const created: ComplianceRule = {
          ...rule,
          id: generateId('rule'),
          lastUpdated: new Date().toISOString(),
          triggeredCount: 0,
        };
        set((s) => ({ rules: [created, ...s.rules] }));
        get().recordAuditEvent({
          action: 'Flagged',
          actorName: get().settings.displayName,
          actorRole: 'Admin',
          details: `Created compliance policy ${created.code} (${created.severity}).`,
          category: 'Policy',
        });
      },

      updateRule: (ruleId, partial) =>
        set((s) => ({
          rules: s.rules.map((r) =>
            r.id === ruleId ? { ...r, ...partial, lastUpdated: new Date().toISOString() } : r
          ),
        })),

      toggleRuleEnabled: (ruleId) =>
        set((s) => ({
          rules: s.rules.map((r) =>
            r.id === ruleId ? { ...r, enabled: !r.enabled, lastUpdated: new Date().toISOString() } : r
          ),
        })),

      toggleFeatureFlag: (flag) => {
        const nextVal = !get().featureFlags[flag];
        set((s) => ({
          featureFlags: { ...s.featureFlags, [flag]: nextVal },
        }));
        get().recordAuditEvent({
          action: 'Permission Changed',
          actorName: get().settings.displayName,
          actorRole: 'Admin',
          details: `Toggled feature flag "${flag}" to ${nextVal ? 'ON' : 'OFF'}.`,
          category: 'System',
        });
      },

      setTreeNodes: (treeNodes) => set({ treeNodes }),
      setTreeEdges: (treeEdges) => set({ treeEdges }),
      selectTreeNode: (selectedTreeNodeId) => set({ selectedTreeNodeId }),

      updateTreeNodeData: (nodeId, partial) =>
        set((s) => ({
          treeNodes: s.treeNodes.map((n) =>
            n.id === nodeId ? { ...n, data: { ...n.data, ...partial } } : n
          ),
        })),

      addChildTreeNode: (parentId, childType) =>
        set((s) => {
          const parent = s.treeNodes.find((n) => n.id === parentId);
          if (!parent) return s;

          const inferredType: TreeNodeType =
            childType ??
            (parent.data.nodeType === 'root'
              ? 'rule'
              : parent.data.nodeType === 'rule'
              ? 'condition'
              : 'action');

          const existingChildrenCount = s.treeEdges.filter((e) => e.source === parentId).length;
          const horizontalOffset = existingChildrenCount === 0 ? 0 : (existingChildrenCount % 2 === 1 ? 1 : -1) * Math.ceil(existingChildrenCount / 2) * 250;

          const defaults: Record<TreeNodeType, { label: string; ruleId: string; desc: string }> = {
            root: { label: 'Intake Gate', ruleId: 'SYS-GATE-NEW', desc: 'Pipeline intake classifier.' },
            rule: { label: 'Compliance Rule Check', ruleId: 'RULE-NEW', desc: 'Evaluate communication or filing against regulatory lexicon.' },
            condition: { label: 'Branch Condition', ruleId: 'COND-NEW', desc: 'Conditional routing expression for threshold check.' },
            action: { label: 'Remediation Action', ruleId: 'ACT-NEW', desc: 'Automated compliance escalation or masking step.' },
          };
          const d = defaults[inferredType];
          const newId = generateId('node');

          const newNode: WorkflowNode = {
            id: newId,
            type: 'workflowNode',
            position: {
              x: parent.position.x + horizontalOffset,
              y: parent.position.y + 170,
            },
            data: {
              label: d.label,
              nodeType: inferredType,
              ruleId: d.ruleId,
              description: d.desc,
              severity: inferredType === 'action' ? 'Low' : 'Medium',
              status: 'Draft',
              parameters: { parentRef: parent.data.ruleId },
              tags: [inferredType],
            },
          };

          const newEdge: WorkflowEdge = {
            id: generateId('edge'),
            source: parentId,
            target: newId,
          };

          return {
            treeNodes: [...s.treeNodes, newNode],
            treeEdges: [...s.treeEdges, newEdge],
            selectedTreeNodeId: newId,
          };
        }),

      duplicateTreeNode: (nodeId) =>
        set((s) => {
          const orig = s.treeNodes.find((n) => n.id === nodeId);
          if (!orig) return s;
          const copy: WorkflowNode = {
            ...orig,
            id: generateId('node'),
            position: { x: orig.position.x + 48, y: orig.position.y + 48 },
            selected: false,
            data: {
              ...orig.data,
              label: `${orig.data.label} (Copy)`,
              ruleId: `${orig.data.ruleId}-COPY`,
              nodeType: orig.data.nodeType === 'root' ? 'rule' : orig.data.nodeType,
            },
          };
          return {
            treeNodes: [...s.treeNodes, copy],
            selectedTreeNodeId: copy.id,
          };
        }),

      deleteTreeNode: (nodeId) =>
        set((s) => ({
          treeNodes: s.treeNodes.filter((n) => n.id !== nodeId),
          treeEdges: s.treeEdges.filter((e) => e.source !== nodeId && e.target !== nodeId),
          selectedTreeNodeId: s.selectedTreeNodeId === nodeId ? null : s.selectedTreeNodeId,
        })),

      resetTreeToDefault: () =>
        set({
          treeNodes: INITIAL_TREE_NODES,
          treeEdges: INITIAL_TREE_EDGES,
          selectedTreeNodeId: INITIAL_TREE_NODES[0].id,
        }),

      resetDemoData: () => {
        localStorage.removeItem('glynac_workspace_v1');
        set({
          theme: 'dark',
          activeRoute: 'overview',
          activeWorkspace: 'Meridian Wealth Partners',
          notifications: INITIAL_NOTIFICATIONS,
          settings: DEFAULT_SETTINGS,
          folders: INITIAL_FOLDERS,
          documents: INITIAL_DOCUMENTS,
          selectedFolderId: 'all',
          selectedDocumentId: INITIAL_DOCUMENTS[0].id,
          auditEvents: INITIAL_AUDIT_EVENTS,
          chatThreads: INITIAL_CHAT_THREADS,
          activeThreadId: INITIAL_CHAT_THREADS[0].id,
          users: INITIAL_USERS,
          rbacConfig: INITIAL_RBAC_CONFIG,
          rules: INITIAL_RULES,
          featureFlags: INITIAL_FEATURE_FLAGS,
          treeNodes: INITIAL_TREE_NODES,
          treeEdges: INITIAL_TREE_EDGES,
          selectedTreeNodeId: INITIAL_TREE_NODES[2].id,
        });
      },
    }),
    {
      name: 'glynac_workspace_v1',
      partialize: (state) => ({
        theme: state.theme,
        activeWorkspace: state.activeWorkspace,
        sidebarCollapsed: state.sidebarCollapsed,
        settings: state.settings,
        folders: state.folders,
        documents: state.documents,
        auditEvents: state.auditEvents,
        chatThreads: state.chatThreads,
        activeThreadId: state.activeThreadId,
        users: state.users,
        rbacConfig: state.rbacConfig,
        rules: state.rules,
        featureFlags: state.featureFlags,
        treeNodes: state.treeNodes,
        treeEdges: state.treeEdges,
      }),
    }
  )
);
