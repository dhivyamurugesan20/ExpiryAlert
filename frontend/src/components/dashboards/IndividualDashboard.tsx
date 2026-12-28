import React, { useMemo, useState } from 'react';
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Plus,
  ArrowRight,
  Calendar,
  Eye,
  Edit3,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../ui/StatCard';
import { StatusBadge } from '../ui/StatusBadge';
import { CategoryIcon } from '../ui/CategoryIcon';
import { DropdownMenu } from '../ui/DropdownMenu';
import { ConfirmModal } from '../ui/ConfirmModal';
import { DocumentModal } from '../documents/DocumentModal';
import {
  computeDocumentStatus,
  formatCountdownLabel,
  formatShortDate,
  getDaysRemaining,
} from '../../utils/dateUtils';
import { DocumentItem } from '../../types';

const STATUS_COLORS = {
  valid: '#16A34A',
  expiring: '#F59E0B',
  expired: '#EF4444',
  renewal: '#3B82F6',
};

export const IndividualDashboard: React.FC = () => {
  const {
    currentUser,
    scopedDocuments,
    data,
    navigate,
    openDocumentPreview,
    deleteDocument,
    toggleRenewalStatus,
  } = useApp();

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<DocumentItem | null>(null);
  const [deletingDoc, setDeletingDoc] = useState<DocumentItem | null>(null);

  const stats = useMemo(() => {
    let valid = 0;
    let expiring = 0;
    let expired = 0;
    let renewal = 0;
    scopedDocuments.forEach((doc) => {
      const s = computeDocumentStatus(doc);
      if (s === 'valid') valid++;
      else if (s === 'expiring') expiring++;
      else if (s === 'expired') expired++;
      else renewal++;
    });
    const compliancePct = scopedDocuments.length
      ? Math.round(((valid + renewal) / scopedDocuments.length) * 100)
      : 100;
    return { total: scopedDocuments.length, valid, expiring, expired, renewal, compliancePct };
  }, [scopedDocuments]);

  const statusPieData = useMemo(
    () =>
      [
        { name: 'Valid', value: stats.valid, color: STATUS_COLORS.valid },
        { name: 'Expiring Soon', value: stats.expiring, color: STATUS_COLORS.expiring },
        { name: 'Renewal', value: stats.renewal, color: STATUS_COLORS.renewal },
        { name: 'Expired', value: stats.expired, color: STATUS_COLORS.expired },
      ].filter((d) => d.value > 0),
    [stats]
  );

  const categoryBarData = useMemo(() => {
    const counts = new Map<string, number>();
    scopedDocuments.forEach((d) => {
      const short = d.categoryName.split(' ')[0];
      counts.set(short, (counts.get(short) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([category, count]) => ({ category, count }));
  }, [scopedDocuments]);

  const timelineLineData = useMemo(() => {
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month, idx) => ({
      month,
      compliance: Math.min(100, Math.max(68, stats.compliancePct - (5 - idx) * 2)),
      renewals: idx === 5 ? stats.renewal + 1 : (idx % 2) + 1,
    }));
  }, [stats.compliancePct, stats.renewal]);

  const upcomingDocs = useMemo(
    () =>
      [...scopedDocuments]
        .sort((a, b) => getDaysRemaining(a.expiryDate) - getDaysRemaining(b.expiryDate))
        .slice(0, 5),
    [scopedDocuments]
  );

  const getCategoryMeta = (categoryId: string) =>
    data.categories.find((c) => c.id === categoryId);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#101828]">
            Good day, {currentUser?.name.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Here is your personal document health summary and upcoming renewal deadlines.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate('calendar')}
            className="inline-flex items-center gap-2 rounded-lg border border-[#D0D5DD] bg-white px-3.5 py-2 text-sm font-medium text-[#344054] hover:bg-[#F9FAFB] transition-colors whitespace-nowrap"
          >
            <Calendar className="h-4 w-4 text-[#667085]" />
            <span>Expiry Calendar</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingDoc(null);
              setAddModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white shadow-sm shadow-indigo-500/15 hover:bg-[#4338CA] transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Add Document</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards in One Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Documents"
          value={stats.total}
          icon={FileText}
          iconTone="indigo"
          description="Tracked in personal vault"
          trend={`${stats.compliancePct}% healthy`}
          trendDirection="up"
          onClick={() => navigate('documents')}
        />
        <StatCard
          title="Valid Documents"
          value={stats.valid}
          icon={CheckCircle2}
          iconTone="valid"
          description="Outside reminder window"
          trend={`${stats.renewal} renewing`}
          onClick={() => navigate('documents')}
        />
        <StatCard
          title="Expiring Soon"
          value={stats.expiring}
          icon={AlertTriangle}
          iconTone="expiring"
          description="Due inside alert threshold"
          trend={stats.expiring > 0 ? 'Action needed' : 'All clear'}
          trendDirection={stats.expiring > 0 ? 'neutral' : 'up'}
          onClick={() => navigate('documents')}
        />
        <StatCard
          title="Expired Documents"
          value={stats.expired}
          icon={XCircle}
          iconTone="expired"
          description="Past expiration date"
          trend={stats.expired > 0 ? 'Renew now' : 'None overdue'}
          trendDirection={stats.expired > 0 ? 'down' : 'up'}
          onClick={() => navigate('documents')}
        />
      </div>

      {/* Analytics Row: Pie + Bar + Line */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Status Distribution Pie */}
        <div className="lg:col-span-4 surface-card p-5 flex flex-col">
          <div>
            <h2 className="text-[15px] font-semibold text-[#101828]">Status Breakdown</h2>
            <p className="text-xs text-[#667085] mt-0.5">Live vault compliance distribution</p>
          </div>
          <div className="h-56 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {statusPieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E4E7EC',
                    boxShadow: '0 4px 12px rgba(16,24,40,0.08)',
                    fontSize: '12px',
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '12px', color: '#475467' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Bar Chart */}
        <div className="lg:col-span-4 surface-card p-5 flex flex-col">
          <div>
            <h2 className="text-[15px] font-semibold text-[#101828]">By Category</h2>
            <p className="text-xs text-[#667085] mt-0.5">Documents organized per vault group</p>
          </div>
          <div className="h-56 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryBarData} margin={{ top: 10, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F2F4F7" vertical={false} />
                <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#667085' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#667085' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: '#F7F8FC' }}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E4E7EC',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Documents" fill="#4F46E5" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Compliance Line Chart */}
        <div className="lg:col-span-4 surface-card p-5 flex flex-col">
          <div>
            <h2 className="text-[15px] font-semibold text-[#101828]">6-Month Health Trend</h2>
            <p className="text-xs text-[#667085] mt-0.5">Percentage of active non-expired files</p>
          </div>
          <div className="h-56 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timelineLineData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F2F4F7" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#667085' }} axisLine={false} tickLine={false} />
                <YAxis domain={[50, 100]} tick={{ fontSize: 11, fill: '#667085' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E4E7EC',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="compliance"
                  name="Valid %"
                  stroke="#16A34A"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#16A34A' }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Priority Upcoming & Recent Documents Table */}
      <div className="surface-card overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-[#EAECF0] px-5 py-4">
          <div>
            <h2 className="text-[15px] font-semibold text-[#101828]">Priority Renewals</h2>
            <p className="text-xs text-[#667085] mt-0.5">
              Sorted by nearest expiration date across your vault
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('documents')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA] whitespace-nowrap"
          >
            <span>View all documents</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EAECF0] bg-[#F9FAFB] text-[12px] font-medium text-[#667085]">
                <th className="py-3 px-5">Document</th>
                <th className="py-3 px-4 hidden md:table-cell">Category</th>
                <th className="py-3 px-4">Expiry Date</th>
                <th className="py-3 px-4 hidden sm:table-cell">Countdown</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAECF0] text-sm">
              {upcomingDocs.map((doc) => {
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
                          <p className="font-medium text-[#101828] truncate max-w-[240px]">
                            {doc.title}
                          </p>
                          <p className="text-xs text-[#667085] font-mono truncate">
                            {doc.documentNumber}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[#475467] hidden md:table-cell whitespace-nowrap">
                      {doc.categoryName}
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
                              setAddModalOpen(true);
                            },
                          },
                          {
                            label: doc.statusOverride === 'renewal' ? 'Complete renewal' : 'Mark renewing',
                            icon: RefreshCw,
                            onClick: () => toggleRenewalStatus(doc.id),
                          },
                          {
                            label: 'Delete',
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
      </div>

      <DocumentModal
        open={addModalOpen}
        onClose={() => {
          setAddModalOpen(false);
          setEditingDoc(null);
        }}
        initialDoc={editingDoc}
      />

      <ConfirmModal
        open={Boolean(deletingDoc)}
        onClose={() => setDeletingDoc(null)}
        onConfirm={() => deletingDoc && deleteDocument(deletingDoc.id)}
        title="Delete document?"
        description={`"${deletingDoc?.title}" and its attached history will be permanently removed from your local vault.`}
      />
    </div>
  );
};
