import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  BellRing,
  CalendarClock,
  FolderLock,
  Users,
  BarChart3,
  UploadCloud,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  FileCheck2,
  Lock,
  Menu,
  X,
  Building2,
  Clock,
  Eye,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  Tooltip,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { Logo } from '../ui/Logo';
import { StatusBadge } from '../ui/StatusBadge';
import { AVATAR_INDIVIDUAL, AVATAR_HR, AVATAR_ADMIN } from '../../data/seedData';
import { UserRole } from '../../types';

const HERO_TREND = [
  { month: 'Jul', valid: 84 },
  { month: 'Aug', valid: 86 },
  { month: 'Sep', valid: 89 },
  { month: 'Oct', valid: 91 },
  { month: 'Nov', valid: 94 },
  { month: 'Dec', valid: 96 },
];

const DEMO_ORGS = [
  'Northstar Logistics',
  'Meridian Health',
  'Kestrel Architecture',
  'Harborline Marine',
  'Crestview Energy',
];

const PREVIEW_TABS: Record<
  UserRole,
  {
    label: string;
    heading: string;
    description: string;
    metrics: { label: string; value: string; tone: string }[];
    rows: { title: string; meta: string; status: 'valid' | 'expiring' | 'expired' | 'renewal'; due: string }[];
  }
> = {
  individual: {
    label: 'Personal Vault',
    heading: 'Every personal ID, license, and policy in one calm timeline',
    description:
      'Keep passports, visas, leases, insurance policies, and professional certificates organized with custom 90, 30, and 7-day lead reminders.',
    metrics: [
      { label: 'Total Documents', value: '8', tone: 'text-[#101828]' },
      { label: 'Valid', value: '4', tone: 'text-[#16A34A]' },
      { label: 'Expiring Soon', value: '2', tone: 'text-[#D97706]' },
      { label: 'Renewal Active', value: '1', tone: 'text-[#3B82F6]' },
    ],
    rows: [
      { title: 'Passport — Republic of India', meta: 'Identity · Z8491024', status: 'valid', due: '242 days left' },
      { title: 'California Driver License', meta: 'Licenses · D7841209', status: 'expiring', due: '18 days left' },
      { title: 'H-1B Work Authorization Visa', meta: 'Identity · WAC-24-882', status: 'renewal', due: 'Renewal underway' },
    ],
  },
  hr: {
    label: 'HR Compliance',
    heading: 'Track workforce certifications and approvals across departments',
    description:
      'Assign compliance documents to employees, review pending renewal requests with audit notes, and spot expiring licenses before shifts are impacted.',
    metrics: [
      { label: 'Total Employees', value: '6', tone: 'text-[#101828]' },
      { label: 'Tracked Files', value: '10', tone: 'text-[#101828]' },
      { label: 'Pending Renewals', value: '3', tone: 'text-[#D97706]' },
      { label: 'Expired Alerts', value: '2', tone: 'text-[#EF4444]' },
    ],
    rows: [
      { title: 'CDL Class A License', meta: 'Owen Gallagher · Operations', status: 'expiring', due: '9 days left' },
      { title: 'ISO 27001 Audit Attestation', meta: 'Nikhil Subramanian · Engineering', status: 'valid', due: '205 days left' },
      { title: 'OSHA 30-Hour Safety Cert', meta: 'Elena Morales · Safety', status: 'expired', due: 'Expired 11d ago' },
    ],
  },
  admin: {
    label: 'Admin Console',
    heading: 'Govern organizations, user access, and reminder standards globally',
    description:
      'Oversee multi-organization compliance health, manage account statuses, configure default reminder windows, and inspect chronological activity logs.',
    metrics: [
      { label: 'Total Users', value: '7', tone: 'text-[#101828]' },
      { label: 'Organizations', value: '4', tone: 'text-[#101828]' },
      { label: 'All Documents', value: '18', tone: 'text-[#4F46E5]' },
      { label: 'Compliance Rate', value: '83%', tone: 'text-[#16A34A]' },
    ],
    rows: [
      { title: 'Northstar Logistics Group', meta: 'Enterprise · 140 seats', status: 'valid', due: 'Active' },
      { title: 'Harborline Marine Co.', meta: 'Starter · 18 seats', status: 'expiring', due: 'Onboarding' },
      { title: 'Meridian Health Clinics', meta: 'Business · 64 seats', status: 'valid', due: 'Active' },
    ],
  },
};

