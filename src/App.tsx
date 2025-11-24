import { useEffect } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import AuthPage from './components/AuthPage';
import DashboardShell from './components/DashboardShell';
import { Toaster } from './components/ui/sonner';
import { mockProperties, mockApplications, mockContracts, mockNotifications, mockChatMessages } from './utils/mockData';

function AppContent() {
  const { currentUser, setProperties, setApplications, setContracts, notifications, addNotification, chatMessages, addChatMessage } = useApp();

  // Initialize mock data when user logs in
  useEffect(() => {
    if (currentUser) {
      // Filter properties based on user role
      if (currentUser.role === 'landlord') {
        const landlordProperties = mockProperties.filter(p => p.landlordId === currentUser.id);
        setProperties(landlordProperties);
      } else if (currentUser.role === 'tenant') {
        setProperties(mockProperties.filter(p => p.status === 'verified'));
        const tenantApplications = mockApplications.filter(a => a.tenantId === currentUser.id);
        setApplications(tenantApplications);
        const tenantContracts = mockContracts.filter(c => c.tenantId === currentUser.id);
        setContracts(tenantContracts);
      } else if (currentUser.role === 'surveyor') {
        const surveyorProperties = mockProperties.filter(
          p => (p.status === 'pending_survey' || p.status === 'under_survey') && p.surveyorId === currentUser.surveyorId
        );
        setProperties(surveyorProperties);
      } else if (currentUser.role === 'relationshipManager') {
        const rmContracts = mockContracts.filter(c => c.relationshipManagerId === currentUser.managerId);
        setContracts(rmContracts);
      }

      // Add notifications
      if (notifications.length === 0) {
        const userNotifications = mockNotifications.filter(n => n.userId === currentUser.id);
        userNotifications.forEach(addNotification);
      }

      // Initialize chat messages
      Object.keys(mockChatMessages).forEach(appId => {
        if (!chatMessages[appId]) {
          mockChatMessages[appId].forEach(msg => {
            addChatMessage(appId, msg);
          });
        }
      });
    }
  }, [currentUser]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100">
      {!currentUser ? (
        <AuthPage />
      ) : (
        <DashboardShell />
      )}
      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
