import React, { useMemo } from 'react';
import {
  Users,
  Building2,
  FileText,
  XCircle,
  ArrowRight,
  FolderKanban,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../ui/StatCard';
import { StatusBadge } from '../ui/StatusBadge';
import { computeDocumentStatus, formatRelativeTime } from '../../utils/dateUtils';

export const AdminDashboard: React.FC = () => {
  const { data, navigate } = useApp();

  const stats = useMemo(() => {
    let valid = 0;
    let expiring = 0;
    let expired = 0;
    let renewal = 0;
    data.documents.forEach((d) => {
      const s = computeDocumentStatus(d);
      if (s === 'valid') valid++;
      else if (s === 'expiring') expiring++;
      else if (s === 'expired') expired++;
      else renewal++;
    });
    return {
      users: data.users.length,
      orgs: data.organizations.length,
      docs: data.documents.length,
      valid,
      expiring,
      expired,
      renewal,
      activeUsers: data.users.filter((u) => u.status === 'active').length,
      activeOrgs: data.organizations.filter((o) => o.status === 'active').length,
    };
  }, [data]);

  const orgBarData = useMemo(
    () =>
      data.organizations.map((org) => ({
        name: org.name.split(' ')[0],
        documents: data.documents.filter((d) => d.organizationId === org.id).length,
        seats: Math.round(org.seats / 10),
      })),
    [data.organizations, data.documents]
  );

  const pieData = [
    { name: 'Valid', value: stats.valid, color: '#16A34A' },
    { name: 'Expiring', value: stats.expiring, color: '#F59E0B' },
    { name: 'Renewal', value: stats.renewal, color: '#3B82F6' },
    { name: 'Expired', value: stats.expired, color: '#EF4444' },
  ].filter((d) => d.value > 0);

  const growthData = [
    { month: 'Jul', docs: 8, users: 4 },
    { month: 'Aug', docs: 10, users: 4 },
    { month: 'Sep', docs: 12, users: 5 },
    { month: 'Oct', docs: 14, users: 6 },
    { month: 'Nov', docs: 16, users: 6 },
    { month: 'Dec', docs: stats.docs, users: stats.users },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#101828]">
            System Administration
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Platform-wide oversight of organizations, accounts, document categories, and audit logs.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate('categories')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-3.5 py-2 text-sm font-medium text-[#344054] hover:bg-[#F9FAFB] whitespace-nowrap"
          >
            <FolderKanban className="h-4 w-4 text-[#667085]" />
            <span>Categories</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('users')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] whitespace-nowrap"
          >
            <Users className="h-4 w-4" />
            <span>Manage Users</span>
          </button>
        </div>
      </div>

      {/* 4 Admin KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Users"
          value={stats.users}
          icon={Users}
          iconTone="indigo"
          description={`${stats.activeUsers} active accounts`}
          trend="All roles"
          onClick={() => navigate('users')}
        />
        <StatCard
          title="Total Organizations"
          value={stats.orgs}
          icon={Building2}
          iconTone="navy"
          description={`${stats.activeOrgs} active tenants`}
          trend={`${data.categories.length} categories`}
          onClick={() => navigate('organizations')}
        />
        <StatCard
          title="Total Documents"
          value={stats.docs}
          icon={FileText}
          iconTone="valid"
          description="Records across platform"
          trend={`${stats.valid} valid`}
          trendDirection="up"
          onClick={() => navigate('documents')}
        />
        <StatCard
          title="Expired Documents"
          value={stats.expired}
          icon={XCircle}
          iconTone="expired"
          description="Across all workspaces"
          trend={stats.expired > 0 ? 'Flagged' : 'Healthy'}
          trendDirection={stats.expired > 0 ? 'down' : 'up'}
          onClick={() => navigate('documents')}
        />
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 surface-card p-5">
          <h2 className="text-[15px] font-semibold text-[#101828]">Platform Growth</h2>
          <p className="text-xs text-[#667085] mt-0.5">Tracked documents & active accounts</p>
          <div className="h-60 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={growthData} margin={{ top: 5, right: 12, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F2F4F7" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#667085' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#667085' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #E4E7EC', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="docs" name="Documents" stroke="#4F46E5" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="users" name="Users" stroke="#3B82F6" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 surface-card p-5">
          <h2 className="text-[15px] font-semibold text-[#101828]">Documents by Organization</h2>
          <p className="text-xs text-[#667085] mt-0.5">Active file distribution across tenants</p>
          <div className="h-60 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={orgBarData} margin={{ top: 5, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F2F4F7" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#667085' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#667085' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #E4E7EC', fontSize: '12px' }} />
                <Bar dataKey="documents" name="Documents" fill="#4F46E5" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-3 surface-card p-5">
          <h2 className="text-[15px] font-semibold text-[#101828]">Global Status</h2>
          <p className="text-xs text-[#667085] mt-0.5">All records combined</p>
          <div className="h-60 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={44}
                  outerRadius={68}
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #E4E7EC', fontSize: '12px' }} />
                <Legend verticalAlign="bottom" iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Organizations Snapshot + Recent Activity Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 surface-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#EAECF0] px-5 py-4">
            <div>
              <h2 className="text-[15px] font-semibold text-[#101828]">Organizations</h2>
              <p className="text-xs text-[#667085] mt-0.5">Active workspaces and seat tiers</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('organizations')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5]"
            >
              <span>Manage all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAECF0] bg-[#F9FAFB] text-[12px] font-medium text-[#667085]">
                  <th className="py-3 px-5">Organization</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Plan</th>
                  <th className="py-3 px-4 text-right">Seats</th>
                  <th className="py-3 px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECF0] text-sm">
                {data.organizations.map((org) => (
                  <tr key={org.id} className="hover:bg-[#F9FAFB] transition-colors">
                    <td className="py-3.5 px-5">
                      <p className="font-medium text-[#101828]">{org.name}</p>
                      <p className="text-xs text-[#667085]">{org.industry} · {org.location}</p>
                    </td>
                    <td className="py-3.5 px-4 text-[#475467] hidden sm:table-cell">{org.plan}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-[13px] text-[#344054] tabular-nums">
                      {org.seats}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <StatusBadge status={org.status} compact />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 surface-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#EAECF0] px-5 py-4">
            <div>
              <h2 className="text-[15px] font-semibold text-[#101828]">Recent Activity</h2>
              <p className="text-xs text-[#667085] mt-0.5">Latest system events</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('activity')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5]"
            >
              <span>Full log</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#F2F4F7]">
            {data.activityLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="px-5 py-3.5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13px] text-[#101828]">
                    <span className="font-semibold">{log.actorName}</span>{' '}
                    <span className="text-[#475467]">{log.action.toLowerCase()}</span>
                  </p>
                  <p className="text-xs text-[#667085] truncate mt-0.5">{log.target}</p>
                </div>
                <span className="text-[11px] text-[#98A2B3] whitespace-nowrap shrink-0 tabular-nums">
                  {formatRelativeTime(log.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
