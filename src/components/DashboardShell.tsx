import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { LogOut, Home, Building2, FileText, MessageSquare, ClipboardCheck, Users, Plus } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import NotificationCenter from './NotificationCenter';
import PageRouter from './PageRouter';

export default function DashboardShell() {
  const { currentUser, setCurrentUser, navigation, navigateTo } = useApp();

  if (!currentUser) return null;

  const getInitials = () => {
    return `${currentUser.firstName[0]}${currentUser.lastName[0]}`.toUpperCase();
  };

  const getRoleBadgeColor = () => {
    switch (currentUser.role) {
      case 'tenant':
        return 'bg-blue-500 text-white';
      case 'landlord':
        return 'bg-green-500 text-white';
      case 'surveyor':
        return 'bg-orange-500 text-white';
      case 'relationshipManager':
        return 'bg-purple-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getRoleLabel = () => {
    switch (currentUser.role) {
      case 'tenant':
        return 'Tenant';
      case 'landlord':
        return 'Landlord';
      case 'surveyor':
        return 'Surveyor';
      case 'relationshipManager':
        return 'Relationship Manager';
      default:
        return 'User';
    }
  };

  const getNavItems = () => {
    const baseItems = [
      { 
        icon: Home, 
        label: 'Dashboard', 
        view: 'dashboard' as const,
        show: true 
      },
    ];

    switch (currentUser.role) {
      case 'landlord':
        return [
          ...baseItems,
          { icon: Building2, label: 'My Properties', view: 'properties' as const, show: true },
          { icon: Plus, label: 'Add Property', view: 'add-property' as const, show: true },
          { icon: MessageSquare, label: 'Applications', view: 'applications' as const, show: true },
          { icon: FileText, label: 'Contracts', view: 'contracts' as const, show: true },
        ];
      case 'tenant':
        return [
          ...baseItems,
          { icon: Building2, label: 'Browse Properties', view: 'properties' as const, show: true },
          { icon: FileText, label: 'My Applications', view: 'applications' as const, show: true },
          { icon: FileText, label: 'My Contracts', view: 'contracts' as const, show: true },
        ];
      case 'surveyor':
        return [
          ...baseItems,
          { icon: ClipboardCheck, label: 'Assigned Properties', view: 'properties' as const, show: true },
          { icon: FileText, label: 'Survey History', view: 'survey' as const, show: true },
        ];
      case 'relationshipManager':
        return [
          ...baseItems,
          { icon: FileText, label: 'Contracts', view: 'contracts' as const, show: true },
          { icon: Users, label: 'Clients', view: 'properties' as const, show: true },
        ];
      default:
        return baseItems;
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    navigateTo('dashboard');
  };

  const renderDashboard = () => {
    switch (currentUser.role) {
      case 'landlord':
        return <PageRouter />;
      case 'tenant':
        return <PageRouter />;
      case 'surveyor':
        return <PageRouter />;
      case 'relationshipManager':
        return <PageRouter />;
      default:
        return <div>Dashboard not found</div>;
    }
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white/80 backdrop-blur-lg border-r border-gray-200/50 flex flex-col shadow-xl">
        <div className="p-6 border-b border-gray-200/50">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl">RMS</h1>
              <p className="text-xs text-gray-500">Rental Management</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Avatar className="ring-2 ring-white shadow-md">
              <AvatarImage src={currentUser.profilePicture} />
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                {getInitials()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="truncate font-medium">
                {currentUser.firstName} {currentUser.lastName}
              </p>
              <Badge className={`mt-1 ${getRoleBadgeColor()}`}>
                {getRoleLabel()}
              </Badge>
              {currentUser.surveyorId && (
                <p className="text-xs text-gray-500 mt-1">ID: {currentUser.surveyorId}</p>
              )}
              {currentUser.managerId && (
                <p className="text-xs text-gray-500 mt-1">ID: {currentUser.managerId}</p>
              )}
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 overflow-y-auto">
          <ul className="space-y-1">
            {getNavItems().map((item, index) => {
              if (!item.show) return null;
              const Icon = item.icon;
              const isActive = navigation.currentView === item.view;
              return (
                <li key={index}>
                  <button
                    onClick={() => navigateTo(item.view)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/30'
                        : 'text-gray-700 hover:bg-white/70 hover:shadow-md'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-gray-200/50">
          <Button 
            variant="outline" 
            onClick={handleLogout} 
            className="w-full hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200/50 px-6 py-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Welcome back, {currentUser.firstName}!
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
            <NotificationCenter />
          </div>
        </header>

        {/* Dashboard content */}
        <main className="flex-1 overflow-y-auto p-6">
          {renderDashboard()}
        </main>
      </div>
    </div>
  );
}