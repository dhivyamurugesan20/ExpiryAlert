import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  ActivityLog,
  AppDataState,
  AppNotification,
  AppRoute,
  DocumentCategory,
  DocumentItem,
  Employee,
  Organization,
  RenewalRequest,
  ToastItem,
  User,
  UserRole,
} from '../types';
import { createSeedData } from '../data/seedData';
import { computeDocumentStatus, getDaysRemaining } from '../utils/dateUtils';

const DATA_STORAGE_KEY = 'expiryalert_app_data_v1';
const SESSION_STORAGE_KEY = 'expiryalert_session_user_id_v1';

interface AppContextValue {
  data: AppDataState;
  currentUser: User | null;
  route: AppRoute;
  searchQuery: string;
  selectedDocumentId: string | null;
  sidebarCollapsed: boolean;
  toasts: ToastItem[];
  navigate: (nextRoute: AppRoute) => void;
  setSearchQuery: (q: string) => void;
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  openDocumentPreview: (docId: string | null) => void;
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Auth
  login: (email: string, password: string) => { ok: boolean; error?: string };
  demoLogin: (role: UserRole) => void;
  switchRole: (role: UserRole) => void;
  register: (payload: { name: string; email: string; password: string; role: UserRole; organizationName?: string }) => { ok: boolean; error?: string };
  logout: () => void;
  updateProfile: (updates: Partial<Pick<User, 'name' | 'phone' | 'jobTitle' | 'department' | 'organizationName' | 'reminderLeadDays' | 'emailAlerts' | 'weeklyDigest'>>) => void;

  // Documents CRUD
  addDocument: (doc: Omit<DocumentItem, 'id' | 'createdAt' | 'updatedAt' | 'history'>) => DocumentItem;
  updateDocument: (id: string, updates: Partial<DocumentItem>, historyNote?: string) => void;
  deleteDocument: (id: string) => void;
  toggleRenewalStatus: (id: string) => void;

