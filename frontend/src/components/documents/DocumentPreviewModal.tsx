import React from 'react';
import {
  Calendar,
  Building,
  User,
  Bell,
  FileText,
  Download,
  Edit3,
  RefreshCw,
  Trash2,
  Clock,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import { StatusBadge } from '../ui/StatusBadge';
import { CategoryIcon } from '../ui/CategoryIcon';
import { useApp } from '../../context/AppContext';
import {
  computeDocumentStatus,
  formatCountdownLabel,
  formatFileSize,
  formatRelativeTime,
  formatShortDate,
} from '../../utils/dateUtils';
import { DocumentItem } from '../../types';

interface DocumentPreviewModalProps {
  doc: DocumentItem | null;
  onClose: () => void;
  onEdit: (doc: DocumentItem) => void;
  onDelete: (doc: DocumentItem) => void;
}

export const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({
  doc,
  onClose,
  onEdit,
  onDelete,
}) => {
  const { data, toggleRenewalStatus } = useApp();

  if (!doc) return null;

  const status = computeDocumentStatus(doc);
  const cat = data.categories.find((c) => c.id === doc.categoryId);

  const handleDownloadAttachment = () => {
    if (!doc.attachment) return;
    const link = document.createElement('a');
    link.href = doc.attachment.dataUrl;
    link.download = doc.attachment.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Modal
      open={Boolean(doc)}
      onClose={onClose}
      title={doc.title}
      description={`${doc.categoryName} · ${doc.documentNumber}`}
      maxWidthClass="max-w-2xl"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onDelete(doc);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleRenewalStatus(doc.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-3.5 py-2 text-sm font-medium text-[#344054] hover:bg-[#F9FAFB] transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              <span>{doc.statusOverride === 'renewal' ? 'Mark Validated' : 'Mark Renewing'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(doc);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] transition-colors"
            >
              <Edit3 className="h-4 w-4" />
              <span>Edit</span>
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Status Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#F7F8FC] border border-[#EAECF0] p-4">
          <div className="flex items-center gap-3">
            <CategoryIcon name={cat?.iconName} color={cat?.color} size="lg" />
            <div>
              <p className="text-xs text-[#667085]">Current Status</p>
              <div className="mt-1 flex items-center gap-2.5 flex-wrap">
                <StatusBadge status={status} />
                <span className="text-xs font-mono text-[#475467] tabular-nums">
                  {formatCountdownLabel(doc.expiryDate, doc.statusOverride)}
                </span>
              </div>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs text-[#667085]">Expires On</p>
            <p className="mt-1 text-base font-mono font-semibold text-[#101828] tabular-nums">
              {formatShortDate(doc.expiryDate)}
            </p>
          </div>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="flex items-start gap-2.5">
            <Building className="h-4 w-4 text-[#98A2B3] mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-[#667085]">Issuing Authority</p>
              <p className="font-medium text-[#101828]">{doc.issuer}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <User className="h-4 w-4 text-[#98A2B3] mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-[#667085]">Owner / Assignee</p>
              <p className="font-medium text-[#101828]">
                {doc.ownerName}
                {doc.department ? ` · ${doc.department}` : ''}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Calendar className="h-4 w-4 text-[#98A2B3] mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-[#667085]">Issue Date</p>
              <p className="font-medium font-mono text-[#101828] tabular-nums">
                {formatShortDate(doc.issueDate)}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Bell className="h-4 w-4 text-[#98A2B3] mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-[#667085]">Reminder Lead Time</p>
              <p className="font-medium text-[#101828] tabular-nums">
                {doc.reminderDays} days before expiry
              </p>
            </div>
          </div>
        </div>

        {/* Notes */}
        {doc.notes && (
          <div>
            <p className="text-xs font-semibold text-[#344054] mb-1.5">Renewal Notes</p>
            <p className="rounded-xl bg-[#F9FAFB] border border-[#EAECF0] p-3.5 text-sm leading-relaxed text-[#475467]">
              {doc.notes}
            </p>
          </div>
        )}

        {/* File Preview */}
        <div>
          <p className="text-xs font-semibold text-[#344054] mb-2">Attached Document Scan</p>
          {doc.attachment ? (
            <div className="rounded-xl border border-[#E4E7EC] overflow-hidden bg-[#F9FAFB]">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#EAECF0] bg-white">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="h-4 w-4 text-[#4F46E5] shrink-0" />
                  <span className="text-xs font-medium text-[#101828] truncate">
                    {doc.attachment.name}
                  </span>
                  <span className="text-xs text-[#98A2B3] shrink-0">
                    ({formatFileSize(doc.attachment.size)})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadAttachment}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA] shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download</span>
                </button>
              </div>
              {doc.attachment.type.startsWith('image/') ? (
                <div className="p-3 flex justify-center bg-[#F2F4F7]">
                  <img
                    src={doc.attachment.dataUrl}
                    alt={doc.attachment.name}
                    className="max-h-72 rounded-lg object-contain border border-[#E4E7EC]"
                  />
                </div>
              ) : (
                <iframe
                  title={doc.attachment.name}
                  src={doc.attachment.dataUrl}
                  className="w-full h-72 bg-white"
                />
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#D0D5DD] bg-[#F9FAFB] px-4 py-6 text-center">
              <FileText className="h-5 w-5 text-[#98A2B3] mx-auto mb-1.5" />
              <p className="text-xs text-[#667085]">
                No PDF or image attached yet. Click Edit to drag and drop a scan.
              </p>
            </div>
          )}
        </div>

        {/* History */}
        <div>
          <p className="text-xs font-semibold text-[#344054] mb-2">Document History</p>
          <div className="space-y-2.5">
            {doc.history.map((entry) => (
              <div key={entry.id} className="flex items-start justify-between gap-3 text-xs">
                <div className="flex items-start gap-2 min-w-0">
                  <Clock className="h-3.5 w-3.5 text-[#98A2B3] mt-0.5 shrink-0" />
                  <span className="text-[#344054]">
                    {entry.action} <span className="text-[#667085]">by {entry.actor}</span>
                  </span>
                </div>
                <span className="text-[#98A2B3] whitespace-nowrap shrink-0 tabular-nums">
                  {formatRelativeTime(entry.date)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
};