export const LandingPage: React.FC = () => {
  const { navigate, demoLogin } = useApp();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<UserRole>('individual');

  const scrollToSection = (id: string) => {
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const preview = PREVIEW_TABS[activeTab];

  return (
    <div className="min-h-screen bg-[#F7F8FC] text-[#101828]">
      {/* Sticky Translucent Navbar — clean 3-zone contract */}
      <header className="sticky top-0 z-40 border-b border-[#E4E7EC]/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="focus:outline-none"
          >
            <Logo />
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475467]">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-[#101828] transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#101828] transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('preview')}
              className="hover:text-[#101828] transition-colors whitespace-nowrap shrink-0"
            >
              Product Preview
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('testimonials')}
              className="hover:text-[#101828] transition-colors whitespace-nowrap shrink-0"
            >
              Customers
            </button>
          </nav>

          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('login')}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#344054] hover:bg-[#F2F4F7] hover:text-[#101828] transition-colors whitespace-nowrap shrink-0"
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => navigate('register')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#4F46E5] to-[#4338CA] px-4 py-2 text-sm font-medium text-white shadow-sm shadow-indigo-500/20 hover:from-[#4338CA] hover:to-[#3730A3] transition-all whitespace-nowrap shrink-0"
            >
              <span>Get Started</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label="Toggle navigation"
            className="flex sm:hidden h-9 w-9 items-center justify-center rounded-lg border border-[#E4E7EC] text-[#344054]"
          >
            {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileNavOpen && (
          <div className="sm:hidden border-t border-[#EAECF0] bg-white px-4 py-4 space-y-2">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-[#344054] hover:bg-[#F2F4F7]"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-[#344054] hover:bg-[#F2F4F7]"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('preview')}
              className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-[#344054] hover:bg-[#F2F4F7]"
            >
              Product Preview
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('testimonials')}
              className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-[#344054] hover:bg-[#F2F4F7]"
            >
              Customers
            </button>
            <div className="pt-2 flex flex-col gap-2 border-t border-[#EAECF0]">
              <button
                type="button"
                onClick={() => navigate('login')}
                className="w-full rounded-lg border border-[#D0D5DD] px-4 py-2 text-sm font-medium text-[#344054]"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => navigate('register')}
                className="w-full rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white"
              >
                Get Started Free
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#EAECF0] bg-white">
        {/* Subtle grid & radial accent wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(79,70,229,0.09),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(59,130,246,0.05),transparent_55%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: 'linear-gradient(to right, #EAECF0 1px, transparent 1px), linear-gradient(to bottom, #EAECF0 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'radial-gradient(ellipse at center, black 35%, transparent 80%)',
          }}
        />

        <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 pt-14 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <p className="text-[13px] font-medium text-[#4F46E5] tracking-tight mb-4">
                Document compliance workspace · Personal, HR & Enterprise
              </p>

              <h1 className="text-[clamp(2.3rem,4.2vw,3.55rem)] leading-[1.08] font-bold tracking-[-0.03em] text-[#101828] [text-wrap:balance]">
                Every Document.
                <br />
                <span className="bg-gradient-to-r from-[#4F46E5] to-[#2563EB] bg-clip-text text-transparent">
                  One Smart Reminder.
                </span>
              </h1>

              <p className="mt-5 text-[16px] sm:text-[17px] leading-[1.65] text-[#475467] max-w-[46ch]">
                Never lose track of important documents. Manage, monitor and renew everything from one intelligent dashboard.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('register')}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#4338CA] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 hover:from-[#4338CA] hover:to-[#3730A3] transition-all whitespace-nowrap"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#D0D5DD] bg-white px-5 py-3 text-sm font-semibold text-[#344054] hover:bg-[#F9FAFB] hover:border-[#98A2B3] transition-colors whitespace-nowrap"
                >
                  Explore Features
                </button>
              </div>

              {/* Quick Demo Role Links */}
              <div className="mt-8 pt-6 border-t border-[#EAECF0]">
                <p className="text-xs font-medium text-[#667085] mb-3">
                  Jump straight into a live demo workspace:
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => demoLogin('individual')}
                    className="rounded-lg border border-[#E4E7EC] bg-[#F7F8FC] px-3 py-1.5 text-xs font-medium text-[#344054] hover:border-[#4F46E5] hover:bg-[#EEF2FF] hover:text-[#4F46E5] transition-colors whitespace-nowrap"
                  >
                    Individual Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => demoLogin('hr')}
                    className="rounded-lg border border-[#E4E7EC] bg-[#F7F8FC] px-3 py-1.5 text-xs font-medium text-[#344054] hover:border-[#4F46E5] hover:bg-[#EEF2FF] hover:text-[#4F46E5] transition-colors whitespace-nowrap"
                  >
                    HR Manager Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => demoLogin('admin')}
                    className="rounded-lg border border-[#E4E7EC] bg-[#F7F8FC] px-3 py-1.5 text-xs font-medium text-[#344054] hover:border-[#4F46E5] hover:bg-[#EEF2FF] hover:text-[#4F46E5] transition-colors whitespace-nowrap"
                  >
                    Admin Console Demo
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Right Realistic Dashboard Preview Mockup */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 relative lg:pl-4"
            >
              {/* Main Mockup Window */}
              <div className="relative rounded-2xl border border-[#E4E7EC] bg-white shadow-2xl shadow-[#101828]/10 overflow-hidden">
                {/* Browser chrome header */}
                <div className="flex items-center justify-between border-b border-[#EAECF0] bg-[#F9FAFB] px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#E4E7EC]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#E4E7EC]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#E4E7EC]" />
                  </div>
                  <div className="rounded-md bg-white border border-[#E4E7EC] px-3 py-0.5 text-[11px] font-mono text-[#667085]">
                    app.expiryalert.demo/dashboard
                  </div>
                  <span className="text-[11px] text-[#98A2B3]">Preview</span>
                </div>

                {/* Inner dashboard UI preview */}
                <div className="p-5 sm:p-6 bg-[#F7F8FC]">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-sm font-semibold text-[#101828]">Compliance Overview</p>
                      <p className="text-xs text-[#667085]">Updated automatically from expiry dates</p>
                    </div>
                    <span className="rounded-lg bg-[#4F46E5] px-2.5 py-1 text-[11px] font-medium text-white">
                      + Add Document
                    </span>
                  </div>

                  {/* Mini KPI Row */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                    {[
                      { label: 'Tracked', value: '124', color: 'text-[#101828]' },
                      { label: 'Valid', value: '108', color: 'text-[#16A34A]' },
                      { label: 'Expiring', value: '11', color: 'text-[#D97706]' },
                      { label: 'Expired', value: '5', color: 'text-[#EF4444]' },
                    ].map((stat) => (
                      <div key={stat.label} className="rounded-xl border border-[#EAECF0] bg-white p-3">
                        <p className="text-[11px] text-[#667085]">{stat.label}</p>
                        <p className={`mt-1 text-xl font-semibold tabular-nums ${stat.color}`}>
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Chart + Document List Split */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-5 rounded-xl border border-[#EAECF0] bg-white p-3.5">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-semibold text-[#101828]">Validity Trend</p>
                        <span className="text-[11px] font-medium text-[#16A34A] tabular-nums">96%</span>
                      </div>
                      <div className="h-28 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={HERO_TREND}>
                            <defs>
                              <linearGradient id="heroIndigo" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.22} />
                                <stop offset="100%" stopColor="#4F46E5" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#98A2B3' }} axisLine={false} tickLine={false} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: '#FFFFFF',
                                border: '1px solid #E4E7EC',
                                borderRadius: '8px',
                                fontSize: '11px',
                              }}
                            />
                            <Area
                              type="monotone"
                              dataKey="valid"
                              stroke="#4F46E5"
                              strokeWidth={2}
                              fill="url(#heroIndigo)"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="sm:col-span-7 rounded-xl border border-[#EAECF0] bg-white p-3.5">
                      <p className="text-xs font-semibold text-[#101828] mb-2.5">Upcoming Expiries</p>
                      <div className="space-y-2">
                        {[
                          { name: 'CDL Class A License', sub: 'Operations · 9d left', status: 'expiring' as const },
                          { name: 'ISO 27001 Certificate', sub: 'Engineering · 205d left', status: 'valid' as const },
                          { name: 'Fleet Liability Policy', sub: 'Insurance · Renewal', status: 'renewal' as const },
                        ].map((row) => (
                          <div
                            key={row.name}
                            className="flex items-center justify-between gap-2 rounded-lg bg-[#F9FAFB] px-2.5 py-2"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-[#101828] truncate">{row.name}</p>
                              <p className="text-[11px] text-[#667085] truncate">{row.sub}</p>
                            </div>
                            <StatusBadge status={row.status} compact />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Reminder Card — bottom left */}
              <div className="hidden sm:flex animate-float-slow items-center gap-3 rounded-xl border border-[#E4E7EC] bg-white p-3 shadow-lg shadow-[#101828]/10 absolute -bottom-5 -left-6 max-w-[260px]">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFFBEB] text-[#D97706] shrink-0">
                  <AlertTriangle className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#101828] truncate">Driver License Alert</p>
                  <p className="text-[11px] text-[#667085] truncate">Expires in 18 days · DMV booked</p>
                </div>
              </div>

              {/* Floating Renewal Confirmed Card — top right */}
              <div className="hidden sm:flex animate-float-delayed items-center gap-2.5 rounded-xl border border-[#E4E7EC] bg-white px-3.5 py-2.5 shadow-lg shadow-[#101828]/10 absolute -top-4 -right-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ECFDF3] text-[#16A34A] shrink-0">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold text-[#101828]">Renewal Approved</p>
                  <p className="text-[10px] text-[#667085]">Fleet Liability · +365 days</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Illustrative Demo Organizations Strip */}
      <section className="border-b border-[#EAECF0] bg-[#F7F8FC] py-8">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-medium text-[#667085] mb-5">
            Designed for compliance-first teams · Illustrative demo organizations
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
            {DEMO_ORGS.map((org) => (
              <span
                key={org}
                className="inline-flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em] text-[#667085]/80"
              >
                <Building2 className="h-4 w-4 text-[#98A2B3]" />
                {org}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section id="features" className="py-20 lg:py-24 bg-white border-b border-[#EAECF0]">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#4F46E5]">Capabilities</p>
            <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-[-0.025em] text-[#101828] [text-wrap:balance]">
              Built to keep every certificate, license, and contract current
            </h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-[#667085]">
              Replace scattered spreadsheets and missed calendar invites with structured tracking, role-specific workflows, and clear renewal visibility.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-6 gap-5">
            {/* Large Asymmetric Card 1 */}
            <div className="md:col-span-4 surface-card surface-card-hover p-7 flex flex-col justify-between">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                  <BellRing className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-[#101828]">
                  Smart Multi-Window Expiry Alerts
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#667085] max-w-xl">
                  Configure custom 90, 60, 30, and 7-day reminder windows per document category. Status badges automatically transition from Valid to Expiring Soon, Renewal In Progress, or Expired based on real dates.
                </p>
              </div>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-5 border-t border-[#F2F4F7]">
                <div className="flex items-center gap-2 text-xs text-[#475467]">
                  <Clock className="h-4 w-4 text-[#D97706] shrink-0" />
                  <span>90-day passport lead</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#475467]">
                  <RefreshCw className="h-4 w-4 text-[#3B82F6] shrink-0" />
                  <span>Active renewal tracking</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#475467]">
                  <FileCheck2 className="h-4 w-4 text-[#16A34A] shrink-0" />
                  <span>Zero-gap history trail</span>
                </div>
              </div>
            </div>

            {/* Card 2 */}
            <div className="md:col-span-2 surface-card surface-card-hover p-7">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                <UploadCloud className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-[#101828]">Instant File Previews</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                Drag and drop PDFs or scanned IDs directly into any record and preview them inline before renewal appointments.
              </p>
            </div>

            {/* Card 3 */}
            <div className="md:col-span-2 surface-card surface-card-hover p-7">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF3] text-[#16A34A]">
                <CalendarClock className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-[#101828]">Visual Expiry Calendar</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                Scan every upcoming renewal by month with color-coded indicators and a live side panel for daily deadlines.
              </p>
            </div>

            {/* Card 4 */}
            <div className="md:col-span-2 surface-card surface-card-hover p-7">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFFBEB] text-[#D97706]">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-[#101828]">HR Compliance & Approvals</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                Manage employee rosters by department, inspect per-person compliance rates, and approve or reject renewal requests.
              </p>
            </div>

            {/* Card 5 */}
            <div className="md:col-span-2 surface-card surface-card-hover p-7">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2F4F7] text-[#344054]">
                <BarChart3 className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-[#101828]">Executive Analytics</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                Monitor category distribution, monthly expiry volume, and compliance trends with crisp Recharts dashboards.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 lg:py-24 bg-[#F7F8FC] border-b border-[#EAECF0]">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#4F46E5]">How it works</p>
            <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.25rem)] font-bold tracking-[-0.025em] text-[#101828]">
              Three steps from cluttered folders to full readiness
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                num: '01',
                title: 'Upload & categorize',
                desc: 'Add passports, licenses, leases, or employee certifications with issue date, expiry date, issuer, and optional PDF or image scan.',
                icon: FolderLock,
              },
              {
                num: '02',
                title: 'Monitor expiry windows',
                desc: 'Track upcoming deadlines across dashboards, filterable tables, and the monthly expiry calendar with real-time countdowns.',
                icon: Eye,
              },
              {
                num: '03',
                title: 'Renew with audit trail',
                desc: 'Flag records as Renewal In Progress, review HR approval requests, update renewed dates, and export clean CSV compliance reports.',
                icon: ShieldCheck,
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.num} className="surface-card p-7">
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-sm font-semibold text-[#4F46E5]">
                      {step.num}
                    </span>
                    <Icon className="h-5 w-5 text-[#667085]" />
                  </div>
                  <h3 className="text-[17px] font-semibold text-[#101828]">{step.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#667085]">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Product Preview Section */}
      <section id="preview" className="py-20 lg:py-24 bg-white border-b border-[#EAECF0]">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-[#4F46E5]">One platform, three perspectives</p>
              <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.25rem)] font-bold tracking-[-0.025em] text-[#101828]">
                Tailored workspaces for individuals, HR teams, and admins
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 rounded-xl bg-[#F2F4F7] p-1 self-start md:self-auto">
              {(['individual', 'hr', 'admin'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setActiveTab(role)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap ${
                    activeTab === role
                      ? 'bg-white text-[#101828] shadow-xs'
                      : 'text-[#667085] hover:text-[#101828]'
                  }`}
                >
                  {PREVIEW_TABS[role].label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 rounded-2xl border border-[#E4E7EC] bg-[#F7F8FC] p-5 sm:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5">
                <h3 className="text-xl font-semibold tracking-[-0.015em] text-[#101828]">
                  {preview.heading}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#475467]">
                  {preview.description}
                </p>
                <div className="mt-6 grid grid-cols-2 gap-3">
                  {preview.metrics.map((m) => (
                    <div key={m.label} className="rounded-xl border border-[#E4E7EC] bg-white p-3.5">
                      <p className="text-xs text-[#667085]">{m.label}</p>
                      <p className={`mt-1 text-2xl font-semibold tabular-nums ${m.tone}`}>
                        {m.value}
                      </p>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => demoLogin(activeTab)}
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#101828] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1D2939] transition-colors whitespace-nowrap"
                >
                  <span>Open live {preview.label}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-xl border border-[#E4E7EC] bg-white overflow-hidden shadow-sm">
                  <div className="flex items-center justify-between border-b border-[#EAECF0] px-5 py-3.5 bg-[#F9FAFB]">
                    <span className="text-xs font-semibold text-[#101828]">
                      {preview.label} — Live Record Sample
                    </span>
                    <span className="text-xs text-[#667085]">Auto-updated</span>
                  </div>
                  <div className="divide-y divide-[#EAECF0]">
                    {preview.rows.map((row) => (
                      <div
                        key={row.title}
                        className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-5 py-4"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#101828] truncate">{row.title}</p>
                          <p className="text-xs text-[#667085] mt-0.5">{row.meta}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs font-mono text-[#667085] tabular-nums">
                            {row.due}
                          </span>
                          <StatusBadge status={row.status} compact />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics & Benefits Band */}
      <section className="py-16 lg:py-20 bg-[#101828] text-white">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            {[
              { value: '90 / 30 / 7', label: 'Lead reminder windows in days before expiry' },
              { value: '3 Roles', label: 'Dedicated Individual, HR, and Admin workspaces' },
              { value: '100% Local', label: 'Instant browser persistence with CSV report export' },
              { value: '< 30 sec', label: 'Average time to log a record and attach a scan' },
            ].map((item) => (
              <div key={item.label} className="border-t border-white/15 pt-5">
                <p className="text-[28px] sm:text-[34px] font-bold tracking-[-0.03em] tabular-nums text-white">
                  {item.value}
                </p>
                <p className="mt-2 text-sm text-[#98A2B3] leading-relaxed">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 lg:py-24 bg-[#F7F8FC] border-b border-[#EAECF0]">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#4F46E5]">Customer perspectives</p>
            <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.25rem)] font-bold tracking-[-0.025em] text-[#101828]">
              How teams eliminated missed renewals
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                quote:
                  'We replaced four regional driver spreadsheets with one HR queue. Over six months, late CDL renewals dropped from nine incidents to zero.',
                name: 'Marcus Holloway',
                role: 'Director of People & Compliance · Northstar Logistics',
                avatar: AVATAR_HR,
              },
              {
                quote:
                  'Keeping my visa filings, lease agreement, and cloud certifications in one calendar removed the annual scramble before international client trips.',
                name: 'Priya Nair',
                role: 'Product Consultant · Kestrel Architecture',
                avatar: AVATAR_INDIVIDUAL,
              },
              {
                quote:
                  'Giving every clinic administrator consistent 30-day lead defaults cut our quarterly compliance audit prep down from two full days to an afternoon.',
                name: 'Hannah Lindholm',
                role: 'Operations Lead · ExpiryAlert Demo Team',
                avatar: AVATAR_ADMIN,
              },
            ].map((t) => (
              <figure key={t.name} className="surface-card p-6 flex flex-col justify-between">
                <blockquote className="text-[14.5px] leading-[1.65] text-[#344054]">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 pt-4 border-t border-[#F2F4F7]">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 rounded-full object-cover ring-1 ring-[#E4E7EC] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#101828] truncate">{t.name}</p>
                    <p className="text-xs text-[#667085] truncate">{t.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl bg-[#101828] px-6 py-14 sm:px-12 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(79,70,229,0.38),transparent_65%)]"
            />
            <div className="relative">
              <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-indigo-200 ring-1 ring-white/15">
                <Lock className="h-5 w-5" />
              </div>
              <h2 className="text-[clamp(1.75rem,3.2vw,2.45rem)] font-bold tracking-[-0.025em] text-white [text-wrap:balance]">
                Stay ahead of every expiry date starting today
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-[15px] text-[#CBD5E1] leading-relaxed">
                Launch your personal vault or preview the full HR compliance and Admin consoles right in your browser — no backend setup required.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('register')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#4F46E5] px-6 py-3 text-sm font-semibold text-white hover:bg-[#4338CA] transition-colors whitespace-nowrap"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('login')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  Sign In to Demo
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Modern Footer */}
      <footer className="border-t border-[#EAECF0] bg-[#F7F8FC] py-12">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div>
              <Logo />
              <p className="mt-2.5 text-sm text-[#667085] max-w-xs">
                Smart document expiry tracking for individuals, HR compliance teams, and administrators.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-[#475467]">
              <button type="button" onClick={() => scrollToSection('features')} className="hover:text-[#101828]">
                Features
              </button>
              <button type="button" onClick={() => scrollToSection('how-it-works')} className="hover:text-[#101828]">
                How It Works
              </button>
              <button type="button" onClick={() => scrollToSection('preview')} className="hover:text-[#101828]">
                Preview
              </button>
              <button type="button" onClick={() => navigate('login')} className="hover:text-[#101828]">
                Login
              </button>
              <button type="button" onClick={() => navigate('register')} className="hover:text-[#101828]">
                Register
              </button>
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-[#E4E7EC] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#667085]">
            <p>© {new Date().getFullYear()} ExpiryAlert. Illustrative frontend workspace demo.</p>
            <p>All records remain stored locally in your browser.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