  // Employees CRUD (HR)
  addEmployee: (emp: Omit<Employee, 'id'>) => Employee;
  updateEmployee: (id: string, updates: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;

  // Renewal Requests (HR)
  createRenewalRequest: (req: Omit<RenewalRequest, 'id' | 'status' | 'requestedDate'>) => void;
  resolveRenewalRequest: (id: string, status: 'approved' | 'rejected', reviewerNote: string) => void;

  // Admin: Users, Orgs, Categories
  addUser: (user: Omit<User, 'id' | 'createdAt' | 'lastActive'>) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;

  addOrganization: (org: Omit<Organization, 'id' | 'createdAt'>) => void;
  updateOrganization: (id: string, updates: Partial<Organization>) => void;
  deleteOrganization: (id: string) => void;

  addCategory: (cat: Omit<DocumentCategory, 'id' | 'createdAt'>) => void;
  updateCategory: (id: string, updates: Partial<DocumentCategory>) => void;
  deleteCategory: (id: string) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  clearReadNotifications: () => void;

  // Utilities
  scopedDocuments: DocumentItem[];
  scopedNotifications: AppNotification[];
  unreadCount: number;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const VALID_ROUTES: AppRoute[] = [
  'landing',
  'login',
  'register',
  'forgot-password',
  'reset-password',
  'dashboard',
  'documents',
  'calendar',
  'notifications',
  'employees',
  'renewals',
  'users',
  'organizations',
  'categories',
  'activity',
  'settings',
];

function getInitialRoute(hasSession: boolean): AppRoute {
  const hash = window.location.hash.replace(/^#\/?/, '') as AppRoute;
  if (VALID_ROUTES.includes(hash)) {
    const publicRoutes: AppRoute[] = ['landing', 'login', 'register', 'forgot-password', 'reset-password'];
    if (!hasSession && !publicRoutes.includes(hash)) return 'login';
    return hash;
  }
  return hasSession ? 'dashboard' : 'landing';
}

function loadInitialData(): AppDataState {
  try {
    const raw = localStorage.getItem(DATA_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppDataState;
      if (parsed && Array.isArray(parsed.documents) && Array.isArray(parsed.users)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to clean seed data if storage is unavailable or corrupted
  }
  return createSeedData();
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<AppDataState>(() => loadInitialData());
  const [sessionUserId, setSessionUserId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(SESSION_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [route, setRoute] = useState<AppRoute>(() => getInitialRoute(Boolean(sessionUserId)));
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const currentUser = useMemo(
    () => data.users.find((u) => u.id === sessionUserId) || null,
    [data.users, sessionUserId]
  );

  // Persist data to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [data]);

  // Persist session to localStorage
  useEffect(() => {
    try {
      if (sessionUserId) {
        localStorage.setItem(SESSION_STORAGE_KEY, sessionUserId);
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [sessionUserId]);

  // Sync URL hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const next = window.location.hash.replace(/^#\/?/, '') as AppRoute;
      if (VALID_ROUTES.includes(next)) {
        setRoute(next);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    setSelectedDocumentId(null);
    window.location.hash = `#/${nextRoute}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const appendActivity = useCallback(
    (entry: Omit<ActivityLog, 'id' | 'timestamp'>) => {
      const newLog: ActivityLog = {
        ...entry,
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: new Date().toISOString(),
      };
      setData((prev) => ({ ...prev, activityLogs: [newLog, ...prev.activityLogs].slice(0, 60) }));
    },
    []
  );

  // Scoped documents based on role
  const scopedDocuments = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') return data.documents;
    if (currentUser.role === 'hr') {
      return data.documents.filter(
        (d) => d.organizationId === currentUser.organizationId || d.employeeId
      );
    }
    return data.documents.filter((d) => d.ownerId === currentUser.id);
  }, [data.documents, currentUser]);

  const scopedNotifications = useMemo(() => {
    if (!currentUser) return [];
    return data.notifications
      .filter((n) => !n.roleScope || n.roleScope === 'all' || n.roleScope === currentUser.role)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [data.notifications, currentUser]);

  const unreadCount = useMemo(
    () => scopedNotifications.filter((n) => !n.read).length,
    [scopedNotifications]
  );

  // Auth methods
  const login = useCallback(
    (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      const user = data.users.find((u) => u.email.toLowerCase() === normalized);
      if (!user) return { ok: false, error: 'No account found for this email address.' };
      if (user.password !== password) return { ok: false, error: 'Incorrect password. Please try again.' };
      if (user.status === 'suspended') return { ok: false, error: 'This account is currently suspended. Contact your administrator.' };

      setSessionUserId(user.id);
      setData((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === user.id ? { ...u, lastActive: new Date().toISOString() } : u
        ),
      }));
      addToast({ title: `Welcome back, ${user.name.split(' ')[0]}`, variant: 'success' });
      navigate('dashboard');
      return { ok: true };
    },
    [data.users, addToast, navigate]
  );

  const demoLogin = useCallback(
    (role: UserRole) => {
      const target =
        data.users.find((u) => u.id === `user-${role}`) ||
        data.users.find((u) => u.role === role);
      if (!target) return;
      setSessionUserId(target.id);
      addToast({
        title: `Signed in as ${role === 'hr' ? 'HR Manager' : role === 'admin' ? 'Administrator' : 'Individual'}`,
        description: `Viewing ${target.name}'s workspace`,
        variant: 'info',
      });
      navigate('dashboard');
    },
    [data.users, addToast, navigate]
  );

  const switchRole = useCallback(
    (role: UserRole) => {
      const target =
        data.users.find((u) => u.id === `user-${role}`) ||
        data.users.find((u) => u.role === role);
      if (!target) return;
      setSessionUserId(target.id);
      setSearchQuery('');
      addToast({
        title: `Switched to ${role === 'hr' ? 'HR Compliance' : role === 'admin' ? 'Admin Console' : 'Personal Vault'}`,
        description: target.name,
        variant: 'info',
      });
      navigate('dashboard');
    },
    [data.users, addToast, navigate]
  );

  const register = useCallback(
    (payload: { name: string; email: string; password: string; role: UserRole; organizationName?: string }) => {
      const exists = data.users.some((u) => u.email.toLowerCase() === payload.email.trim().toLowerCase());
      if (exists) return { ok: false, error: 'An account with this email already exists.' };
      const newUser: User = {
        id: `user-${Date.now()}`,
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        password: payload.password,
        role: payload.role,
        organizationId: payload.role === 'hr' ? 'org-northstar' : 'org-kestrel',
        organizationName: payload.organizationName?.trim() || (payload.role === 'hr' ? 'Northstar Logistics Group' : 'Personal Workspace'),
        jobTitle: payload.role === 'hr' ? 'HR Manager' : payload.role === 'admin' ? 'Administrator' : 'Workspace Member',
        department: payload.role === 'hr' ? 'Human Resources' : 'Personal Vault',
        status: 'active',
        createdAt: new Date().toISOString(),
        lastActive: new Date().toISOString(),
        reminderLeadDays: [60, 30, 7],
        emailAlerts: true,
        weeklyDigest: true,
      };
      setData((prev) => ({ ...prev, users: [newUser, ...prev.users] }));
      setSessionUserId(newUser.id);
      addToast({ title: 'Account created', description: 'Welcome to ExpiryAlert.', variant: 'success' });
      navigate('dashboard');
      return { ok: true };
    },
    [data.users, addToast, navigate]
  );

  const logout = useCallback(() => {
    setSessionUserId(null);
    setSearchQuery('');
    addToast({ title: 'Signed out successfully', variant: 'info' });
    navigate('landing');
  }, [addToast, navigate]);

  const updateProfile = useCallback(
    (updates: Partial<Pick<User, 'name' | 'phone' | 'jobTitle' | 'department' | 'organizationName' | 'reminderLeadDays' | 'emailAlerts' | 'weeklyDigest'>>) => {
      if (!currentUser) return;
      setData((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u)),
      }));
      addToast({ title: 'Preferences saved', variant: 'success' });
    },
    [currentUser, addToast]
  );

  // Document CRUD
  const addDocument = useCallback(
    (doc: Omit<DocumentItem, 'id' | 'createdAt' | 'updatedAt' | 'history'>) => {
      const now = new Date().toISOString();
      const newDoc: DocumentItem = {
        ...doc,
        id: `doc-${Date.now()}`,
        createdAt: now,
        updatedAt: now,
        history: [{ id: `h-${Date.now()}`, date: now, action: 'Document created', actor: currentUser?.name || doc.ownerName }],
      };

      const computed = computeDocumentStatus(newDoc);
      const days = getDaysRemaining(newDoc.expiryDate);
      const autoNotif: AppNotification | null =
        computed === 'expired' || computed === 'expiring'
          ? {
              id: `notif-${Date.now()}`,
              title: computed === 'expired' ? `${newDoc.title} is expired` : `${newDoc.title} expires in ${days} days`,
              message: `Added under ${newDoc.categoryName}. Review renewal timeline to maintain compliance.`,
              type: computed === 'expired' ? 'expired' : 'expiry',
              read: false,
              createdAt: now,
              documentId: newDoc.id,
              roleScope: currentUser?.role || 'all',
            }
          : null;

      setData((prev) => ({
        ...prev,
        documents: [newDoc, ...prev.documents],
        notifications: autoNotif ? [autoNotif, ...prev.notifications] : prev.notifications,
      }));
      appendActivity({
        actorName: currentUser?.name || doc.ownerName,
        actorRole: currentUser?.role || 'individual',
        action: 'Added document',
        target: newDoc.title,
        category: 'document',
      });
      addToast({ title: 'Document saved', description: `${newDoc.title} is now tracked.`, variant: 'success' });
      return newDoc;
    },
    [currentUser, appendActivity, addToast]
  );

  const updateDocument = useCallback(
    (id: string, updates: Partial<DocumentItem>, historyNote?: string) => {
      const now = new Date().toISOString();
      setData((prev) => ({
        ...prev,
        documents: prev.documents.map((d) => {
          if (d.id !== id) return d;
          return {
            ...d,
            ...updates,
            updatedAt: now,
            history: [
              { id: `h-${Date.now()}`, date: now, action: historyNote || 'Document details updated', actor: currentUser?.name || 'User' },
              ...d.history,
            ],
          };
        }),
      }));
      addToast({ title: 'Document updated', variant: 'success' });
    },
    [currentUser, addToast]
  );

  const deleteDocument = useCallback(
    (id: string) => {
      const target = data.documents.find((d) => d.id === id);
      setData((prev) => ({
        ...prev,
        documents: prev.documents.filter((d) => d.id !== id),
      }));
      if (selectedDocumentId === id) setSelectedDocumentId(null);
      if (target) {
        appendActivity({
          actorName: currentUser?.name || 'User',
          actorRole: currentUser?.role || 'individual',
          action: 'Deleted document',
          target: target.title,
          category: 'document',
        });
      }
      addToast({ title: 'Document removed', description: target?.title, variant: 'info' });
    },
    [data.documents, selectedDocumentId, currentUser, appendActivity, addToast]
  );

  const toggleRenewalStatus = useCallback(
    (id: string) => {
      const doc = data.documents.find((d) => d.id === id);
      if (!doc) return;
      const isRenewal = doc.statusOverride === 'renewal';
      updateDocument(
        id,
        { statusOverride: isRenewal ? undefined : 'renewal' },
        isRenewal ? 'Cleared renewal flag' : 'Marked as Renewal In Progress'
      );
      appendActivity({
        actorName: currentUser?.name || 'User',
        actorRole: currentUser?.role || 'individual',
        action: isRenewal ? 'Completed renewal workflow' : 'Initiated renewal workflow',
        target: doc.title,
        category: 'renewal',
      });
    },
    [data.documents, updateDocument, appendActivity, currentUser]
  );

  // Employee CRUD
  const addEmployee = useCallback(
    (emp: Omit<Employee, 'id'>) => {
      const created: Employee = { ...emp, id: `emp-${Date.now()}` };
      setData((prev) => ({ ...prev, employees: [created, ...prev.employees] }));
      appendActivity({
        actorName: currentUser?.name || 'HR Manager',
        actorRole: currentUser?.role || 'hr',
        action: 'Added employee',
        target: `${created.name} (${created.department})`,
        category: 'user',
      });
      addToast({ title: 'Employee added', description: created.name, variant: 'success' });
      return created;
    },
    [currentUser, appendActivity, addToast]
  );

  const updateEmployee = useCallback(
    (id: string, updates: Partial<Employee>) => {
      setData((prev) => ({
        ...prev,
        employees: prev.employees.map((e) => (e.id === id ? { ...e, ...updates } : e)),
      }));
      addToast({ title: 'Employee record updated', variant: 'success' });
    },
    [addToast]
  );

  const deleteEmployee = useCallback(
    (id: string) => {
      const emp = data.employees.find((e) => e.id === id);
      setData((prev) => ({ ...prev, employees: prev.employees.filter((e) => e.id !== id) }));
      addToast({ title: 'Employee removed', description: emp?.name, variant: 'info' });
    },
    [data.employees, addToast]
  );

  // Renewal Requests
  const createRenewalRequest = useCallback(
    (req: Omit<RenewalRequest, 'id' | 'status' | 'requestedDate'>) => {
      const created: RenewalRequest = {
        ...req,
        id: `ren-${Date.now()}`,
        requestedDate: new Date().toISOString(),
        status: 'pending',
      };
      setData((prev) => ({
        ...prev,
        renewalRequests: [created, ...prev.renewalRequests],
        documents: prev.documents.map((d) =>
          d.id === req.documentId ? { ...d, statusOverride: 'renewal' } : d
        ),
      }));
      appendActivity({
        actorName: currentUser?.name || 'HR Manager',
        actorRole: currentUser?.role || 'hr',
        action: 'Submitted renewal request',
        target: req.documentTitle,
        category: 'renewal',
      });
      addToast({ title: 'Renewal request created', variant: 'success' });
    },
    [currentUser, appendActivity, addToast]
  );

  const resolveRenewalRequest = useCallback(
    (id: string, status: 'approved' | 'rejected', reviewerNote: string) => {
      const req = data.renewalRequests.find((r) => r.id === id);
      if (!req) return;
      const now = new Date().toISOString();
      setData((prev) => ({
        ...prev,
        renewalRequests: prev.renewalRequests.map((r) =>
          r.id === id
            ? { ...r, status, reviewerNote, reviewedBy: currentUser?.name || 'HR Manager', reviewedAt: now }
            : r
        ),
        documents: prev.documents.map((d) => {
          if (d.id !== req.documentId) return d;
          return {
            ...d,
            statusOverride: status === 'approved' ? 'renewal' : undefined,
            updatedAt: now,
          };
        }),
      }));
      appendActivity({
        actorName: currentUser?.name || 'HR Manager',
        actorRole: currentUser?.role || 'hr',
        action: `${status === 'approved' ? 'Approved' : 'Rejected'} renewal request`,
        target: req.documentTitle,
        category: 'renewal',
      });
      addToast({
        title: `Request ${status}`,
        description: req.documentTitle,
        variant: status === 'approved' ? 'success' : 'warning',
      });
    },
    [data.renewalRequests, currentUser, appendActivity, addToast]
  );

  // Admin CRUD
  const addUser = useCallback(
    (user: Omit<User, 'id' | 'createdAt' | 'lastActive'>) => {
      const now = new Date().toISOString();
      const created: User = { ...user, id: `user-${Date.now()}`, createdAt: now, lastActive: now };
      setData((prev) => ({ ...prev, users: [created, ...prev.users] }));
      appendActivity({
        actorName: currentUser?.name || 'Admin',
        actorRole: 'admin',
        action: 'Invited user account',
        target: created.name,
        category: 'user',
      });
      addToast({ title: 'User created', description: created.email, variant: 'success' });
    },
    [currentUser, appendActivity, addToast]
  );

  const updateUser = useCallback(
    (id: string, updates: Partial<User>) => {
      setData((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === id ? { ...u, ...updates } : u)),
      }));
      addToast({ title: 'User updated', variant: 'success' });
    },
    [addToast]
  );

  const deleteUser = useCallback(
    (id: string) => {
      if (currentUser?.id === id) {
        addToast({ title: 'Cannot delete active session user', variant: 'warning' });
        return;
      }
      setData((prev) => ({ ...prev, users: prev.users.filter((u) => u.id !== id) }));
      addToast({ title: 'User account removed', variant: 'info' });
    },
    [currentUser, addToast]
  );

  const addOrganization = useCallback(
    (org: Omit<Organization, 'id' | 'createdAt'>) => {
      const created: Organization = { ...org, id: `org-${Date.now()}`, createdAt: new Date().toISOString() };
      setData((prev) => ({ ...prev, organizations: [created, ...prev.organizations] }));
      appendActivity({
        actorName: currentUser?.name || 'Admin',
        actorRole: 'admin',
        action: 'Created organization',
        target: created.name,
        category: 'organization',
      });
      addToast({ title: 'Organization added', description: created.name, variant: 'success' });
    },
    [currentUser, appendActivity, addToast]
  );

  const updateOrganization = useCallback(
    (id: string, updates: Partial<Organization>) => {
      setData((prev) => ({
        ...prev,
        organizations: prev.organizations.map((o) => (o.id === id ? { ...o, ...updates } : o)),
      }));
      addToast({ title: 'Organization updated', variant: 'success' });
    },
    [addToast]
  );

  const deleteOrganization = useCallback(
    (id: string) => {
      setData((prev) => ({ ...prev, organizations: prev.organizations.filter((o) => o.id !== id) }));
      addToast({ title: 'Organization removed', variant: 'info' });
    },
    [addToast]
  );

  const addCategory = useCallback(
    (cat: Omit<DocumentCategory, 'id' | 'createdAt'>) => {
      const created: DocumentCategory = { ...cat, id: `cat-${Date.now()}`, createdAt: new Date().toISOString() };
      setData((prev) => ({ ...prev, categories: [...prev.categories, created] }));
      appendActivity({
        actorName: currentUser?.name || 'Admin',
        actorRole: 'admin',
        action: 'Added category',
        target: created.name,
        category: 'category',
      });
      addToast({ title: 'Category added', description: created.name, variant: 'success' });
    },
    [currentUser, appendActivity, addToast]
  );

  const updateCategory = useCallback(
    (id: string, updates: Partial<DocumentCategory>) => {
      setData((prev) => ({
        ...prev,
        categories: prev.categories.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        documents: updates.name
          ? prev.documents.map((d) => (d.categoryId === id ? { ...d, categoryName: updates.name! } : d))
          : prev.documents,
      }));
      addToast({ title: 'Category updated', variant: 'success' });
    },
    [addToast]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      setData((prev) => ({ ...prev, categories: prev.categories.filter((c) => c.id !== id) }));
      addToast({ title: 'Category deleted', variant: 'info' });
    },
    [addToast]
  );

