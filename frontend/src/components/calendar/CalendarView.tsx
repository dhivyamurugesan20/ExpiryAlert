import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../ui/StatusBadge';
import { DocumentModal } from '../documents/DocumentModal';
import {
  computeDocumentStatus,
  formatCountdownLabel,
  formatShortDate,
  getDaysRemaining,
} from '../../utils/dateUtils';
import { DocumentStatus } from '../../types';

const DOT_COLOR: Record<DocumentStatus, string> = {
  valid: 'bg-[#16A34A]',
  expiring: 'bg-[#F59E0B]',
  expired: 'bg-[#EF4444]',
  renewal: 'bg-[#3B82F6]',
};

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarView: React.FC = () => {
  const { scopedDocuments, openDocumentPreview } = useApp();
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedISO, setSelectedISO] = useState(() => {
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  });
  const [addOpen, setAddOpen] = useState(false);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const docsByDate = useMemo(() => {
    const map = new Map<string, typeof scopedDocuments>();
    scopedDocuments.forEach((doc) => {
      const list = map.get(doc.expiryDate) || [];
      list.push(doc);
      map.set(doc.expiryDate, list);
    });
    return map;
  }, [scopedDocuments]);

  const calendarCells = useMemo(() => {
    const firstDayIdx = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();
    const cells: { iso: string; day: number; inMonth: boolean }[] = [];

    for (let i = firstDayIdx - 1; i >= 0; i--) {
      const dt = new Date(year, month - 1, prevMonthDays - i);
      cells.push({
        iso: `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`,
        day: prevMonthDays - i,
        inMonth: false,
      });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        iso: `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        day: d,
        inMonth: true,
      });
    }
    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d++) {
      const dt = new Date(year, month + 1, d);
      cells.push({
        iso: `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`,
        day: d,
        inMonth: false,
      });
    }
    return cells;
  }, [year, month]);

  const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const selectedDocs = docsByDate.get(selectedISO) || [];

  const upcomingDocs = useMemo(
    () =>
      [...scopedDocuments]
        .filter((d) => getDaysRemaining(d.expiryDate) >= -14)
        .sort((a, b) => getDaysRemaining(a.expiryDate) - getDaysRemaining(b.expiryDate))
        .slice(0, 6),
    [scopedDocuments]
  );

  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const goToday = () => {
    setCursor(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedISO(todayISO);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#101828]">
            Expiry Calendar
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Plan ahead with a monthly view of color-coded renewal deadlines.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add Document</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Monthly Grid */}
        <div className="xl:col-span-8 surface-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAECF0] px-5 py-4">
            <div className="flex items-center gap-3">
              <h2 className="text-[16px] font-semibold text-[#101828] min-w-[160px]">
                {monthLabel}
              </h2>
              <div className="inline-flex items-center rounded-lg border border-[#D0D5DD] bg-white">
                <button
                  type="button"
                  onClick={() => setCursor(new Date(year, month - 1, 1))}
                  aria-label="Previous month"
                  className="p-1.5 text-[#475467] hover:bg-[#F2F4F7] rounded-l-lg"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCursor(new Date(year, month + 1, 1))}
                  aria-label="Next month"
                  className="p-1.5 text-[#475467] hover:bg-[#F2F4F7] rounded-r-lg border-l border-[#EAECF0]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={goToday}
                className="rounded-lg border border-[#D0D5DD] bg-white px-3 py-1.5 text-xs font-medium text-[#344054] hover:bg-[#F9FAFB]"
              >
                Today
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[#667085]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#16A34A]" /> Valid
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#F59E0B]" /> Expiring
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#3B82F6]" /> Renewal
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#EF4444]" /> Expired
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-[#EAECF0] bg-[#F9FAFB]">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-2.5 text-center text-[11px] font-semibold text-[#667085]">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-[#F2F4F7]">
            {calendarCells.map((cell) => {
              const items = docsByDate.get(cell.iso) || [];
              const isToday = cell.iso === todayISO;
              const isSelected = cell.iso === selectedISO;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedISO(cell.iso)}
                  className={`min-h-[82px] sm:min-h-[96px] p-2 text-left align-top transition-colors flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#EEF2FF]/70 ring-1 ring-inset ring-[#4F46E5]'
                      : cell.inMonth
                      ? 'bg-white hover:bg-[#F9FAFB]'
                      : 'bg-[#F9FAFB]/60 text-[#98A2B3]'
                  }`}
                >
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium tabular-nums ${
                      isToday
                        ? 'bg-[#4F46E5] text-white'
                        : cell.inMonth
                        ? 'text-[#344054]'
                        : 'text-[#98A2B3]'
                    }`}
                  >
                    {cell.day}
                  </span>

                  {items.length > 0 && (
                    <div className="mt-1 space-y-1 w-full">
                      {items.slice(0, 2).map((doc) => {
                        const st = computeDocumentStatus(doc);
                        return (
                          <span
                            key={doc.id}
                            className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium bg-[#F7F8FC] text-[#344054] truncate border border-[#EAECF0]"
                          >
                            <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${DOT_COLOR[st]}`} />
                            <span className="truncate hidden sm:inline">{doc.title}</span>
                            <span className="sm:hidden">{items.length}</span>
                          </span>
                        );
                      })}
                      {items.length > 2 && (
                        <span className="block px-1 text-[10px] font-medium text-[#667085]">
                          +{items.length - 2} more
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side Panel */}
        <div className="xl:col-span-4 space-y-5">
          {/* Selected Date Card */}
          <div className="surface-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-[#101828]">
                {formatShortDate(selectedISO)}
              </h3>
              <CalendarIcon className="h-4 w-4 text-[#667085]" />
            </div>
            {selectedDocs.length > 0 ? (
              <div className="space-y-2.5">
                {selectedDocs.map((doc) => {
                  const st = computeDocumentStatus(doc);
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => openDocumentPreview(doc.id)}
                      className="w-full rounded-xl border border-[#EAECF0] bg-[#F9FAFB] p-3 text-left hover:border-[#4F46E5]/50 hover:bg-[#EEF2FF]/35 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[13px] font-semibold text-[#101828]">{doc.title}</p>
                        <StatusBadge status={st} compact />
                      </div>
                      <p className="mt-1 text-xs text-[#667085]">
                        {doc.categoryName} · {doc.ownerName}
                      </p>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#667085] py-4 text-center rounded-xl border border-dashed border-[#E4E7EC]">
                No documents expire on this date.
              </p>
            )}
          </div>

          {/* Upcoming Expiries List */}
          <div className="surface-card overflow-hidden">
            <div className="border-b border-[#EAECF0] px-5 py-3.5">
              <h3 className="text-sm font-semibold text-[#101828]">Upcoming Expiries</h3>
              <p className="text-xs text-[#667085]">Nearest renewal dates</p>
            </div>
            <div className="divide-y divide-[#F2F4F7]">
              {upcomingDocs.map((doc) => {
                const st = computeDocumentStatus(doc);
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => {
                      openDocumentPreview(doc.id);
                    }}
                    className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left hover:bg-[#F9FAFB] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-[#101828] truncate">{doc.title}</p>
                      <p className="text-xs text-[#667085] font-mono tabular-nums">
                        {formatShortDate(doc.expiryDate)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`block text-[11px] font-medium tabular-nums ${
                          st === 'expired'
                            ? 'text-[#B91C1C]'
                            : st === 'expiring'
                            ? 'text-[#B45309]'
                            : st === 'renewal'
                            ? 'text-[#1D4ED8]'
                            : 'text-[#15803D]'
                        }`}
                      >
                        {formatCountdownLabel(doc.expiryDate, doc.statusOverride)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <DocumentModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  );
};
