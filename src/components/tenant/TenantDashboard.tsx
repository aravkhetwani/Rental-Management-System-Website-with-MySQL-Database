import { useState, useEffect } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Building2, FileText, Home, TrendingUp } from 'lucide-react';
import ApiService from '../../services/apiService';

export default function TenantDashboard() {
  const { currentUser, navigateTo } = useApp();
  const [properties, setProperties] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [contracts, setContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load verified properties from API
      const propertiesData = await ApiService.getVerifiedProperties();
      setProperties(propertiesData);

      // Load user's applications (you'll need to create this API endpoint)
      // const applicationsData = await ApiService.getMyApplications(currentUser?.id);
      // setApplications(applicationsData);

      // Load user's contracts
      if (currentUser) {
        const contractsData = await ApiService.getMyContracts(parseInt(currentUser.id), 'tenant');
        setContracts(contractsData);
      }

    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // For now, using mock applications until we create the applications API
  const userApplications = applications.filter(a => a.tenantId === currentUser?.id);
  const userContracts = contracts.filter(c => c.tenantId === currentUser?.id);
  const activeContracts = userContracts.filter(c => c.status === 'active');

  const stats = [
    {
      title: 'Available Properties',
      value: properties.length,
      icon: Building2,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'from-blue-50 to-blue-100',
      onClick: () => navigateTo('properties'),
    },
    {
      title: 'My Applications',
      value: userApplications.length,
      icon: FileText,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'from-purple-50 to-purple-100',
      onClick: () => navigateTo('applications'),
    },
    {
      title: 'Active Contracts',
      value: activeContracts.length,
      icon: Home,
      color: 'from-green-500 to-green-600',
      bgColor: 'from-green-50 to-green-100',
      onClick: () => navigateTo('contracts'),
    },
  ];

  const recentApplications = userApplications.slice(0, 3);
  const recentProperties = properties.slice(0, 4);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card
              key={index}
              className="border-none shadow-lg hover:shadow-xl transition-all cursor-pointer group"
              onClick={stat.onClick}
            >
              <CardContent className="pt-6">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${stat.bgColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className={`w-7 h-7 bg-gradient-to-br ${stat.color} bg-clip-text text-transparent`} style={{ WebkitTextFillColor: 'transparent', WebkitBackgroundClip: 'text' }} />
                </div>
                <p className="text-gray-600 text-sm mb-1">{stat.title}</p>
                <p className="text-4xl font-semibold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent">
                  {stat.value}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Applications */}
      {recentApplications.length > 0 && (
        <Card className="border-none shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Applications</CardTitle>
              <button
                onClick={() => navigateTo('applications')}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                View All
              </button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentApplications.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => navigateTo('chat', { application: app })}
                >
                  <div>
                    <p className="font-medium">{app.propertyAddress}</p>
                    <p className="text-sm text-gray-600">₹{app.proposedRent?.toLocaleString()}/month</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    app.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    app.status === 'accepted' ? 'bg-green-100 text-green-800' :
                    app.status === 'negotiating' ? 'bg-blue-100 text-blue-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {app.status?.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Applications Message */}
      {recentApplications.length === 0 && (
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle>My Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No applications yet</p>
              <button
                onClick={() => navigateTo('properties')}
                className="mt-2 text-blue-600 hover:text-blue-700 font-medium"
              >
                Browse properties to apply
              </button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Featured Properties */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Available Properties</CardTitle>
            <button
              onClick={() => navigateTo('properties')}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Browse All
            </button>
          </div>
        </CardHeader>
        <CardContent>
          {properties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {recentProperties.map((property) => (
                <div
                  key={property.Property_ID}
                  className="group cursor-pointer"
                  onClick={() => navigateTo('property-detail', { property })}
                >
                  <div className="aspect-video rounded-lg overflow-hidden mb-3 bg-gradient-to-br from-gray-200 to-gray-300">
                    <img
                      src={property.image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400'}
                      alt={property.Location}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <p className="font-medium mb-1">{property.Size || 'Property'}</p>
                  <p className="text-sm text-gray-600 mb-2">{property.Location}</p>
                  <p className="text-lg font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    ₹{property.Cost?.toLocaleString()}
                  </p>
                  {property.Property_Rating && (
                    <div className="flex items-center mt-1">
                      <span className="text-sm text-yellow-600">★ {property.Property_Rating}</span>
                      <span className="text-sm text-gray-500 ml-1">• {property.Landlord_First} {property.Landlord_Last}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No properties available at the moment</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}