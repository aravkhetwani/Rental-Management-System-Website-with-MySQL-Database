import { useApp } from '../contexts/AppContext';
import LandlordDashboard from './landlord/LandlordDashboard';
import TenantDashboard from './tenant/TenantDashboard';
import SurveyorDashboard from './surveyor/SurveyorDashboard';
import RelationshipManagerDashboard from './relationship-manager/RelationshipManagerDashboard';
import PropertiesPage from './pages/PropertiesPage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import ApplicationsPage from './pages/ApplicationsPage';
import ContractsPage from './pages/ContractsPage';
import ChatPage from './pages/ChatPage';
import AddPropertyPage from './pages/AddPropertyPage';

export default function PageRouter() {
  const { currentUser, navigation } = useApp();

  if (!currentUser) return null;

  // Dashboard view
  if (navigation.currentView === 'dashboard') {
    switch (currentUser.role) {
      case 'landlord':
        return <LandlordDashboard />;
      case 'tenant':
        return <TenantDashboard />;
      case 'surveyor':
        return <SurveyorDashboard />;
      case 'relationshipManager':
        return <RelationshipManagerDashboard />;
      default:
        return <div>Dashboard not found</div>;
    }
  }

  // Page views
  switch (navigation.currentView) {
    case 'properties':
      return <PropertiesPage />;
    case 'property-detail':
      return <PropertyDetailPage />;
    case 'applications':
      return <ApplicationsPage />;
    case 'contracts':
      return <ContractsPage />;
    case 'chat':
      return <ChatPage />;
    case 'add-property':
      return <AddPropertyPage />;
    default:
      return (
        <div className="flex items-center justify-center h-full">
          <p className="text-gray-500">Page not found</p>
        </div>
      );
  }
}
