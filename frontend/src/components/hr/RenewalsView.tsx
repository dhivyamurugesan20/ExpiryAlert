import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, Plus, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../ui/StatusBadge';
import { Modal } from '../ui/Modal';
import { EmptyState } from '../ui/EmptyState';
import { addDaysISO, formatRelativeTime, formatShortDate } from '../../utils/dateUtils';
import { RenewalStatus } from '../../types';

export const RenewalsView: React.FC = () => {
  const { data, scopedDocuments, resolveRenewalRequest, createRenewalRequest } = useApp();
  const [statusFilter, setStatusFilter] = useState<'all' | RenewalStatus>('all');
  const [newOpen, setNewOpen] = useState(false);

  const [documentId, setDocumentId] = useState(scopedDocuments[0]?.id || '');
  const [targetExpiryDate, setTargetExpiryDate] = useState(addDaysISO(365));
  const [reason, setReason] = useState('');

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return data.renewalRequests;
    return data.renewalRequests.filter((r) => r.status === statusFilter);
  }, [data.renewalRequests, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const doc = data.documents.find((d) => d.id === documentId);
    if (!doc || !reason.trim()) return;
    createRenewalRequest({
      documentId: doc.id,
      documentTitle: doc.title,
      employeeId: doc.employeeId || 'emp-1',
      employeeName: doc.ownerName,
      department: doc.department || 'Operations',
      targetExpiryDate,
      reason: reason.trim(),
    });
    setReason('');
    setNewOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#101828]">
            Renewal Requests
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Review, approve, or return employee license and compliance renewal requests.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDocumentId(scopedDocuments[0]?.id || '');
            setNewOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>New Request</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="inline-flex items-center gap-1 rounded-xl bg-white border border-[#E4E7EC] p-1">
        {(['all', 'pending', 'approved', 'rejected'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              statusFilter === tab
                ? 'bg-[#EEF2FF] text-[#4F46E5]'
                : 'text-[#667085] hover:text-[#101828]'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((req) => (
            <div key={req.id} className="surface-card p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#101828]">{req.documentTitle}</h3>
                    <p className="text-xs text-[#667085] mt-0.5">
                      {req.employeeName} · {req.department} · Requested {formatRelativeTime(req.requestedDate)}
                    </p>
                  </div>
                  <StatusBadge status={req.status} compact />
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#475467]">{req.reason}</p>

                <div className="mt-4 pt-3 border-t border-[#F2F4F7] flex flex-wrap items-center justify-between gap-2 text-xs text-[#667085]">
                  <span>
                    Target New Expiry:{' '}
                    <span className="font-mono font-semibold text-[#101828] tabular-nums">
                      {formatShortDate(req.targetExpiryDate)}
                    </span>
                  </span>
                  {req.reviewedBy && (
                    <span>Reviewed by {req.reviewedBy}</span>
                  )}
                </div>
                {req.reviewerNote && (
                  <p className="mt-2 rounded-lg bg-[#F7F8FC] px-3 py-2 text-xs text-[#475467]">
                    Note: {req.reviewerNote}
                  </p>
                )}
              </div>

              {req.status === 'pending' && (
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      resolveRenewalRequest(req.id, 'rejected', 'Returned pending revised documentation.')
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-3.5 py-2 text-xs font-semibold text-[#344054] hover:bg-[#FEF2F2] hover:text-[#B91C1C] hover:border-[#FECACA] transition-colors"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      resolveRenewalRequest(req.id, 'approved', 'Approved for processing.')
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#4338CA] transition-colors"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve Renewal
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="surface-card">
          <EmptyState
            icon={RefreshCw}
            title="No renewal requests"
            description="No requests match the selected approval status."
            actionLabel="Show All Requests"
            onAction={() => setStatusFilter('all')}
          />
        </div>
      )}

      <Modal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="Submit Renewal Request"
        maxWidthClass="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setNewOpen(false)}
              className="rounded-lg border border-[#D0D5DD] bg-white px-4 py-2 text-sm font-medium text-[#344054]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="renewal-form"
              className="rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA]"
            >
              Submit Request
            </button>
          </>
        }
      >
        <form id="renewal-form" onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1">Document</label>
            <select
              value={documentId}
              onChange={(e) => setDocumentId(e.target.value)}
              className="w-full h-10 rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm"
            >
              {scopedDocuments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title} ({d.ownerName})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1">
              Target Renewed Expiry Date
            </label>
            <input
              type="date"
              value={targetExpiryDate}
              onChange={(e) => setTargetExpiryDate(e.target.value)}
              className="w-full h-10 rounded-lg border border-[#D0D5DD] px-3 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#344054] mb-1">
              Justification / Notes *
            </label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why renewal is requested and any fee or exam details..."
              className="w-full rounded-lg border border-[#D0D5DD] p-3 text-sm resize-none"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
