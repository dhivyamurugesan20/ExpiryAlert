import React, { useMemo, useState } from 'react';
import {
  Users,
  FileText,
  AlertTriangle,
  XCircle,
  ArrowRight,
  Plus,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../ui/StatCard';
import { StatusBadge } from '../ui/StatusBadge';
import { Avatar } from '../ui/Avatar';
import { DocumentModal } from '../documents/DocumentModal';
import { computeDocumentStatus, formatRelativeTime } from '../../utils/dateUtils';

export const HRDashboard: React.FC = () => {
  const {
    data,
    scopedDocuments,
    navigate,
    resolveRenewalRequest,
  } = useApp();

  const [addDocOpen, setAddDocOpen] = useState(false);

  const stats = useMemo(() => {
    let valid = 0;
    let expiring = 0;
    let expired = 0;
    let renewal = 0;
    scopedDocuments.forEach((d) => {
      const s = computeDocumentStatus(d);
      if (s === 'valid') valid++;
      else if (s === 'expiring') expiring++;
      else if (s === 'expired') expired++;
      else renewal++;
    });
    return {
      employees: data.employees.length,
      documents: scopedDocuments.length,
      valid,
      expiring,
      expired,
      renewal,
    };
  }, [data.employees.length, scopedDocuments]);

  const deptChartData = useMemo(() => {
    const map = new Map<string, { dept: string; valid: number; attention: number }>();
    scopedDocuments.forEach((doc) => {
      const dept = doc.department || 'General';
      const entry = map.get(dept) || { dept, valid: 0, attention: 0 };
      const st = computeDocumentStatus(doc);
      if (st === 'valid' || st === 'renewal') entry.valid++;
      else entry.attention++;
      map.set(dept, entry);
    });
    return Array.from(map.values());
  }, [scopedDocuments]);

  const statusData = useMemo(
    () =>
      [
        { name: 'Valid', value: stats.valid, color: '#16A34A' },
        { name: 'Expiring', value: stats.expiring, color: '#F59E0B' },
        { name: 'Renewal', value: stats.renewal, color: '#3B82F6' },
        { name: 'Expired', value: stats.expired, color: '#EF4444' },
      ].filter((d) => d.value > 0),
    [stats]
  );

  const trendData = [
    { month: 'Jul', rate: 81 },
    { month: 'Aug', rate: 84 },
    { month: 'Sep', rate: 82 },
    { month: 'Oct', rate: 87 },
    { month: 'Nov', rate: 89 },
    { month: 'Dec', rate: Math.round(((stats.valid + stats.renewal) / Math.max(stats.documents, 1)) * 100) },
  ];

  const pendingRequests = data.renewalRequests.filter((r) => r.status === 'pending');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#101828]">
            HR Compliance Overview
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Monitor workforce certifications, department readiness, and pending renewal approvals.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate('employees')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-3.5 py-2 text-sm font-medium text-[#344054] hover:bg-[#F9FAFB] whitespace-nowrap"
          >
            <Users className="h-4 w-4 text-[#667085]" />
            <span>Manage Team</span>
          </button>
          <button
            type="button"
            onClick={() => setAddDocOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Assign Document</span>
          </button>
        </div>
      </div>

      {/* 4 HR KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Employees"
          value={stats.employees}
          icon={Users}
          iconTone="indigo"
          description="Active & onboarding roster"
          trend="Northstar"
          onClick={() => navigate('employees')}
        />
        <StatCard
          title="Total Documents"
          value={stats.documents}
          icon={FileText}
          iconTone="navy"
          description="Assigned employee filings"
          trend={`${stats.valid} valid`}
          trendDirection="up"
          onClick={() => navigate('documents')}
        />
        <StatCard
          title="Expiring Documents"
          value={stats.expiring}
          icon={AlertTriangle}
          iconTone="expiring"
          description="Within alert window"
          trend={`${pendingRequests.length} requests`}
          onClick={() => navigate('renewals')}
        />
        <StatCard
          title="Expired Documents"
          value={stats.expired}
          icon={XCircle}
          iconTone="expired"
          description="Requires immediate renewal"
          trend={stats.expired > 0 ? 'Attention' : 'Compliant'}
          trendDirection={stats.expired > 0 ? 'down' : 'up'}
          onClick={() => navigate('documents')}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 surface-card p-5">
          <h2 className="text-[15px] font-semibold text-[#101828]">Department Compliance</h2>
          <p className="text-xs text-[#667085] mt-0.5">Valid vs. expiring/expired files by team</p>
          <div className="h-60 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData} margin={{ top: 5, right: 10, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F2F4F7" vertical={false} />
                <XAxis dataKey="dept" tick={{ fontSize: 11, fill: '#667085' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#667085' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #E4E7EC', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="valid" name="Valid / Renewing" fill="#16A34A" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Bar dataKey="attention" name="Needs Action" fill="#F59E0B" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-3 surface-card p-5">
          <h2 className="text-[15px] font-semibold text-[#101828]">Status Share</h2>
          <p className="text-xs text-[#667085] mt-0.5">Organization-wide ratio</p>
          <div className="h-60 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={44}
                  outerRadius={68}
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #E4E7EC', fontSize: '12px' }} />
                <Legend verticalAlign="bottom" iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 surface-card p-5">
          <h2 className="text-[15px] font-semibold text-[#101828]">Readiness Rate (%)</h2>
          <p className="text-xs text-[#667085] mt-0.5">Trailing 6-month trend</p>
          <div className="h-60 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F2F4F7" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#667085' }} axisLine={false} tickLine={false} />
                <YAxis domain={[50, 100]} tick={{ fontSize: 11, fill: '#667085' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #E4E7EC', fontSize: '12px' }} />
                <Line type="monotone" dataKey="rate" name="Compliant %" stroke="#4F46E5" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Pending Renewal Requests + Employee Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 surface-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#EAECF0] px-5 py-4">
            <div>
              <h2 className="text-[15px] font-semibold text-[#101828]">Pending Renewal Requests</h2>
              <p className="text-xs text-[#667085] mt-0.5">
                {pendingRequests.length} awaiting HR approval
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('renewals')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA]"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#EAECF0]">
            {pendingRequests.length > 0 ? (
              pendingRequests.slice(0, 3).map((req) => (
                <div key={req.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-[#101828]">{req.documentTitle}</p>
                      <StatusBadge status="pending" compact />
                    </div>
                    <p className="mt-1 text-xs text-[#667085]">
                      {req.employeeName} · {req.department} · {formatRelativeTime(req.requestedDate)}
                    </p>
                    <p className="mt-2 text-[13px] text-[#475467] leading-relaxed">{req.reason}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        resolveRenewalRequest(req.id, 'rejected', 'Returned for updated documentation.')
                      }
                      className="rounded-lg border border-[#D0D5DD] bg-white px-3 py-1.5 text-xs font-medium text-[#344054] hover:bg-[#FEF2F2] hover:text-[#B91C1C] hover:border-[#FECACA] transition-colors"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        resolveRenewalRequest(req.id, 'approved', 'Approved by HR Compliance.')
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-[#4F46E5] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#4338CA] transition-colors"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center">
                <Clock className="h-6 w-6 text-[#98A2B3] mx-auto mb-2" />
                <p className="text-sm font-medium text-[#101828]">Queue cleared</p>
                <p className="text-xs text-[#667085] mt-1">All employee renewal requests have been reviewed.</p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 surface-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#EAECF0] px-5 py-4">
            <div>
              <h2 className="text-[15px] font-semibold text-[#101828]">Team Readiness</h2>
              <p className="text-xs text-[#667085] mt-0.5">Document coverage per employee</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('employees')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5]"
            >
              <span>Directory</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#EAECF0]">
            {data.employees.slice(0, 5).map((emp) => {
              const empDocs = scopedDocuments.filter((d) => d.employeeId === emp.id);
              const healthy = empDocs.filter((d) => {
                const s = computeDocumentStatus(d);
                return s === 'valid' || s === 'renewal';
              }).length;
              const pct = empDocs.length ? Math.round((healthy / empDocs.length) * 100) : 100;
              return (
                <div key={emp.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={emp.name} size="sm" />
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-medium text-[#101828] truncate">{emp.name}</p>
                      <p className="text-xs text-[#667085] truncate">{emp.department} · {empDocs.length} docs</p>
                    </div>
                  </div>
                  <div className="w-24 shrink-0 text-right">
                    <span className="text-xs font-mono font-semibold text-[#344054] tabular-nums">
                      {pct}%
                    </span>
                    <div className="mt-1 h-1.5 w-full rounded-full bg-[#F2F4F7] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          pct === 100 ? 'bg-[#16A34A]' : pct >= 50 ? 'bg-[#F59E0B]' : 'bg-[#EF4444]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <DocumentModal open={addDocOpen} onClose={() => setAddDocOpen(false)} />
    </div>
  );
};
