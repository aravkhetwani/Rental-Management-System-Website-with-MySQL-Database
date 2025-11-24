import { useApp } from '../../contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Building2, FileCheck, Home, Clock, Plus, MessageSquare } from 'lucide-react';
import { Button } from '../ui/button';
import StatusBadge from '../StatusBadge';

export default function LandlordDashboard() {
  const { currentUser, properties, applications, navigateTo } = useApp();

  const landlordApplications = applications.filter(a => a.landlordId === currentUser?.id);

  const stats = {
    total: properties.length,
    listed: properties.filter((p) => p.status === 'verified').length,
    underVerification: properties.filter((p) => p.status === 'under_survey' || p.status === 'pending_survey').length,
    rented: properties.filter((p) => p.status === 'rented').length,
  };

  const statCards = [
    {
      title: 'Total Properties',
      value: stats.total,
      icon: Building2,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'from-blue-50 to-blue-100',
      onClick: () => navigateTo('properties'),
    },
    {
      title: 'Listed',
      value: stats.listed,
      icon: Home,
      color: 'from-green-500 to-green-600',
      bgColor: 'from-green-50 to-green-100',
      onClick: () => navigateTo('properties'),
    },
    {
      title: 'Under Verification',
      value: stats.underVerification,
      icon: Clock,
      color: 'from-yellow-500 to-yellow-600',
      bgColor: 'from-yellow-50 to-yellow-100',
      onClick: () => navigateTo('properties'),
    },
    {
      title: 'Applications',
      value: landlordApplications.length,
      icon: MessageSquare,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'from-purple-50 to-purple-100',
      onClick: () => navigateTo('applications'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card
              key={index}
              className="border-none shadow-lg hover:shadow-xl transition-all cursor-pointer group"
              onClick={stat.onClick}
            >
              <CardContent className="pt-6">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${stat.bgColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className={`w-7 h-7`} style={{ 
                    backgroundImage: `linear-gradient(to bottom right, var(--tw-gradient-stops))`,
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text'
                  }} />
                </div>
                <p className="text-gray-600 text-sm mb-1">{stat.title}</p>
                <p className="text-4xl font-semibold">{stat.value}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <Card className="border-none shadow-lg bg-gradient-to-r from-blue-50 to-purple-50">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-semibold mb-2">Ready to list a new property?</h3>
              <p className="text-gray-600">Add your property details and get it verified by our surveyors</p>
            </div>
            <Button
              onClick={() => navigateTo('add-property')}
              size="lg"
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 whitespace-nowrap"
            >
              <Plus className="w-5 h-5 mr-2" />
              List New Property
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Applications */}
      {landlordApplications.length > 0 && (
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
              {landlordApplications.slice(0, 3).map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => navigateTo('chat', { application: app })}
                >
                  <div className="flex-1">
                    <p className="font-medium">{app.tenantName}</p>
                    <p className="text-sm text-gray-600">{app.propertyAddress}</p>
                    <p className="text-sm text-gray-600">₹{app.proposedRent.toLocaleString()}/month</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      app.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      app.status === 'accepted' ? 'bg-green-100 text-green-800' :
                      app.status === 'negotiating' ? 'bg-blue-100 text-blue-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {app.status.toUpperCase()}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigateTo('chat', { application: app });
                      }}
                    >
                      <MessageSquare className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Properties Overview */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>My Properties</CardTitle>
            <button
              onClick={() => navigateTo('properties')}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              View All
            </button>
          </div>
        </CardHeader>
        <CardContent>
          {properties.length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500 mb-4">No properties listed yet</p>
              <Button
                onClick={() => navigateTo('add-property')}
                className="bg-gradient-to-r from-blue-500 to-purple-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                List Your First Property
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {properties.slice(0, 6).map((property) => (
                <div
                  key={property.id}
                  className="group cursor-pointer"
                  onClick={() => navigateTo('property-detail', { property })}
                >
                  <div className="aspect-video rounded-lg overflow-hidden mb-3 bg-gradient-to-br from-gray-200 to-gray-300 relative">
                    <img
                      src={property.image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400'}
                      alt={property.propertyType}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute top-2 right-2">
                      <StatusBadge status={property.status} />
                    </div>
                  </div>
                  <p className="font-medium mb-1">{property.propertyType}</p>
                  <p className="text-sm text-gray-600 mb-2">{property.area}</p>
                  <p className="text-lg font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    ₹{property.cost.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
