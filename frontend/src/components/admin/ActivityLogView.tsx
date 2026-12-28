import React, { useMemo, useState } from 'react';
import { FileText, Users, RefreshCw, Building2, FolderKanban, Shield } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRelativeTime } from '../../utils/dateUtils';
import { ActivityLog } from '../../types';

const ICONS: Record<ActivityLog['category'], React.ComponentType<{ className?: string }>> = {
  document: FileText,
  user: Users,
  renewal: RefreshCw,
  organization: Building2,
  category: FolderKanban,
  auth: Shield,
};

export const ActivityLogView: React.FC = () => {
  const { data } = useApp();
  const [filter, setFilter] = useState<'all' | ActivityLog['category']>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return data.activityLogs;
    return data.activityLogs.filter((l) => l.category === filter);
  }, [data.activityLogs, filter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#101828]">Activity Timeline</h1>
        <p className="mt-1 text-sm text-[#667085]">
          Audit trail of document edits, renewal approvals, and administrative updates.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {(['all', 'document', 'renewal', 'user', 'organization', 'category'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              filter === cat
                ? 'bg-[#EEF2FF] text-[#4F46E5]'
                : 'bg-white border border-[#E4E7EC] text-[#667085] hover:text-[#101828]'
            }`}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      <div className="surface-card overflow-hidden">
        <div className="divide-y divide-[#EAECF0]">
          {filtered.map((entry) => {
            const Icon = ICONS[entry.category] || FileText;
            return (
              <div key={entry.id} className="flex items-start justify-between gap-4 px-5 py-4 hover:bg-[#F9FAFB] transition-colors">
                <div className="flex items-start gap-3.5 min-w-0">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F2F4F7] text-[#475467] shrink-0">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm text-[#101828]">
                      <span className="font-semibold">{entry.actorName}</span>{' '}
                      <span className="text-[#475467]">{entry.action.toLowerCase()}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-[#667085] truncate">
                      {entry.target} · <span className="capitalize">{entry.actorRole}</span>
                    </p>
                  </div>
                </div>
                <span className="text-xs text-[#98A2B3] whitespace-nowrap shrink-0 tabular-nums">
                  {formatRelativeTime(entry.timestamp)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
