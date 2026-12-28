export type UserRole = 'individual' | 'hr' | 'admin';

export type DocumentStatus = 'valid' | 'expiring' | 'expired' | 'renewal';

export type AccountStatus = 'active' | 'pending' | 'suspended';

export type RenewalStatus = 'pending' | 'approved' | 'rejected';

export type AppRoute =
  | 'landing'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'reset-password'
  | 'dashboard'
  | 'documents'
  | 'calendar'
  | 'notifications'
  | 'employees'
  | 'renewals'
  | 'users'
  | 'organizations'
  | 'categories'
  | 'activity'
  | 'settings';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  avatarUrl?: string;
  jobTitle?: string;
  department?: string;
  organizationId?: string;
  organizationName?: string;
  phone?: string;
  status: AccountStatus;
  createdAt: string;
  lastActive: string;
  reminderLeadDays: number[];
  emailAlerts: boolean;
  weeklyDigest: boolean;
}

export interface DocumentCategory {
  id: string;
  name: string;
  description: string;
  defaultReminderDays: number;
  iconName: string;
  color: string;
  createdAt: string;
}

export interface DocumentAttachment {
  name: string;
  size: number;
  type: string;
  dataUrl: string;
  uploadedAt: string;
}

export interface DocumentHistoryEntry {
  id: string;
  date: string;
  action: string;
  actor: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  documentNumber: string;
  categoryId: string;
  categoryName: string;
  issuer: string;
  issueDate: string;
  expiryDate: string;
  reminderDays: number;
  ownerId: string;
  ownerName: string;
  employeeId?: string;
  department?: string;
  organizationId?: string;
  statusOverride?: 'renewal';
  notes: string;
  attachment?: DocumentAttachment;
  history: DocumentHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  location: string;
  joinDate: string;
  phone: string;
  status: 'active' | 'onboarding' | 'leave';
  organizationId: string;
  avatarUrl?: string;
}

export interface RenewalRequest {
  id: string;
  documentId: string;
  documentTitle: string;
  employeeId: string;
  employeeName: string;
  department: string;
  requestedDate: string;
  targetExpiryDate: string;
  reason: string;
  status: RenewalStatus;
  reviewerNote?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface Organization {
  id: string;
  name: string;
  industry: string;
  domain: string;
  plan: 'Starter' | 'Business' | 'Enterprise';
  seats: number;
  location: string;
  adminName: string;
  status: AccountStatus;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'expiry' | 'expired' | 'renewal' | 'system' | 'upload';
  read: boolean;
  createdAt: string;
  documentId?: string;
  roleScope?: UserRole | 'all';
}

export interface ActivityLog {
  id: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  target: string;
  category: 'document' | 'user' | 'renewal' | 'organization' | 'category' | 'auth';
  timestamp: string;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'warning' | 'info';
}

export interface AppDataState {
  users: User[];
  documents: DocumentItem[];
  employees: Employee[];
  renewalRequests: RenewalRequest[];
  organizations: Organization[];
  categories: DocumentCategory[];
  notifications: AppNotification[];
  activityLogs: ActivityLog[];
}
