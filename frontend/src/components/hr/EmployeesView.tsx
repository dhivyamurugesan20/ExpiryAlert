import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Mail,
  MapPin,
  Edit3,
  Trash2,
  Users,
  FileText,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../ui/Avatar';
import { StatusBadge } from '../ui/StatusBadge';
import { DropdownMenu } from '../ui/DropdownMenu';
import { Modal } from '../ui/Modal';
import { ConfirmModal } from '../ui/ConfirmModal';
import { EmptyState } from '../ui/EmptyState';
import { computeDocumentStatus } from '../../utils/dateUtils';
import { Employee } from '../../types';

export const EmployeesView: React.FC = () => {
  const { data, scopedDocuments, addEmployee, updateEmployee, deleteEmployee, openDocumentPreview } = useApp();

  const [query, setQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [deleting, setDeleting] = useState<Employee | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('Operations');
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<Employee['status']>('active');

  const departments = useMemo(() => {
    const set = new Set(data.employees.map((e) => e.department));
    return ['all', ...Array.from(set)];
  }, [data.employees]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.employees.filter((emp) => {
      if (deptFilter !== 'all' && emp.department !== deptFilter) return false;
      if (!q) return true;
      return (
        emp.name.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q) ||
        emp.role.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q)
      );
    });
  }, [data.employees, query, deptFilter]);

  const openModal = (emp?: Employee) => {
    if (emp) {
      setEditing(emp);
      setName(emp.name);
      setEmail(emp.email);
      setRole(emp.role);
      setDepartment(emp.department);
      setLocation(emp.location);
      setPhone(emp.phone);
      setStatus(emp.status);
    } else {
      setEditing(null);
      setName('');
      setEmail('');
      setRole('');
      setDepartment('Operations');
      setLocation('Chicago, IL');
      setPhone('');
      setStatus('active');
    }
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    const payload = {
      name: name.trim(),
      email: email.trim(),
      role: role.trim() || 'Team Member',
      department,
      location: location.trim() || 'Remote',
      phone: phone.trim() || '+1 (000) 000-0000',
      joinDate: editing?.joinDate || new Date().toISOString().slice(0, 10),
      status,
      organizationId: 'org-northstar',
    };
    if (editing) updateEmployee(editing.id, payload);
    else addEmployee(payload);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#101828]">Employees</h1>
          <p className="mt-1 text-sm text-[#667085]">
            Review workforce profiles, department compliance rates, and assigned filings.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add Employee</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="surface-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A2B3]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search employees by name, role, or email..."
            className="w-full h-9 rounded-lg border border-[#E4E7EC] bg-[#F7F8FC] pl-9 pr-3 text-sm focus:bg-white focus:border-[#4F46E5] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {departments.map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => setDeptFilter(dept)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                deptFilter === dept
                  ? 'bg-[#EEF2FF] text-[#4F46E5]'
                  : 'text-[#667085] hover:bg-[#F2F4F7] hover:text-[#101828]'
              }`}
            >
              {dept === 'all' ? 'All Departments' : dept}
            </button>
          ))}
        </div>
      </div>

      {/* Employee Profile Cards Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((emp) => {
            const empDocs = scopedDocuments.filter((d) => d.employeeId === emp.id);
            const validCount = empDocs.filter((d) => {
              const s = computeDocumentStatus(d);
              return s === 'valid' || s === 'renewal';
            }).length;
            const expiredCount = empDocs.filter((d) => computeDocumentStatus(d) === 'expired').length;
            const compliance = empDocs.length ? Math.round((validCount / empDocs.length) * 100) : 100;

            return (
              <div key={emp.id} className="surface-card surface-card-hover p-5 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={emp.name} size="md" />
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-[#101828] truncate">{emp.name}</p>
                      <p className="text-xs text-[#667085] truncate">{emp.role}</p>
                    </div>
                  </div>
                  <DropdownMenu
                    actions={[
                      { label: 'Edit employee', icon: Edit3, onClick: () => openModal(emp) },
                      {
                        label: 'Remove employee',
                        icon: Trash2,
                        danger: true,
                        dividerBefore: true,
                        onClick: () => setDeleting(emp),
                      },
                    ]}
                  />
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-[#475467]">
                  <p className="flex items-center gap-2 truncate">
                    <Mail className="h-3.5 w-3.5 text-[#98A2B3] shrink-0" />
                    <span className="truncate">{emp.email}</span>
                  </p>
                  <p className="flex items-center gap-2 truncate">
                    <MapPin className="h-3.5 w-3.5 text-[#98A2B3] shrink-0" />
                    <span>{emp.department} · {emp.location}</span>
                  </p>
                </div>

                {/* Compliance bar */}
                <div className="mt-5 pt-4 border-t border-[#F2F4F7]">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-[#344054]">
                      Compliance ({empDocs.length} docs)
                    </span>
                    <span className="font-mono font-semibold text-[#101828] tabular-nums">
                      {compliance}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#F2F4F7] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        compliance === 100
                          ? 'bg-[#16A34A]'
                          : compliance >= 50
                          ? 'bg-[#F59E0B]'
                          : 'bg-[#EF4444]'
                      }`}
                      style={{ width: `${compliance}%` }}
                    />
                  </div>
                </div>

                {/* Assigned Docs Quick Peek */}
                <div className="mt-4 flex items-center justify-between gap-2">
                  <StatusBadge status={emp.status} compact />
                  {empDocs.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => openDocumentPreview(empDocs[0].id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>{expiredCount > 0 ? `${expiredCount} expired` : 'View filing'}</span>
                    </button>
                  ) : (
                    <span className="text-xs text-[#98A2B3]">No filings yet</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="surface-card">
          <EmptyState
            icon={Users}
            title="No matching employees"
            description="Adjust your department filter or search query to view team records."
            actionLabel="Reset Filters"
            onAction={() => {
              setQuery('');
              setDeptFilter('all');
            }}
          />
        </div>
      )}

      {/* Add/Edit Employee Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Employee' : 'Add Employee'}
        maxWidthClass="max-w-lg"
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
              form="employee-form"
              className="rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA]"
            >
              {editing ? 'Save Changes' : 'Add Employee'}
            </button>
          </>
        }
      >
        <form id="employee-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-[13px] font-medium text-[#344054] mb-1">Full Name *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[13px] font-medium text-[#344054] mb-1">Email *</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#344054] mb-1">Job Title</label>
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#344054] mb-1">Department</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-10 rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm focus:border-[#4F46E5] focus:outline-none"
              >
                <option>Operations</option>
                <option>Safety</option>
                <option>Engineering</option>
                <option>Human Resources</option>
                <option>Finance</option>
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#344054] mb-1">Location</label>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#344054] mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Employee['status'])}
                className="w-full h-10 rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm focus:border-[#4F46E5] focus:outline-none"
              >
                <option value="active">Active</option>
                <option value="onboarding">Onboarding</option>
                <option value="leave">On Leave</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && deleteEmployee(deleting.id)}
        title="Remove employee?"
        description={`Remove ${deleting?.name} from the HR compliance directory?`}
      />
    </div>
  );
};
