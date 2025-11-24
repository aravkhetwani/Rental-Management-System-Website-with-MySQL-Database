import { useApp } from '../../contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { MessageSquare, MapPin, DollarSign, Calendar, User } from 'lucide-react';
import StatusBadge from '../StatusBadge';

export default function ApplicationsPage() {
  const { currentUser, applications, navigateTo } = useApp();

  const userApplications = currentUser?.role === 'tenant'
    ? applications.filter(app => app.tenantId === currentUser.id)
    : applications.filter(app => app.landlordId === currentUser?.id);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'accepted':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'negotiating':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          {currentUser?.role === 'tenant' ? 'My Applications' : 'Rental Applications'}
        </h1>
        <p className="text-gray-600 mt-1">
          {userApplications.length} {userApplications.length === 1 ? 'application' : 'applications'}
        </p>
      </div>

      {userApplications.length === 0 ? (
        <Card className="border-none shadow-lg">
          <CardContent className="py-12 text-center">
            <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500 text-lg">No applications yet</p>
            <p className="text-sm text-gray-400 mt-2">
              {currentUser?.role === 'tenant' 
                ? 'Browse properties and apply to get started'
                : 'Applications from tenants will appear here'}
            </p>
            {currentUser?.role === 'tenant' && (
              <Button
                onClick={() => navigateTo('properties')}
                className="mt-4 bg-gradient-to-r from-blue-500 to-purple-600"
              >
                Browse Properties
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {userApplications.map((application) => (
            <Card
              key={application.id}
              className="border-none shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
              onClick={() => navigateTo('chat', { application })}
            >
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-xl mb-2">
                      {application.propertyAddress}
                    </CardTitle>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        <span>
                          {currentUser?.role === 'tenant' 
                            ? application.landlordName 
                            : application.tenantName}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(application.applicationDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <Badge className={getStatusColor(application.status)}>
                    {application.status.toUpperCase()}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-blue-600" />
                    <span className="text-sm text-gray-600">Proposed Rent:</span>
                    <span className="text-xl font-semibold">₹{application.proposedRent.toLocaleString()}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigateTo('chat', { application });
                    }}
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Open Chat
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
