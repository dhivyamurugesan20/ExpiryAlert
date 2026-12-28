import React, { useState, useEffect } from 'react';
import { Save, RotateCcw, Bell, User as UserIcon } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../ui/Avatar';
import { ConfirmModal } from '../ui/ConfirmModal';

const LEAD_OPTIONS = [90, 60, 45, 30, 14, 7];

export const SettingsView: React.FC = () => {
  const { currentUser, updateProfile, resetDemoData } = useApp();
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [jobTitle, setJobTitle] = useState(currentUser?.jobTitle || '');
  const [department, setDepartment] = useState(currentUser?.department || '');
  const [emailAlerts, setEmailAlerts] = useState(currentUser?.emailAlerts ?? true);
  const [weeklyDigest, setWeeklyDigest] = useState(currentUser?.weeklyDigest ?? true);
  const [leadDays, setLeadDays] = useState<number[]>(currentUser?.reminderLeadDays || [60, 30, 7]);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    setName(currentUser.name);
    setPhone(currentUser.phone || '');
    setJobTitle(currentUser.jobTitle || '');
    setDepartment(currentUser.department || '');
    setEmailAlerts(currentUser.emailAlerts);
    setWeeklyDigest(currentUser.weeklyDigest);
    setLeadDays(currentUser.reminderLeadDays || [30, 7]);
  }, [currentUser]);

  if (!currentUser) return null;

  const toggleLead = (day: number) => {
    setLeadDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => b - a)
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || currentUser.name,
      phone,
      jobTitle,
      department,
      emailAlerts,
      weeklyDigest,
      reminderLeadDays: leadDays,
    });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#101828]">Settings</h1>
        <p className="mt-1 text-sm text-[#667085]">
          Manage your profile details, expiry reminder windows, and local browser demo storage.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Card */}
        <div className="surface-card p-6 space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#101828] border-b border-[#EAECF0] pb-3.5">
            <UserIcon className="h-4 w-4 text-[#4F46E5]" />
            <span>Profile Information</span>
          </div>

          <div className="flex items-center gap-4">
            <Avatar name={currentUser.name} src={currentUser.avatarUrl} size="lg" />
            <div>
              <p className="text-sm font-semibold text-[#101828]">{currentUser.email}</p>
              <p className="text-xs text-[#667085] capitalize">
                Role: {currentUser.role === 'hr' ? 'HR Manager' : currentUser.role} ·{' '}
                {currentUser.organizationName || 'Personal Workspace'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-[#344054] mb-1.5">Full Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#344054] mb-1.5">Phone Number</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#344054] mb-1.5">Job Title</label>
              <input
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#344054] mb-1.5">Department</label>
              <input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="surface-card p-6 space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#101828] border-b border-[#EAECF0] pb-3.5">
            <Bell className="h-4 w-4 text-[#4F46E5]" />
            <span>Reminder Preferences</span>
          </div>

          <div>
            <p className="text-[13px] font-medium text-[#344054] mb-2">
              Default Alert Lead Windows (days before expiry)
            </p>
            <div className="flex flex-wrap gap-2">
              {LEAD_OPTIONS.map((day) => {
                const active = leadDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleLead(day)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold border transition-colors tabular-nums ${
                      active
                        ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]'
                        : 'border-[#E4E7EC] bg-white text-[#475467] hover:bg-[#F9FAFB]'
                    }`}
                  >
                    {day} days
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-sm font-medium text-[#101828]">Email Reminder Notifications</p>
                <p className="text-xs text-[#667085]">Preference stored locally for demo preview.</p>
              </div>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="h-4 w-4 rounded border-[#D0D5DD] text-[#4F46E5]"
              />
            </label>
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-sm font-medium text-[#101828]">Weekly Compliance Digest</p>
                <p className="text-xs text-[#667085]">Summary of upcoming 30-day renewal deadlines.</p>
              </div>
              <input
                type="checkbox"
                checked={weeklyDigest}
                onChange={(e) => setWeeklyDigest(e.target.checked)}
                className="h-4 w-4 rounded border-[#D0D5DD] text-[#4F46E5]"
              />
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#4338CA] transition-colors"
            >
              <Save className="h-4 w-4" />
              <span>Save Preferences</span>
            </button>
          </div>
        </div>
      </form>

      {/* Demo Data Reset */}
      <div className="surface-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-[#101828]">Reset Local Demo Data</h3>
          <p className="mt-1 text-xs text-[#667085]">
            Restore all sample documents, employees, organizations, and notifications back to defaults.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Demo Records</span>
        </button>
      </div>

      <ConfirmModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetDemoData}
        title="Reset all demo records?"
        description="This replaces your current browser localStorage entries with the original ExpiryAlert sample dataset."
        confirmLabel="Reset Data"
      />
    </div>
  );
};
