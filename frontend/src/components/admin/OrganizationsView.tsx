import React, { useState } from 'react';
import { Building2, Plus, MapPin, Edit3, Trash2, Users, FileText } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../ui/StatusBadge';
import { DropdownMenu } from '../ui/DropdownMenu';
import { Modal } from '../ui/Modal';
import { ConfirmModal } from '../ui/ConfirmModal';
import { Organization } from '../../types';

export const OrganizationsView: React.FC = () => {
  const { data, addOrganization, updateOrganization, deleteOrganization } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Organization | null>(null);
  const [deleting, setDeleting] = useState<Organization | null>(null);

  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [domain, setDomain] = useState('');
  const [plan, setPlan] = useState<Organization['plan']>('Business');
  const [seats, setSeats] = useState(25);
  const [location, setLocation] = useState('');
  const [adminName, setAdminName] = useState('');
  const [status, setStatus] = useState<Organization['status']>('active');

  const openModal = (org?: Organization) => {
    if (org) {
      setEditing(org);
      setName(org.name);
      setIndustry(org.industry);
      setDomain(org.domain);
      setPlan(org.plan);
      setSeats(org.seats);
      setLocation(org.location);
      setAdminName(org.adminName);
      setStatus(org.status);
    } else {
      setEditing(null);
      setName('');
      setIndustry('');
      setDomain('');
      setPlan('Business');
      setSeats(25);
      setLocation('');
      setAdminName('');
      setStatus('active');
    }
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      industry: industry.trim() || 'Commercial Operations',
      domain: domain.trim() || 'company.example',
      plan,
      seats: Number(seats) || 10,
      location: location.trim() || 'Remote',
      adminName: adminName.trim() || 'Workspace Admin',
      status,
    };
    if (editing) updateOrganization(editing.id, payload);
    else addOrganization(payload);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#101828]">Organizations</h1>
          <p className="mt-1 text-sm text-[#667085]">
            Manage tenant organizations, seat allocations, plans, and active statuses.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add Organization</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {data.organizations.map((org) => {
          const docCount = data.documents.filter((d) => d.organizationId === org.id).length;
          return (
            <div key={org.id} className="surface-card surface-card-hover p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5] shrink-0">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[16px] font-semibold text-[#101828] truncate">{org.name}</h3>
                    <p className="text-xs text-[#667085] truncate">{org.industry} · {org.domain}</p>
                  </div>
                </div>
                <DropdownMenu
                  actions={[
                    { label: 'Edit organization', icon: Edit3, onClick: () => openModal(org) },
                    {
                      label: 'Delete organization',
                      icon: Trash2,
                      danger: true,
                      dividerBefore: true,
                      onClick: () => setDeleting(org),
                    },
                  ]}
                />
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3 border-y border-[#F2F4F7] py-4">
                <div>
                  <p className="text-[11px] text-[#667085]">Plan Tier</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#101828]">{org.plan}</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#667085] flex items-center gap-1">
                    <Users className="h-3 w-3" /> Seats
                  </p>
                  <p className="mt-0.5 text-sm font-mono font-semibold text-[#101828] tabular-nums">
                    {org.seats}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#667085] flex items-center gap-1">
                    <FileText className="h-3 w-3" /> Documents
                  </p>
                  <p className="mt-0.5 text-sm font-mono font-semibold text-[#101828] tabular-nums">
                    {docCount}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 text-xs text-[#667085]">
                <span className="inline-flex items-center gap-1.5 truncate">
                  <MapPin className="h-3.5 w-3.5 text-[#98A2B3] shrink-0" />
                  <span>{org.location} · Lead: {org.adminName}</span>
                </span>
                <StatusBadge status={org.status} compact />
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Organization' : 'Add Organization'}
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
              form="org-form"
              className="rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA]"
            >
              {editing ? 'Save Changes' : 'Create Organization'}
            </button>
          </>
        }
      >
        <form id="org-form" onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-[13px] font-medium text-[#344054] mb-1">Organization Name *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm" />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1">Industry</label>
            <input value={industry} onChange={(e) => setIndustry(e.target.value)} className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm" />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1">Domain</label>
            <input value={domain} onChange={(e) => setDomain(e.target.value)} className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm" />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1">Plan</label>
            <select value={plan} onChange={(e) => setPlan(e.target.value as Organization['plan'])} className="w-full h-10 rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm">
              <option>Starter</option>
              <option>Business</option>
              <option>Enterprise</option>
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1">Seats</label>
            <input type="number" min={1} value={seats} onChange={(e) => setSeats(Number(e.target.value))} className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm font-mono" />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1">Location</label>
            <input value={location} onChange={(e) => setLocation(e.target.value)} className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm" />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as Organization['status'])} className="w-full h-10 rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm">
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && deleteOrganization(deleting.id)}
        title="Delete organization?"
        description={`Remove "${deleting?.name}" from the platform tenant directory?`}
      />
    </div>
  );
};
