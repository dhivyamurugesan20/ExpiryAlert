import React, { useState, useRef, useEffect } from 'react';
import {
  LayoutDashboard,
  FileText,
  Calendar,
  Bell,
  Users,
  RefreshCw,
  Building2,
  FolderKanban,
  Activity,
  Settings,
  Search,
  HelpCircle,
  ChevronRight,
  ChevronLeft,
  Menu,
  X,
  LogOut,
  Shield,
  UserCheck,
  Briefcase,
  Check,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { AppRoute, UserRole } from '../../types';
import { Logo } from '../ui/Logo';
import { Avatar } from '../ui/Avatar';
import { Modal } from '../ui/Modal';
import { computeDocumentStatus, formatCountdownLabel } from '../../utils/dateUtils';

interface NavItem {
  id: AppRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

const ROUTE_LABELS: Record<AppRoute, string> = {
  landing: 'Home',
  login: 'Sign in',
  register: 'Create account',
  'forgot-password': 'Forgot password',
  'reset-password': 'Reset password',
  dashboard: 'Dashboard',
  documents: 'Documents',
  calendar: 'Calendar',
  notifications: 'Notifications',
  employees: 'Employees',
  renewals: 'Renewals',
  users: 'Users',
  organizations: 'Organizations',
  categories: 'Categories',
  activity: 'Activity Log',
  settings: 'Settings',
};

const ROLE_META: Record<UserRole, { label: string; short: string; icon: React.ComponentType<{ className?: string }> }> = {
  individual: { label: 'Personal Vault', short: 'Individual', icon: UserCheck },
  hr: { label: 'HR Compliance', short: 'HR Manager', icon: Briefcase },
  admin: { label: 'Admin Console', short: 'Admin', icon: Shield },
};

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    currentUser,
    route,
    navigate,
    logout,
    switchRole,
    sidebarCollapsed,
    setSidebarCollapsed,
    searchQuery,
    setSearchQuery,
    scopedDocuments,
    scopedNotifications,
    unreadCount,
    markNotificationRead,
    openDocumentPreview,
    data,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchFocused(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  if (!currentUser) return <>{children}</>;

  const pendingRenewals = data.renewalRequests.filter((r) => r.status === 'pending').length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount || undefined },
  ];

  const managementItems: NavItem[] =
    currentUser.role === 'hr'
      ? [
          { id: 'employees', label: 'Employees', icon: Users },
          { id: 'renewals', label: 'Renewals', icon: RefreshCw, badge: pendingRenewals || undefined },
        ]
      : currentUser.role === 'admin'
      ? [
          { id: 'users', label: 'Users', icon: Users },
          { id: 'organizations', label: 'Organizations', icon: Building2 },
          { id: 'categories', label: 'Categories', icon: FolderKanban },
          { id: 'activity', label: 'Activity Log', icon: Activity },
        ]
      : [];

  const searchResults = searchQuery.trim()
    ? scopedDocuments
        .filter((d) => {
          const q = searchQuery.toLowerCase();
          return (
            d.title.toLowerCase().includes(q) ||
            d.categoryName.toLowerCase().includes(q) ||
            d.documentNumber.toLowerCase().includes(q) ||
            d.ownerName.toLowerCase().includes(q)
          );
        })
        .slice(0, 5)
    : [];

  const renderSidebarContent = (isMobile = false) => {
    const collapsed = isMobile ? false : sidebarCollapsed;
    return (
      <div className="flex h-full flex-col bg-white">
        {/* Brand row */}
        <div
          className={`flex h-16 items-center border-b border-[#EAECF0] ${
            collapsed ? 'justify-center px-2' : 'justify-between px-5'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              navigate('dashboard');
              setMobileOpen(false);
            }}
            className="flex items-center focus:outline-none"
          >
            <Logo compact={collapsed} />
          </button>
          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#667085] hover:bg-[#F2F4F7]"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            !collapsed && (
              <button
                type="button"
                onClick={() => setSidebarCollapsed(true)}
                aria-label="Collapse sidebar"
                className="hidden lg:flex h-7 w-7 items-center justify-center rounded-md text-[#667085] hover:bg-[#F2F4F7] hover:text-[#101828] transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Navigation links */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          <div>
            {!collapsed && (
              <p className="px-3 mb-2 text-[11px] font-medium text-[#98A2B3] tracking-wide">
                Workspace
              </p>
            )}
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={collapsed ? item.label : undefined}
                    onClick={() => {
                      navigate(item.id);
                      setMobileOpen(false);
                    }}
                    className={`group relative flex w-full items-center rounded-lg text-[13.5px] font-medium transition-all duration-150 whitespace-nowrap ${
                      collapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2'
                    } ${
                      active
                        ? 'bg-[#EEF2FF] text-[#4F46E5]'
                        : 'text-[#475467] hover:bg-[#F5F6FA] hover:text-[#101828]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                          active ? 'text-[#4F46E5]' : 'text-[#667085] group-hover:text-[#344054]'
                        }`}
                      />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!collapsed && item.badge !== undefined && (
                      <span
                        className={`ml-2 inline-flex min-w-[20px] h-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums ${
                          active ? 'bg-[#4F46E5] text-white' : 'bg-[#F2F4F7] text-[#344054]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {collapsed && item.badge !== undefined && (
                      <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#EF4444]" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {managementItems.length > 0 && (
            <div>
              {!collapsed && (
                <p className="px-3 mb-2 text-[11px] font-medium text-[#98A2B3] tracking-wide">
                  {currentUser.role === 'hr' ? 'Team Compliance' : 'Administration'}
                </p>
              )}
              <nav className="space-y-1">
                {managementItems.map((item) => {
                  const Icon = item.icon;
                  const active = route === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={collapsed ? item.label : undefined}
                      onClick={() => {
                        navigate(item.id);
                        setMobileOpen(false);
                      }}
                      className={`group flex w-full items-center rounded-lg text-[13.5px] font-medium transition-all duration-150 whitespace-nowrap ${
                        collapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2'
                      } ${
                        active
                          ? 'bg-[#EEF2FF] text-[#4F46E5]'
                          : 'text-[#475467] hover:bg-[#F5F6FA] hover:text-[#101828]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`h-[18px] w-[18px] shrink-0 ${
                            active ? 'text-[#4F46E5]' : 'text-[#667085] group-hover:text-[#344054]'
                          }`}
                        />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </span>
                      {!collapsed && item.badge !== undefined && (
                        <span
                          className={`ml-2 inline-flex min-w-[20px] h-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums ${
                            active ? 'bg-[#4F46E5] text-white' : 'bg-[#FFFBEB] text-[#B45309]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          )}

          <div>
            {!collapsed && (
              <p className="px-3 mb-2 text-[11px] font-medium text-[#98A2B3] tracking-wide">
                Account
              </p>
            )}
            <button
              type="button"
              title={collapsed ? 'Settings' : undefined}
              onClick={() => {
                navigate('settings');
                setMobileOpen(false);
              }}
              className={`group flex w-full items-center gap-2.5 rounded-lg text-[13.5px] font-medium transition-all duration-150 whitespace-nowrap ${
                collapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2'
              } ${
                route === 'settings'
                  ? 'bg-[#EEF2FF] text-[#4F46E5]'
                  : 'text-[#475467] hover:bg-[#F5F6FA] hover:text-[#101828]'
              }`}
            >
              <Settings
                className={`h-[18px] w-[18px] shrink-0 ${
                  route === 'settings' ? 'text-[#4F46E5]' : 'text-[#667085] group-hover:text-[#344054]'
                }`}
              />
              {!collapsed && <span>Settings</span>}
            </button>
          </div>
        </div>

        {/* Bottom Workspace Role Switcher + Expand */}
        <div className="border-t border-[#EAECF0] p-3">
          {!collapsed ? (
            <div className="space-y-2">
              <p className="px-2 text-[11px] font-medium text-[#98A2B3]">Demo Workspace View</p>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#F5F6FA] p-1">
                {(['individual', 'hr', 'admin'] as UserRole[]).map((role) => {
                  const active = currentUser.role === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => {
                        switchRole(role);
                        setMobileOpen(false);
                      }}
                      className={`rounded-md py-1.5 text-[11px] font-medium transition-all whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#101828] shadow-xs ring-1 ring-[#E4E7EC]'
                          : 'text-[#667085] hover:text-[#101828]'
                      }`}
                    >
                      {role === 'individual' ? 'Solo' : role === 'hr' ? 'HR' : 'Admin'}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              aria-label="Expand sidebar"
              className="flex w-full items-center justify-center rounded-lg py-2 text-[#667085] hover:bg-[#F2F4F7] hover:text-[#101828] transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] flex">
      {/* Desktop fixed left sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 z-30 border-r border-[#E4E7EC] bg-white transition-all duration-200 ${
          sidebarCollapsed ? 'lg:w-[76px]' : 'lg:w-[252px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile slide-out drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#101828]/45 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: -272 }}
              animate={{ x: 0 }}
              exit={{ x: -272 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-[264px] max-w-[85vw] h-full border-r border-[#E4E7EC] bg-white shadow-xl"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main content area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          sidebarCollapsed ? 'lg:pl-[76px]' : 'lg:pl-[252px]'
        }`}
      >
        {/* Top sticky header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#E4E7EC] bg-white/90 px-4 sm:px-6 lg:px-8 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-[#E4E7EC] text-[#344054] hover:bg-[#F2F4F7] shrink-0"
            >
              <Menu className="h-[18px] w-[18px]" />
            </button>

            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-sm min-w-0">
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="text-[#667085] hover:text-[#101828] transition-colors whitespace-nowrap shrink-0"
              >
                {ROLE_META[currentUser.role].label}
              </button>
              <ChevronRight className="h-3.5 w-3.5 text-[#98A2B3] shrink-0" />
              <span className="font-semibold text-[#101828] truncate">
                {ROUTE_LABELS[route]}
              </span>
            </nav>
            <span className="sm:hidden font-semibold text-sm text-[#101828] truncate">
              {ROUTE_LABELS[route]}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Global Search */}
            <div ref={searchRef} className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A2B3]" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search documents..."
                className="h-9 w-56 xl:w-72 rounded-lg border border-[#E4E7EC] bg-[#F7F8FC] pl-9 pr-3 text-sm text-[#101828] placeholder:text-[#98A2B3] focus:bg-white focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15 transition-all"
              />
              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[#E4E7EC] bg-white p-2 shadow-xl shadow-[#101828]/10 z-40">
                  {searchResults.length > 0 ? (
                    <div className="space-y-0.5">
                      <p className="px-2.5 py-1 text-[11px] font-medium text-[#98A2B3]">
                        Matching Documents
                      </p>
                      {searchResults.map((doc) => {
                        const status = computeDocumentStatus(doc);
                        return (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => {
                              openDocumentPreview(doc.id);
                              setSearchFocused(false);
                            }}
                            className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-[#F5F6FA] transition-colors"
                          >
                            <div className="min-w-0">
                              <p className="text-[13px] font-medium text-[#101828] truncate">
                                {doc.title}
                              </p>
                              <p className="text-xs text-[#667085] truncate">
                                {doc.categoryName} · {doc.ownerName}
                              </p>
                            </div>
                            <span
                              className={`text-[11px] font-medium whitespace-nowrap shrink-0 ${
                                status === 'expired'
                                  ? 'text-[#B91C1C]'
                                  : status === 'expiring'
                                  ? 'text-[#B45309]'
                                  : status === 'renewal'
                                  ? 'text-[#1D4ED8]'
                                  : 'text-[#15803D]'
                              }`}
                            >
                              {formatCountdownLabel(doc.expiryDate, doc.statusOverride)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="px-3 py-4 text-center text-xs text-[#667085]">
                      No documents match "{searchQuery}"
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Notification Bell */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-[#475467] hover:bg-[#F2F4F7] hover:text-[#101828] transition-colors"
              >
                <Bell className="h-[18px] w-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-semibold text-white tabular-nums ring-2 ring-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -4 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-[#E4E7EC] bg-white shadow-xl shadow-[#101828]/10 z-40 overflow-hidden"
                  >
                    <div className="flex items-center justify-between border-b border-[#EAECF0] px-4 py-3">
                      <p className="text-sm font-semibold text-[#101828]">Notifications</p>
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate('notifications');
                        }}
                        className="text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
                      >
                        View all
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#F2F4F7]">
                      {scopedNotifications.slice(0, 4).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                            if (n.documentId) openDocumentPreview(n.documentId);
                            else navigate('notifications');
                          }}
                          className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F9FAFB] ${
                            n.read ? 'opacity-75' : 'bg-[#EEF2FF]/35'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-medium text-[#101828] leading-snug">
                              {n.title}
                            </p>
                            <p className="mt-0.5 text-xs text-[#667085] line-clamp-2">{n.message}</p>
                          </div>
                          {!n.read && (
                            <span className="mt-1.5 h-2 w-2 rounded-full bg-[#4F46E5] shrink-0" />
                          )}
                        </button>
                      ))}
                      {scopedNotifications.length === 0 && (
                        <p className="px-4 py-6 text-center text-xs text-[#667085]">
                          No notifications right now.
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Help Icon */}
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="Help and guide"
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg text-[#475467] hover:bg-[#F2F4F7] hover:text-[#101828] transition-colors"
            >
              <HelpCircle className="h-[18px] w-[18px]" />
            </button>

            <div className="hidden sm:block h-5 w-px bg-[#E4E7EC]" />

            {/* User Avatar & Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 hover:bg-[#F2F4F7] transition-colors"
              >
                <Avatar name={currentUser.name} src={currentUser.avatarUrl} size="sm" />
                <span className="hidden md:block text-left leading-tight">
                  <span className="block text-[13px] font-semibold text-[#101828] whitespace-nowrap">
                    {currentUser.name}
                  </span>
                  <span className="block text-[11px] text-[#667085] whitespace-nowrap">
                    {ROLE_META[currentUser.role].short}
                  </span>
                </span>
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -4 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-60 rounded-xl border border-[#E4E7EC] bg-white p-1.5 shadow-xl shadow-[#101828]/10 z-40"
                  >
                    <div className="px-3 py-2 border-b border-[#EAECF0] mb-1">
                      <p className="text-[13px] font-semibold text-[#101828] truncate">
                        {currentUser.name}
                      </p>
                      <p className="text-xs text-[#667085] truncate">{currentUser.email}</p>
                    </div>
                    <div className="px-2 py-1">
                      <p className="px-1 pb-1 text-[11px] font-medium text-[#98A2B3]">
                        Switch Role View
                      </p>
                      {(['individual', 'hr', 'admin'] as UserRole[]).map((role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => {
                            switchRole(role);
                            setProfileOpen(false);
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-[13px] text-[#344054] hover:bg-[#F5F6FA] transition-colors"
                        >
                          <span>{ROLE_META[role].label}</span>
                          {currentUser.role === role && (
                            <Check className="h-3.5 w-3.5 text-[#4F46E5]" />
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="my-1 border-t border-[#EAECF0]" />
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('settings');
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-[#344054] hover:bg-[#F5F6FA]"
                    >
                      <Settings className="h-4 w-4 text-[#667085]" />
                      Account Settings
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('landing');
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-[#344054] hover:bg-[#F5F6FA]"
                    >
                      <ChevronRight className="h-4 w-4 text-[#667085]" />
                      Back to Landing Page
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-[#B91C1C] hover:bg-[#FEF2F2]"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <motion.div
            key={`${route}-${currentUser.role}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Help Modal */}
      <Modal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="ExpiryAlert Quick Guide"
        description="Keyboard-friendly document tracking stored locally in your browser."
        maxWidthClass="max-w-md"
        footer={
          <button
            type="button"
            onClick={() => setHelpOpen(false)}
            className="rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] transition-colors"
          >
            Got it
          </button>
        }
      >
        <div className="space-y-4 text-sm text-[#475467]">
          <div>
            <p className="font-semibold text-[#101828]">Automatic Status Detection</p>
            <p className="mt-1">
              Documents automatically transition between Valid, Expiring Soon (within their reminder window), and Expired based on today&apos;s date.
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#101828]">Role-Based Views</p>
            <p className="mt-1">
              Use the workspace switcher at the bottom of the sidebar to preview Personal Vault, HR Compliance, and Admin Console interfaces with preserved local state.
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#101828]">Local Storage Persistence</p>
            <p className="mt-1">
              Every document, attachment preview, employee record, category, and notification stays securely saved inside your browser&apos;s local storage. Reset demo records anytime in Settings.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
};
