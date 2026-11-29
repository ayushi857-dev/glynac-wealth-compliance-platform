import React, { useEffect, useState } from 'react';
import { Shield } from 'lucide-react';
import { DocPermissionMatrix, RoleName, VdrDocument } from '../../types';
import { Modal } from '../shared/Modal';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

interface PermissionModalProps {
  doc: VdrDocument | null;
  open: boolean;
  onClose: () => void;
}

const ROLES: RoleName[] = ['Admin', 'Compliance Officer', 'Advisor', 'Auditor'];

export const PermissionModal: React.FC<PermissionModalProps> = ({ doc, open, onClose }) => {
  const { updateDocumentPermissions, addToast } = useWorkspaceStore();
  const [matrix, setMatrix] = useState<DocPermissionMatrix | null>(null);

  useEffect(() => {
    if (doc) {
      setMatrix(JSON.parse(JSON.stringify(doc.permissions)));
    }
  }, [doc, open]);

  if (!doc || !matrix) return null;

  const togglePerm = (role: RoleName, perm: 'view' | 'edit' | 'share') => {
    setMatrix((prev) => {
      if (!prev) return prev;
      const nextRole = { ...prev[role], [perm]: !prev[role][perm] };
      if ((perm === 'edit' || perm === 'share') && nextRole[perm]) {
        nextRole.view = true;
      }
      if (perm === 'view' && !nextRole.view) {
        nextRole.edit = false;
        nextRole.share = false;
      }
      return { ...prev, [role]: nextRole };
    });
  };

  const handleSave = () => {
    updateDocumentPermissions(doc.id, matrix);
    addToast({
      type: 'success',
      title: 'Access permissions updated',
      message: `Saved role matrix for ${doc.name}`,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Document Access Permissions"
      subtitle={doc.name}
      size="md"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#253047] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white"
          >
            Save Permissions
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 dark:bg-[#0D1320] border border-slate-200 dark:border-[#253047] text-xs text-slate-600 dark:text-slate-300">
          <Shield className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
          <span>
            Role updates take effect immediately and are recorded in the immutable VDR audit trail. Classification:{' '}
            <strong className="text-slate-900 dark:text-slate-100">{doc.securityTag}</strong>.
          </span>
        </div>

        <div className="overflow-x-auto border border-slate-200 dark:border-[#253047] rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#0D1320] text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-4 font-medium">Enterprise Role</th>
                <th className="py-2.5 px-4 text-center font-medium">View</th>
                <th className="py-2.5 px-4 text-center font-medium">Edit</th>
                <th className="py-2.5 px-4 text-center font-medium">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#253047]">
              {ROLES.map((role) => (
                <tr key={role} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100">{role}</td>
                  {(['view', 'edit', 'share'] as const).map((perm) => (
                    <td key={perm} className="py-3 px-4 text-center">
                      <input
                        type="checkbox"
                        checked={matrix[role][perm]}
                        onChange={() => togglePerm(role, perm)}
                        aria-label={`${role} ${perm} permission`}
                        className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Modal>
  );
};
