import { DocumentItem, DocumentStatus } from '../types';

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(days: number, fromDate?: Date): string {
  const base = fromDate ? new Date(fromDate) : new Date();
  base.setHours(0, 0, 0, 0);
  base.setDate(base.getDate() + days);
  const y = base.getFullYear();
  const m = String(base.getMonth() + 1).padStart(2, '0');
  const d = String(base.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDaysRemaining(expiryDate: string): number {
  const [y, m, d] = expiryDate.split('-').map(Number);
  if (!y || !m || !d) return 0;
  const target = new Date(y, m - 1, d);
  target.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function computeDocumentStatus(doc: Pick<DocumentItem, 'expiryDate' | 'reminderDays' | 'statusOverride'>): DocumentStatus {
  if (doc.statusOverride === 'renewal') return 'renewal';
  const days = getDaysRemaining(doc.expiryDate);
  if (days < 0) return 'expired';
  if (days <= Math.max(doc.reminderDays || 30, 30)) return 'expiring';
  return 'valid';
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '—';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatCountdownLabel(expiryDate: string, statusOverride?: 'renewal'): string {
  if (statusOverride === 'renewal') return 'Renewal underway';
  const days = getDaysRemaining(expiryDate);
  if (days < 0) {
    const abs = Math.abs(days);
    return `Expired ${abs} ${abs === 1 ? 'day' : 'days'} ago`;
  }
  if (days === 0) return 'Expires today';
  if (days === 1) return 'Expires tomorrow';
  if (days <= 30) return `${days} days left`;
  if (days <= 90) return `${Math.ceil(days / 7)} weeks left`;
  return `${days} days left`;
}

export function formatRelativeTime(isoTimestamp: string): string {
  const dt = new Date(isoTimestamp);
  const diffSec = Math.floor((Date.now() - dt.getTime()) / 1000);
  if (Number.isNaN(diffSec) || diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  const days = Math.floor(diffSec / 86400);
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days}d ago`;
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function exportDocumentsCSV(docs: DocumentItem[], filename = 'expiryalert-documents.csv'): void {
  const headers = ['Title', 'Document Number', 'Category', 'Issuer', 'Owner', 'Department', 'Issue Date', 'Expiry Date', 'Days Remaining', 'Status'];
  const rows = docs.map((d) => [
    d.title,
    d.documentNumber,
    d.categoryName,
    d.issuer,
    d.ownerName,
    d.department || 'Personal',
    d.issueDate,
    d.expiryDate,
    String(getDaysRemaining(d.expiryDate)),
    computeDocumentStatus(d),
  ]);
  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