  // Notifications
  const markNotificationRead = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    addToast({ title: 'All notifications marked as read', variant: 'success' });
  }, [addToast]);

  const deleteNotification = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
  }, []);

  const clearReadNotifications = useCallback(() => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => !n.read),
    }));
    addToast({ title: 'Cleared read notifications', variant: 'info' });
  }, [addToast]);

  const resetDemoData = useCallback(() => {
    const fresh = createSeedData();
    setData(fresh);
    addToast({ title: 'Demo data restored', description: 'Local workspace reset to initial sample records.', variant: 'info' });
  }, [addToast]);

  const value: AppContextValue = {
    data,
    currentUser,
    route,
    searchQuery,
    selectedDocumentId,
    sidebarCollapsed,
    toasts,
    navigate,
    setSearchQuery,
    setSidebarCollapsed,
    openDocumentPreview: setSelectedDocumentId,
    addToast,
    dismissToast,
    login,
    demoLogin,
    switchRole,
    register,
    logout,
    updateProfile,
    addDocument,
    updateDocument,
    deleteDocument,
    toggleRenewalStatus,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    createRenewalRequest,
    resolveRenewalRequest,
    addUser,
    updateUser,
    deleteUser,
    addOrganization,
    updateOrganization,
    deleteOrganization,
    addCategory,
    updateCategory,
    deleteCategory,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    clearReadNotifications,
    scopedDocuments,
    scopedNotifications,
    unreadCount,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
