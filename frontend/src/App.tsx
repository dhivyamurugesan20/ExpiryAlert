import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LandingPage } from './components/landing/LandingPage';
import { AuthPage } from './components/auth/AuthPage';
import { AppLayout } from './components/layout/AppLayout';
import { IndividualDashboard } from './components/dashboards/IndividualDashboard';
import { HRDashboard } from './components/dashboards/HRDashboard';
import { AdminDashboard } from './components/dashboards/AdminDashboard';
import { DocumentsView } from './components/documents/DocumentsView';
import { CalendarView } from './components/calendar/CalendarView';
import { NotificationsView } from './components/notifications/NotificationsView';
import { EmployeesView } from './components/hr/EmployeesView';
import { RenewalsView } from './components/hr/RenewalsView';
import { UsersView } from './components/admin/UsersView';
import { OrganizationsView } from './components/admin/OrganizationsView';
import { CategoriesView } from './components/admin/CategoriesView';
import { ActivityLogView } from './components/admin/ActivityLogView';
import { SettingsView } from './components/settings/SettingsView';
import { DocumentPreviewModal } from './components/documents/DocumentPreviewModal';
import { DocumentModal } from './components/documents/DocumentModal';
import { ConfirmModal } from './components/ui/ConfirmModal';
import { ToastContainer } from './components/ui/ToastContainer';
import { DocumentItem } from './types';

const AppContent: React.FC = () => {
  const {
    route,
    currentUser,
    data,
    selectedDocumentId,
    openDocumentPreview,
    deleteDocument,
  } = useApp();

  const [editingDoc, setEditingDoc] = useState<DocumentItem | null>(null);
  const [deletingDoc, setDeletingDoc] = useState<DocumentItem | null>(null);

  const previewDoc = selectedDocumentId
    ? data.documents.find((d) => d.id === selectedDocumentId) || null
    : null;

  const renderView = () => {
    if (route === 'landing') return <LandingPage />;
    if (route === 'login') return <AuthPage mode="login" />;
    if (route === 'register') return <AuthPage mode="register" />;
    if (route === 'forgot-password') return <AuthPage mode="forgot-password" />;
    if (route === 'reset-password') return <AuthPage mode="reset-password" />;

    if (!currentUser) return <AuthPage mode="login" />;

    let page: React.ReactNode;
    switch (route) {
      case 'dashboard':
        page =
          currentUser.role === 'hr' ? (
            <HRDashboard />
          ) : currentUser.role === 'admin' ? (
            <AdminDashboard />
          ) : (
            <IndividualDashboard />
          );
        break;
      case 'documents':
        page = <DocumentsView />;
        break;
      case 'calendar':
        page = <CalendarView />;
        break;
      case 'notifications':
        page = <NotificationsView />;
        break;
      case 'employees':
        page = <EmployeesView />;
        break;
      case 'renewals':
        page = <RenewalsView />;
        break;
      case 'users':
        page = <UsersView />;
        break;
      case 'organizations':
        page = <OrganizationsView />;
        break;
      case 'categories':
        page = <CategoriesView />;
        break;
      case 'activity':
        page = <ActivityLogView />;
        break;
      case 'settings':
        page = <SettingsView />;
        break;
      default:
        page = <IndividualDashboard />;
    }

    return <AppLayout>{page}</AppLayout>;
  };

  return (
    <>
      {renderView()}

      {/* Global Document Quick Preview Modal */}
      <DocumentPreviewModal
        doc={previewDoc}
        onClose={() => openDocumentPreview(null)}
        onEdit={(doc) => setEditingDoc(doc)}
        onDelete={(doc) => setDeletingDoc(doc)}
      />

      {/* Global Edit Modal triggered from preview */}
      <DocumentModal
        open={Boolean(editingDoc)}
        onClose={() => setEditingDoc(null)}
        initialDoc={editingDoc}
      />

      <ConfirmModal
        open={Boolean(deletingDoc)}
        onClose={() => setDeletingDoc(null)}
        onConfirm={() => deletingDoc && deleteDocument(deletingDoc.id)}
        title="Delete document?"
        description={`Are you sure you want to permanently remove "${deletingDoc?.title}"?`}
      />

      <ToastContainer />
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
