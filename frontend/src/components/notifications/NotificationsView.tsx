import React, { useMemo, useState } from 'react';
import {
  Bell,
  AlertTriangle,
  XCircle,
  RefreshCw,
  Info,
  UploadCloud,
  CheckCheck,
  Trash2,
  Check,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EmptyState } from '../ui/EmptyState';
import { formatRelativeTime } from '../../utils/dateUtils';
import { AppNotification } from '../../types';

const TYPE_META: Record<
  AppNotification['type'],
  { icon: React.ComponentType<{ className?: string }>; bg: string; color: string; label: string }
> = {
  expiry: { icon: AlertTriangle, bg: 'bg-[#FFFBEB]', color: 'text-[#D97706]', label: 'Expiring Alert' },
  expired: { icon: XCircle, bg: 'bg-[#FEF2F2]', color: 'text-[#EF4444]', label: 'Expired' },
  renewal: { icon: RefreshCw, bg: 'bg-[#EFF6FF]', color: 'text-[#2563EB]', label: 'Renewal' },
  upload: { icon: UploadCloud, bg: 'bg-[#ECFDF3]', color: 'text-[#16A34A]', label: 'Upload' },
  system: { icon: Info, bg: 'bg-[#EEF2FF]', color: 'text-[#4F46E5]', label: 'System' },
};

export const NotificationsView: React.FC = () => {
  const {
    scopedNotifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    clearReadNotifications,
    openDocumentPreview,
  } = useApp();

  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  const filtered = useMemo(() => {
    if (filter === 'unread') return scopedNotifications.filter((n) => !n.read);
    if (filter === 'read') return scopedNotifications.filter((n) => n.read);
    return scopedNotifications;
  }, [scopedNotifications, filter]);

  const readCount = scopedNotifications.length - unreadCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#101828]">
            Notification Center
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Review upcoming expiry alerts, renewal workflow updates, and compliance notices.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={readCount === 0}
            onClick={clearReadNotifications}
            className="rounded-lg border border-[#D0D5DD] bg-white px-3.5 py-2 text-sm font-medium text-[#344054] disabled:opacity-40 hover:bg-[#F9FAFB] transition-colors whitespace-nowrap"
          >
            Clear Read
          </button>
          <button
            type="button"
            disabled={unreadCount === 0}
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white disabled:opacity-40 hover:bg-[#4338CA] transition-colors whitespace-nowrap"
          >
            <CheckCheck className="h-4 w-4" />
            <span>Mark All Read</span>
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="surface-card p-4">
          <p className="text-xs font-medium text-[#667085]">Total Alerts</p>
          <p className="mt-1.5 text-2xl font-semibold text-[#101828] tabular-nums">
            {scopedNotifications.length}
          </p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs font-medium text-[#667085]">Unread</p>
          <p className="mt-1.5 text-2xl font-semibold text-[#4F46E5] tabular-nums">
            {unreadCount}
          </p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs font-medium text-[#667085]">Reviewed</p>
          <p className="mt-1.5 text-2xl font-semibold text-[#16A34A] tabular-nums">
            {readCount}
          </p>
        </div>
      </div>

      {/* Filter & List */}
      <div className="surface-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#EAECF0] px-5 py-3.5">
          <div className="inline-flex items-center gap-1 rounded-lg bg-[#F2F4F7] p-1">
            {(['all', 'unread', 'read'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  filter === tab
                    ? 'bg-white text-[#101828] shadow-xs'
                    : 'text-[#667085] hover:text-[#101828]'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
          <span className="text-xs text-[#667085] tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {filtered.length > 0 ? (
          <div className="divide-y divide-[#EAECF0]">
            {filtered.map((n) => {
              const meta = TYPE_META[n.type];
              const Icon = meta.icon;
              return (
                <div
                  key={n.id}
                  className={`flex flex-col sm:flex-row sm:items-start justify-between gap-4 px-5 py-4 transition-colors ${
                    n.read ? 'bg-white' : 'bg-[#EEF2FF]/35'
                  }`}
                >
                  <div
                    onClick={() => {
                      markNotificationRead(n.id);
                      if (n.documentId) openDocumentPreview(n.documentId);
                    }}
                    className={`flex items-start gap-3.5 min-w-0 flex-1 ${
                      n.documentId ? 'cursor-pointer' : ''
                    }`}
                  >
                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl shrink-0 ${meta.bg} ${meta.color}`}>
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className={`text-sm ${n.read ? 'font-medium text-[#344054]' : 'font-semibold text-[#101828]'}`}>
                          {n.title}
                        </p>
                        {!n.read && (
                          <span className="h-2 w-2 rounded-full bg-[#4F46E5] shrink-0" />
                        )}
                      </div>
                      <p className="mt-1 text-[13px] text-[#475467] leading-relaxed">
                        {n.message}
                      </p>
                      <p className="mt-1.5 text-xs text-[#98A2B3]">
                        {meta.label} · {formatRelativeTime(n.createdAt)}
                        {n.documentId ? ' · Click to view document' : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        title="Mark as read"
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-[#344054] hover:bg-[#F2F4F7]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Read</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteNotification(n.id)}
                      title="Delete notification"
                      aria-label="Delete notification"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#98A2B3] hover:bg-[#FEF2F2] hover:text-[#EF4444] transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={Bell}
            title="You are all caught up"
            description={
              filter === 'unread'
                ? 'There are no unread alerts waiting for your attention.'
                : 'No notifications match the selected filter.'
            }
            actionLabel={filter !== 'all' ? 'View All Notifications' : undefined}
            onAction={filter !== 'all' ? () => setFilter('all') : undefined}
          />
        )}
      </div>
    </div>
  );
};
