import React, { useState } from 'react';
import { Plus, Edit3, Trash2, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CategoryIcon } from '../ui/CategoryIcon';
import { DropdownMenu } from '../ui/DropdownMenu';
import { Modal } from '../ui/Modal';
import { ConfirmModal } from '../ui/ConfirmModal';
import { DocumentCategory } from '../../types';

const COLOR_OPTIONS = ['#4F46E5', '#0EA5E9', '#16A34A', '#F59E0B', '#EF4444', '#64748B'];
const ICON_OPTIONS = ['Shield', 'BadgeCheck', 'Umbrella', 'FileCheck2', 'FileText', 'Car', 'Briefcase', 'Award'];

export const CategoriesView: React.FC = () => {
  const { data, addCategory, updateCategory, deleteCategory } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DocumentCategory | null>(null);
  const [deleting, setDeleting] = useState<DocumentCategory | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [defaultReminderDays, setDefaultReminderDays] = useState(30);
  const [color, setColor] = useState(COLOR_OPTIONS[0]);
  const [iconName, setIconName] = useState('FileText');

  const openModal = (cat?: DocumentCategory) => {
    if (cat) {
      setEditing(cat);
      setName(cat.name);
      setDescription(cat.description);
      setDefaultReminderDays(cat.defaultReminderDays);
      setColor(cat.color);
      setIconName(cat.iconName);
    } else {
      setEditing(null);
      setName('');
      setDescription('');
      setDefaultReminderDays(30);
      setColor('#4F46E5');
      setIconName('FileText');
    }
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      description: description.trim() || 'Custom tracked document category.',
      defaultReminderDays: Number(defaultReminderDays) || 30,
      color,
      iconName,
    };
    if (editing) updateCategory(editing.id, payload);
    else addCategory(payload);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#101828]">Categories</h1>
          <p className="mt-1 text-sm text-[#667085]">
            Standardize document groups and default alert lead times across workspaces.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add Category</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {data.categories.map((cat) => {
          const count = data.documents.filter((d) => d.categoryId === cat.id).length;
          return (
            <div key={cat.id} className="surface-card surface-card-hover p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <CategoryIcon name={cat.iconName} color={cat.color} size="lg" />
                  <DropdownMenu
                    actions={[
                      { label: 'Edit category', icon: Edit3, onClick: () => openModal(cat) },
                      {
                        label: 'Delete category',
                        icon: Trash2,
                        danger: true,
                        dividerBefore: true,
                        onClick: () => setDeleting(cat),
                      },
                    ]}
                  />
                </div>
                <h3 className="mt-4 text-[16px] font-semibold text-[#101828]">{cat.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#667085]">{cat.description}</p>
              </div>

              <div className="mt-5 pt-3 border-t border-[#F2F4F7] flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#475467]">
                  <Clock className="h-3.5 w-3.5 text-[#98A2B3]" />
                  <span>{cat.defaultReminderDays}-day lead</span>
                </span>
                <span className="font-mono font-semibold text-[#101828] tabular-nums">
                  {count} docs
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Add Category'}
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
              form="category-form"
              className="rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA]"
            >
              {editing ? 'Save Changes' : 'Create Category'}
            </button>
          </>
        }
      >
        <form id="category-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1">Category Name *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm" />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1">Description</label>
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border border-[#D0D5DD] p-3 text-sm resize-none" />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1">Default Reminder Window</label>
            <select value={defaultReminderDays} onChange={(e) => setDefaultReminderDays(Number(e.target.value))} className="w-full h-10 rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm">
              <option value={14}>14 days</option>
              <option value={30}>30 days</option>
              <option value={45}>45 days</option>
              <option value={60}>60 days</option>
              <option value={90}>90 days</option>
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1.5">Accent Color</label>
            <div className="flex items-center gap-2">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 rounded-full transition-transform ${color === c ? 'ring-2 ring-offset-2 ring-[#4F46E5] scale-110' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1.5">Icon</label>
            <div className="flex flex-wrap gap-2">
              {ICON_OPTIONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIconName(ic)}
                  className={`rounded-lg p-1.5 border ${iconName === ic ? 'border-[#4F46E5] bg-[#EEF2FF]' : 'border-[#E4E7EC]'}`}
                >
                  <CategoryIcon name={ic} color={color} size="sm" />
                </button>
              ))}
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && deleteCategory(deleting.id)}
        title="Delete category?"
        description={`Remove "${deleting?.name}" from available document categories?`}
      />
    </div>
  );
};
