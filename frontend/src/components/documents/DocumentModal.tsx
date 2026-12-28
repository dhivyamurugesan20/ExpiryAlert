import React, { useState, useEffect, useRef } from 'react';
import { UploadCloud, FileText, X, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { useApp } from '../../context/AppContext';
import { DocumentAttachment, DocumentItem } from '../../types';
import { addDaysISO, formatFileSize, getTodayISO } from '../../utils/dateUtils';

interface DocumentModalProps {
  open: boolean;
  onClose: () => void;
  initialDoc?: DocumentItem | null;
}

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB safe localStorage cap

export const DocumentModal: React.FC<DocumentModalProps> = ({ open, onClose, initialDoc }) => {
  const { data, currentUser, addDocument, updateDocument } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [documentNumber, setDocumentNumber] = useState('');
  const [categoryId, setCategoryId] = useState(data.categories[0]?.id || '');
  const [issuer, setIssuer] = useState('');
  const [issueDate, setIssueDate] = useState(getTodayISO());
  const [expiryDate, setExpiryDate] = useState(addDaysISO(180));
  const [reminderDays, setReminderDays] = useState(30);
  const [employeeId, setEmployeeId] = useState('');
  const [notes, setNotes] = useState('');
  const [markRenewal, setMarkRenewal] = useState(false);
  const [attachment, setAttachment] = useState<DocumentAttachment | undefined>(undefined);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initialDoc) {
      setTitle(initialDoc.title);
      setDocumentNumber(initialDoc.documentNumber);
      setCategoryId(initialDoc.categoryId);
      setIssuer(initialDoc.issuer);
      setIssueDate(initialDoc.issueDate);
      setExpiryDate(initialDoc.expiryDate);
      setReminderDays(initialDoc.reminderDays);
      setEmployeeId(initialDoc.employeeId || '');
      setNotes(initialDoc.notes || '');
      setMarkRenewal(initialDoc.statusOverride === 'renewal');
      setAttachment(initialDoc.attachment);
    } else {
      const firstCat = data.categories[0];
      setTitle('');
      setDocumentNumber('');
      setCategoryId(firstCat?.id || '');
      setIssuer('');
      setIssueDate(getTodayISO());
      setExpiryDate(addDaysISO(180));
      setReminderDays(firstCat?.defaultReminderDays || 30);
      setEmployeeId('');
      setNotes('');
      setMarkRenewal(false);
      setAttachment(undefined);
    }
  }, [open, initialDoc, data.categories]);

  const handleFile = (file: File) => {
    setError('');
    const allowed = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setError('Please upload a PDF, PNG, JPG, or WEBP file.');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError('File exceeds 2 MB limit for browser local storage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachment({
          name: file.name,
          size: file.size,
          type: file.type,
          dataUrl: reader.result,
          uploadedAt: new Date().toISOString(),
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title.trim()) {
      setError('Document title is required.');
      return;
    }
    if (!expiryDate) {
      setError('Expiry date is required.');
      return;
    }
    const cat = data.categories.find((c) => c.id === categoryId);
    const assignedEmp = data.employees.find((emp) => emp.id === employeeId);

    const payload = {
      title: title.trim(),
      documentNumber: documentNumber.trim() || `DOC-${Math.floor(10000 + Math.random() * 90000)}`,
      categoryId: cat?.id || 'cat-contract',
      categoryName: cat?.name || 'General',
      issuer: issuer.trim() || 'Issuing Authority',
      issueDate,
      expiryDate,
      reminderDays: Number(reminderDays) || 30,
      ownerId: currentUser?.id || 'user-individual',
      ownerName: assignedEmp?.name || currentUser?.name || 'Owner',
      employeeId: assignedEmp?.id || undefined,
      department: assignedEmp?.department || currentUser?.department || 'Personal Vault',
      organizationId: currentUser?.organizationId || 'org-kestrel',
      statusOverride: markRenewal ? ('renewal' as const) : undefined,
      notes: notes.trim(),
      attachment,
    };

    if (initialDoc) {
      updateDocument(initialDoc.id, payload, 'Edited document details');
    } else {
      addDocument(payload);
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialDoc ? 'Edit Document' : 'Add New Document'}
      description="Track issue dates, expiry reminders, and optional PDF or image scans."
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#D0D5DD] bg-white px-4 py-2 text-sm font-medium text-[#344054] hover:bg-[#F9FAFB] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="document-form"
            className="rounded-lg bg-[#4F46E5] px-5 py-2 text-sm font-medium text-white hover:bg-[#4338CA] transition-colors"
          >
            {initialDoc ? 'Save Changes' : 'Save Document'}
          </button>
        </>
      }
    >
      <form id="document-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#B91C1C]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-[13px] font-medium text-[#344054] mb-1.5">
              Document Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Passport, CDL Class A, Office Lease"
              className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm text-[#101828] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1.5">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                const found = data.categories.find((c) => c.id === e.target.value);
                if (found && !initialDoc) setReminderDays(found.defaultReminderDays);
              }}
              className="w-full h-10 rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm text-[#101828] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
            >
              {data.categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1.5">
              Document / Policy Number
            </label>
            <input
              type="text"
              value={documentNumber}
              onChange={(e) => setDocumentNumber(e.target.value)}
              placeholder="e.g. P-8492014"
              className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm font-mono text-[#101828] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1.5">
              Issuing Authority
            </label>
            <input
              type="text"
              value={issuer}
              onChange={(e) => setIssuer(e.target.value)}
              placeholder="e.g. California DMV"
              className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm text-[#101828] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1.5">
              Reminder Lead Time (days)
            </label>
            <select
              value={reminderDays}
              onChange={(e) => setReminderDays(Number(e.target.value))}
              className="w-full h-10 rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm text-[#101828] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
            >
              <option value={7}>7 days before expiry</option>
              <option value={14}>14 days before expiry</option>
              <option value={30}>30 days before expiry</option>
              <option value={45}>45 days before expiry</option>
              <option value={60}>60 days before expiry</option>
              <option value={90}>90 days before expiry</option>
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1.5">
              Issue Date
            </label>
            <input
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm font-mono text-[#101828] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1.5">
              Expiry Date *
            </label>
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm font-mono text-[#101828] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
            />
          </div>

          {(currentUser?.role === 'hr' || currentUser?.role === 'admin') && (
            <div className="sm:col-span-2">
              <label className="block text-[13px] font-medium text-[#344054] mb-1.5">
                Assign to Employee (optional)
              </label>
              <select
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="w-full h-10 rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm text-[#101828] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
              >
                <option value="">Organization / Self</option>
                {data.employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} — {emp.department}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Modern Drag-and-Drop File Upload Zone */}
        <div>
          <label className="block text-[13px] font-medium text-[#344054] mb-1.5">
            Attach File Scan (PDF or Image)
          </label>
          {attachment ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E4E7EC] bg-[#F9FAFB] p-3">
              <div className="flex items-center gap-3 min-w-0">
                {attachment.type.startsWith('image/') ? (
                  <img
                    src={attachment.dataUrl}
                    alt={attachment.name}
                    className="h-12 w-12 rounded-lg object-cover border border-[#E4E7EC] shrink-0"
                  />
                ) : (
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#4F46E5] shrink-0">
                    <FileText className="h-5 w-5" />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#101828] truncate">{attachment.name}</p>
                  <p className="text-xs text-[#667085]">
                    {formatFileSize(attachment.size)} · Ready for inline preview
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAttachment(undefined)}
                aria-label="Remove attachment"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#667085] hover:bg-[#FEF2F2] hover:text-[#EF4444] transition-colors shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition-all ${
                dragActive
                  ? 'border-[#4F46E5] bg-[#EEF2FF]/60'
                  : 'border-[#D0D5DD] bg-[#F9FAFB] hover:border-[#4F46E5]/60 hover:bg-[#EEF2FF]/25'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
                className="hidden"
              />
              <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-[#E4E7EC] text-[#4F46E5] shadow-xs">
                <UploadCloud className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-[#101828]">
                <span className="text-[#4F46E5]">Click to upload</span> or drag and drop
              </p>
              <p className="mt-1 text-xs text-[#667085] inline-flex items-center gap-1.5">
                <ImageIcon className="h-3 w-3" />
                <span>PDF, PNG, JPG or WEBP (max 2 MB stored locally)</span>
              </p>
            </div>
          )}
        </div>

        {/* Notes */}
        <div>
          <label className="block text-[13px] font-medium text-[#344054] mb-1.5">
            Renewal Notes
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Appointment details, required supporting documents, broker contact..."
            className="w-full rounded-lg border border-[#D0D5DD] p-3 text-sm text-[#101828] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15 resize-none"
          />
        </div>

        <label className="flex items-center gap-2.5 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={markRenewal}
            onChange={(e) => setMarkRenewal(e.target.checked)}
            className="h-4 w-4 rounded border-[#D0D5DD] text-[#4F46E5] focus:ring-[#4F46E5]"
          />
          <span className="text-sm text-[#344054]">Mark as Renewal In Progress</span>
        </label>
      </form>
    </Modal>
  );
};
