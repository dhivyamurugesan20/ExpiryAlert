import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Download,
  Eye,
  Edit3,
  Trash2,
  RefreshCw,
  FileText,
  ChevronLeft,
  ChevronRight,
  Paperclip,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../ui/StatusBadge';
import { CategoryIcon } from '../ui/CategoryIcon';
import { DropdownMenu } from '../ui/DropdownMenu';
import { EmptyState } from '../ui/EmptyState';
import { ConfirmModal } from '../ui/ConfirmModal';
import { DocumentModal } from './DocumentModal';
import {
  computeDocumentStatus,
  exportDocumentsCSV,
  formatCountdownLabel,
  formatShortDate,
  getDaysRemaining,
} from '../../utils/dateUtils';
import { DocumentItem, DocumentStatus } from '../../types';

const PAGE_SIZE = 7;

export const DocumentsView: React.FC = () => {
  const {
    data,
    scopedDocuments,
    openDocumentPreview,
    deleteDocument,
    toggleRenewalStatus,
    addToast,
  } = useApp();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | DocumentStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'expiry-asc' | 'expiry-desc' | 'title'>('expiry-asc');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<DocumentItem | null>(null);
  const [deletingDoc, setDeletingDoc] = useState<DocumentItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scopedDocuments
      .filter((doc) => {
        const st = computeDocumentStatus(doc);
        if (statusFilter !== 'all' && st !== statusFilter) return false;
        if (categoryFilter !== 'all' && doc.categoryId !== categoryFilter) return false;
        if (!q) return true;
        return (
          doc.title.toLowerCase().includes(q) ||
          doc.documentNumber.toLowerCase().includes(q) ||
          doc.issuer.toLowerCase().includes(q) ||
          doc.ownerName.toLowerCase().includes(q) ||
          doc.categoryName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        if (sortBy === 'expiry-desc') return getDaysRemaining(b.expiryDate) - getDaysRemaining(a.expiryDate);
        return getDaysRemaining(a.expiryDate) - getDaysRemaining(b.expiryDate);
      });
  }, [scopedDocuments, query, statusFilter, categoryFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const getCategoryMeta = (id: string) => data.categories.find((c) => c.id === id);

  const handleExport = () => {
    exportDocumentsCSV(filtered);
    addToast({ title: 'CSV exported', description: `${filtered.length} records downloaded.`, variant: 'success' });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#101828]">Documents</h1>
          <p className="mt-1 text-sm text-[#667085]">
            Search, filter, preview scans, and renew every tracked document from one table.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-3.5 py-2 text-sm font-medium text-[#344054] hover:bg-[#F9FAFB] transition-colors whitespace-nowrap"
          >
            <Download className="h-4 w-4 text-[#667085]" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingDoc(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Add Document</span>
          </button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="surface-card overflow-hidden">
        {/* Search & Filter Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#EAECF0] p-4">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A2B3]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, ID, issuer, or owner..."
              className="w-full h-9 rounded-lg border border-[#E4E7EC] bg-[#F7F8FC] pl-9 pr-3 text-sm text-[#101828] placeholder:text-[#98A2B3] focus:bg-white focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Status Segmented Select */}
            <div className="inline-flex items-center gap-0.5 rounded-lg bg-[#F2F4F7] p-0.5">
              {(['all', 'valid', 'expiring', 'expired', 'renewal'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setStatusFilter(st);
                    setPage(1);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-white text-[#101828] shadow-xs'
                      : 'text-[#667085] hover:text-[#101828]'
                  }`}
                >
                  {st === 'all' ? 'All' : st === 'expiring' ? 'Expiring' : st.charAt(0).toUpperCase() + st.slice(1)}
                </button>
              ))}
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by category"
              className="h-8 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-[#344054] focus:border-[#4F46E5] focus:outline-none"
            >
              <option value="all">All Categories</option>
              {data.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort documents"
              className="h-8 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-[#344054] focus:border-[#4F46E5] focus:outline-none"
            >
              <option value="expiry-asc">Expiry: Soonest first</option>
              <option value="expiry-desc">Expiry: Latest first</option>
              <option value="title">Title: A–Z</option>
            </select>
          </div>
        </div>

        {/* Table Content */}
        {paginated.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EAECF0] bg-[#F9FAFB] text-[12px] font-medium text-[#667085]">
                    <th className="py-3 px-5">Document</th>
                    <th className="py-3 px-4 hidden lg:table-cell">Category</th>
                    <th className="py-3 px-4 hidden md:table-cell">Owner</th>
                    <th className="py-3 px-4">Expiry Date</th>
                    <th className="py-3 px-4 hidden sm:table-cell">Countdown</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECF0] text-sm">
                  {paginated.map((doc) => {
                    const status = computeDocumentStatus(doc);
                    const cat = getCategoryMeta(doc.categoryId);
                    return (
                      <tr
                        key={doc.id}
                        onClick={() => openDocumentPreview(doc.id)}
                        className="hover:bg-[#F9FAFB] transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3 min-w-0">
                            <CategoryIcon name={cat?.iconName} color={cat?.color} size="sm" />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <p className="font-medium text-[#101828] truncate max-w-[220px]">
                                  {doc.title}
                                </p>
                                {doc.attachment && (
                                  <Paperclip className="h-3.5 w-3.5 text-[#98A2B3] shrink-0" aria-label="Has attachment" />
                                )}
                              </div>
                              <p className="text-xs text-[#667085] font-mono truncate">
                                {doc.documentNumber} · {doc.issuer}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-[#475467] hidden lg:table-cell whitespace-nowrap">
                          {doc.categoryName}
                        </td>
                        <td className="py-3.5 px-4 hidden md:table-cell">
                          <p className="text-[13px] font-medium text-[#344054] whitespace-nowrap">
                            {doc.ownerName}
                          </p>
                          <p className="text-xs text-[#98A2B3] whitespace-nowrap">
                            {doc.department || 'Personal'}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[13px] text-[#344054] tabular-nums whitespace-nowrap">
                          {formatShortDate(doc.expiryDate)}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#475467] tabular-nums hidden sm:table-cell whitespace-nowrap">
                          {formatCountdownLabel(doc.expiryDate, doc.statusOverride)}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={status} compact />
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <DropdownMenu
                            actions={[
                              { label: 'View details', icon: Eye, onClick: () => openDocumentPreview(doc.id) },
                              {
                                label: 'Edit document',
                                icon: Edit3,
                                onClick: () => {
                                  setEditingDoc(doc);
                                  setModalOpen(true);
                                },
                              },
                              {
                                label: doc.statusOverride === 'renewal' ? 'Clear renewal flag' : 'Mark renewing',
                                icon: RefreshCw,
                                onClick: () => toggleRenewalStatus(doc.id),
                              },
                              {
                                label: 'Delete document',
                                icon: Trash2,
                                danger: true,
                                dividerBefore: true,
                                onClick: () => setDeletingDoc(doc),
                              },
                            ]}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#EAECF0] px-5 py-3.5 bg-[#F9FAFB]">
              <p className="text-xs text-[#667085] tabular-nums">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of{' '}
                {filtered.length} documents
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#D0D5DD] bg-white px-2.5 text-xs font-medium text-[#344054] disabled:opacity-40 hover:bg-[#F2F4F7] transition-colors"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <span className="px-2 text-xs font-medium text-[#475467] tabular-nums">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#D0D5DD] bg-white px-2.5 text-xs font-medium text-[#344054] disabled:opacity-40 hover:bg-[#F2F4F7] transition-colors"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <EmptyState
            icon={FileText}
            title="No documents found"
            description={
              query || statusFilter !== 'all' || categoryFilter !== 'all'
                ? 'Try clearing your search or adjusting the active status and category filters.'
                : 'Add your first passport, license, certificate, or policy to start tracking reminders.'
            }
            actionLabel={
              query || statusFilter !== 'all' || categoryFilter !== 'all'
                ? 'Clear Filters'
                : 'Add Document'
            }
            onAction={() => {
              if (query || statusFilter !== 'all' || categoryFilter !== 'all') {
                setQuery('');
                setStatusFilter('all');
                setCategoryFilter('all');
              } else {
                setEditingDoc(null);
                setModalOpen(true);
              }
            }}
          />
        )}
      </div>

      <DocumentModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingDoc(null);
        }}
        initialDoc={editingDoc}
      />

      <ConfirmModal
        open={Boolean(deletingDoc)}
        onClose={() => setDeletingDoc(null)}
        onConfirm={() => deletingDoc && deleteDocument(deletingDoc.id)}
        title="Delete document?"
        description={`Are you sure you want to delete "${deletingDoc?.title}"? This removes the document and its local attachment preview.`}
      />
    </div>
  );
};
