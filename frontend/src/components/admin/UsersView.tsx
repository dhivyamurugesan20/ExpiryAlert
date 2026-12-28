import React, { useMemo, useState } from 'react';
import { Plus, Search, Shield, Ban, CheckCircle2, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../ui/Avatar';
import { StatusBadge } from '../ui/StatusBadge';
import { DropdownMenu } from '../ui/DropdownMenu';
import { Modal } from '../ui/Modal';
import { ConfirmModal } from '../ui/ConfirmModal';
import { formatRelativeTime } from '../../utils/dateUtils';
import { AccountStatus, User, UserRole } from '../../types';

export const UsersView: React.FC = () => {
  const { data, addUser, updateUser, deleteUser } = useApp();
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState<User | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('individual');
  const [orgId, setOrgId] = useState(data.organizations[0]?.id || '');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.organizationName || '').toLowerCase().includes(q)
      );
    });
  }, [data.users, query, roleFilter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    const org = data.organizations.find((o) => o.id === orgId);
    addUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: 'password123',
      role,
      organizationId: org?.id,
      organizationName: org?.name || 'Personal Workspace',
      status: 'active',
      reminderLeadDays: [30, 7],
      emailAlerts: true,
      weeklyDigest: true,
    });
    setName('');
    setEmail('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#101828]">
            User Management
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Control user roles, workspace access, and account statuses across all organizations.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Invite User</span>
        </button>
      </div>

      <div className="surface-card overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EAECF0] p-4">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A2B3]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search users by name, email, or organization..."
              className="w-full h-9 rounded-lg border border-[#E4E7EC] bg-[#F7F8FC] pl-9 pr-3 text-sm focus:bg-white focus:border-[#4F46E5] focus:outline-none"
            />
          </div>
          <div className="inline-flex items-center gap-1 rounded-lg bg-[#F2F4F7] p-0.5 self-start sm:self-auto">
            {(['all', 'individual', 'hr', 'admin'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  roleFilter === r ? 'bg-white text-[#101828] shadow-xs' : 'text-[#667085] hover:text-[#101828]'
                }`}
              >
                {r === 'all' ? 'All Roles' : r === 'hr' ? 'HR' : r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EAECF0] bg-[#F9FAFB] text-[12px] font-medium text-[#667085]">
                <th className="py-3 px-5">User</th>
                <th className="py-3 px-4 hidden md:table-cell">Organization</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4 hidden sm:table-cell">Last Active</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAECF0] text-sm">
              {filtered.map((user) => (
                <tr key={user.id} className="hover:bg-[#F9FAFB] transition-colors">
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={user.name} src={user.avatarUrl} size="sm" />
                      <div className="min-w-0">
                        <p className="font-medium text-[#101828] truncate">{user.name}</p>
                        <p className="text-xs text-[#667085] truncate">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-[#475467] hidden md:table-cell">
                    {user.organizationName || 'Personal'}
                  </td>
                  <td className="py-3.5 px-4 text-[13px] font-medium text-[#344054] capitalize">
                    {user.role === 'hr' ? 'HR Manager' : user.role}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#667085] hidden sm:table-cell tabular-nums">
                    {formatRelativeTime(user.lastActive)}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={user.status} compact />
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <DropdownMenu
                      actions={[
                        {
                          label: user.role === 'hr' ? 'Set as Individual' : 'Promote to HR',
                          icon: Shield,
                          onClick: () =>
                            updateUser(user.id, { role: user.role === 'hr' ? 'individual' : 'hr' }),
                        },
                        {
                          label: user.status === 'active' ? 'Suspend account' : 'Activate account',
                          icon: user.status === 'active' ? Ban : CheckCircle2,
                          onClick: () =>
                            updateUser(user.id, {
                              status: (user.status === 'active' ? 'suspended' : 'active') as AccountStatus,
                            }),
                        },
                        {
                          label: 'Delete user',
                          icon: Trash2,
                          danger: true,
                          dividerBefore: true,
                          onClick: () => setDeleting(user),
                        },
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Invite New User"
        maxWidthClass="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-[#D0D5DD] bg-white px-4 py-2 text-sm font-medium text-[#344054]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="add-user-form"
              className="rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA]"
            >
              Create Account
            </button>
          </>
        }
      >
        <form id="add-user-form" onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1">Full Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1">Email *</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full h-10 rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm"
            >
              <option value="individual">Individual</option>
              <option value="hr">HR Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1">Organization</label>
            <select
              value={orgId}
              onChange={(e) => setOrgId(e.target.value)}
              className="w-full h-10 rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm"
            >
              {data.organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && deleteUser(deleting.id)}
        title="Delete user?"
        description={`Permanently remove ${deleting?.name} (${deleting?.email}) from the workspace?`}
      />
    </div>
  );
};
