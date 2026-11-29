import React, { useMemo, useState } from 'react';
import {
  Search,
  UserPlus,
  Shield,
  Pencil,
  Trash2,
  UserCheck,
  UserX,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { EnterpriseUser, RbacPermission, RoleName, UserStatus } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { Avatar } from '../shared/Avatar';
import { Modal } from '../shared/Modal';
import { ConfirmDialog } from '../shared/ConfirmDialog';
import { cn, formatRelativeTime } from '../../lib/utils';

const ROLES: RoleName[] = ['Admin', 'Compliance Officer', 'Advisor', 'Auditor'];
const PERMS: RbacPermission[] = ['read', 'write', 'approve', 'admin'];
const PAGE_SIZE = 6;

export const UserManagementTab: React.FC = () => {
  const { users, rbacConfig, addUser, updateUser, deleteUser, updateRbacConfig, addToast } = useWorkspaceStore();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | RoleName>('All');
  const [sortField, setSortField] = useState<'name' | 'role' | 'status' | 'lastActive'>('name');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<EnterpriseUser | null>(null);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRole, setFormRole] = useState<RoleName>('Advisor');
  const [formDept, setFormDept] = useState('Private Client Advisory');
  const [formStatus, setFormStatus] = useState<UserStatus>('Active');
  const [formError, setFormError] = useState('');

  const [rbacOpen, setRbacOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<EnterpriseUser | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = users.filter((u) => {
      if (roleFilter !== 'All' && u.role !== roleFilter) return false;
      if (q) {
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.department.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];
      const cmp = valA.localeCompare(valB);
      return sortAsc ? cmp : -cmp;
    });
  }, [users, search, roleFilter, sortField, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openCreateModal = () => {
    setEditingUser(null);
    setFormName('');
    setFormEmail('');
    setFormRole('Advisor');
    setFormDept('Private Client Advisory');
    setFormStatus('Pending');
    setFormError('');
    setUserModalOpen(true);
  };

  const openEditModal = (u: EnterpriseUser) => {
    setEditingUser(u);
    setFormName(u.name);
    setFormEmail(u.email);
    setFormRole(u.role);
    setFormDept(u.department);
    setFormStatus(u.status);
    setFormError('');
    setUserModalOpen(true);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.includes('@')) {
      setFormError('Please provide a valid full name and corporate email address.');
      return;
    }

    if (editingUser) {
      updateUser(editingUser.id, {
        name: formName.trim(),
        email: formEmail.trim(),
        role: formRole,
        department: formDept.trim(),
        status: formStatus,
      });
      addToast({ type: 'success', title: `Updated ${formName.trim()}` });
    } else {
      addUser({
        name: formName.trim(),
        email: formEmail.trim(),
        role: formRole,
        department: formDept.trim() || 'Wealth Management',
        status: formStatus,
      });
      addToast({ type: 'success', title: `Added ${formName.trim()} to directory` });
    }
    setUserModalOpen(false);
  };

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) setSortAsc((p) => !p);
    else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search users by name, email, department..."
              className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value as 'All' | RoleName);
              setPage(1);
            }}
            aria-label="Filter by role"
            className="h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] text-xs text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="All">All Roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setRbacOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 whitespace-nowrap"
          >
            <Shield className="w-3.5 h-3.5 text-indigo-500" />
            RBAC Matrix
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium whitespace-nowrap"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Add User
          </button>
        </div>
      </div>

      {/* User Table */}
      <div className="rounded-xl border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#121A29] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#253047] bg-slate-50 dark:bg-[#0D1320] text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">
                  <button type="button" onClick={() => toggleSort('name')} className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white">
                    Member
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">
                  <button type="button" onClick={() => toggleSort('role')} className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white">
                    Role
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">
                  <button type="button" onClick={() => toggleSort('status')} className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white">
                    Status
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 text-right">Last Active</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#253047]/60">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500 dark:text-slate-400">
                    No users match the current search filter.
                  </td>
                </tr>
              ) : (
                paginated.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={u.name} src={u.avatar} size="sm" />
                        <span className="font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          {u.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {u.email}
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-200 whitespace-nowrap">{u.role}</td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">{u.department}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={cn(
                          'font-medium',
                          u.status === 'Active'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : u.status === 'Pending'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-red-600 dark:text-red-400'
                        )}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap">
                      {formatRelativeTime(u.lastActive)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(u)}
                          title="Edit user"
                          className="p-1.5 rounded text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        {u.status === 'Suspended' || u.status === 'Pending' ? (
                          <button
                            type="button"
                            onClick={() => {
                              updateUser(u.id, { status: 'Active' });
                              addToast({ type: 'success', title: `Activated ${u.name}` });
                            }}
                            title="Activate user"
                            className="p-1.5 rounded text-slate-400 hover:text-emerald-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              updateUser(u.id, { status: 'Suspended' });
                              addToast({ type: 'warning', title: `Suspended ${u.name}` });
                            }}
                            title="Suspend user"
                            className="p-1.5 rounded text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <UserX className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(u)}
                          title="Delete user"
                          className="p-1.5 rounded text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-slate-200 dark:border-[#253047] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="tabular-nums">
            Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} users
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded border border-slate-200 dark:border-[#253047] disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 tabular-nums font-mono">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded border border-slate-200 dark:border-[#253047] disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Next page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Add/Edit User Modal */}
      <Modal
        open={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        title={editingUser ? `Edit User: ${editingUser.name}` : 'Provision Enterprise User'}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setUserModalOpen(false)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#253047]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="user-form"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white"
            >
              {editingUser ? 'Save Changes' : 'Create User'}
            </button>
          </>
        }
      >
        <form id="user-form" onSubmit={handleSaveUser} className="space-y-4 text-xs">
          {formError && (
            <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-500">{formError}</div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1.5">
              <span className="font-medium text-slate-700 dark:text-slate-300">Full Name</span>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16] focus:outline-none focus:border-indigo-500"
              />
            </label>
            <label className="space-y-1.5">
              <span className="font-medium text-slate-700 dark:text-slate-300">Corporate Email</span>
              <input
                type="email"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                required
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16] focus:outline-none focus:border-indigo-500"
              />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="space-y-1.5">
              <span className="font-medium text-slate-700 dark:text-slate-300">Role</span>
              <select
                value={formRole}
                onChange={(e) => setFormRole(e.target.value as RoleName)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16]"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5">
              <span className="font-medium text-slate-700 dark:text-slate-300">Status</span>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as UserStatus)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16]"
              >
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
                <option value="Suspended">Suspended</option>
              </select>
            </label>
            <label className="space-y-1.5">
              <span className="font-medium text-slate-700 dark:text-slate-300">Department</span>
              <input
                type="text"
                value={formDept}
                onChange={(e) => setFormDept(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#253047] bg-white dark:bg-[#090D16]"
              />
            </label>
          </div>
        </form>
      </Modal>

      {/* RBAC Matrix Modal */}
      <Modal
        open={rbacOpen}
        onClose={() => setRbacOpen(false)}
        title="Role-Based Access Control (RBAC) Matrix"
        subtitle="Configure granular Read, Write, Approve, and Admin privileges across workspace roles"
        size="lg"
        footer={
          <button
            type="button"
            onClick={() => {
              setRbacOpen(false);
              addToast({ type: 'success', title: 'RBAC policy matrix saved' });
            }}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white"
          >
            Done
          </button>
        }
      >
        <div className="border border-slate-200 dark:border-[#253047] rounded-lg overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#0D1320] border-b border-slate-200 dark:border-[#253047] text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 font-medium">Role</th>
                <th className="py-3 px-4 text-center font-medium">Read</th>
                <th className="py-3 px-4 text-center font-medium">Write</th>
                <th className="py-3 px-4 text-center font-medium">Approve</th>
                <th className="py-3 px-4 text-center font-medium">Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#253047]">
              {ROLES.map((role) => (
                <tr key={role} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100">{role}</td>
                  {PERMS.map((perm) => (
                    <td key={perm} className="py-3 px-4 text-center">
                      <input
                        type="checkbox"
                        checked={rbacConfig[role][perm]}
                        onChange={(e) => updateRbacConfig(role, perm, e.target.checked)}
                        aria-label={`${role} ${perm}`}
                        className="w-4 h-4 rounded accent-indigo-600 cursor-pointer"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteUser(deleteTarget.id);
            addToast({ type: 'info', title: `Removed ${deleteTarget.name}` });
          }
        }}
        title="Delete User"
        description={`Remove ${deleteTarget?.name ?? ''} (${deleteTarget?.email ?? ''}) from this workspace?`}
        confirmLabel="Delete User"
      />
    </div>
  );
};
