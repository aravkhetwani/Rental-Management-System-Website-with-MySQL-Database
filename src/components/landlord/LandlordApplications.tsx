import { useState, useEffect } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { MessageSquare, Calendar, MapPin, User, DollarSign } from 'lucide-react';
import StatusBadge from '../StatusBadge';
import ApiService from '../../services/apiService';

export default function LandlordApplications() {
  const { currentUser, navigateTo } = useApp();
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      loadApplications();
    }
  }, [currentUser]);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const landlordId = parseInt(currentUser.id);
      const applicationsData = await ApiService.getLandlordApplications(landlordId);
      setApplications(applicationsData);
    } catch (error) {
      console.error('Failed to load applications:', error);
      // Fallback to mock data if API fails
      const mockApplications = [
        {
          id: '1',
          application_id: 1,
          tenant_id: 103,
          tenant_name: 'Neha Sharma',
          property_id: 101,
          property_address: '3rd Floor, MG Road, Bangalore Central',
          proposed_rent: 23000,
          application_date: new Date(Date.now() - 86400000).toISOString(),
          status: 'pending',
          landlord_id: parseInt(currentUser.id),
        },
        {
          id: '2',
          application_id: 2,
          tenant_id: 104,
          tenant_name: 'A B C',
          property_id: 103,
          property_address: '2nd Floor, Brigade Road, Central Bangalore',
          proposed_rent: 18000,
          application_date: new Date(Date.now() - 172800000).toISOString(),
          status: 'pending',
          landlord_id: parseInt(currentUser.id),
        },
      ];
      setApplications(mockApplications);
    } finally {
      setLoading(false);
    }
  };

  const handleViewApplication = (application: any) => {
    navigateTo('application-detail', { application });
  };

  const handleChat = (application: any) => {
    navigateTo('chat', { application });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold">Rental Applications</h2>
        <Badge variant="secondary" className="text-lg px-3 py-1">
          {applications.length} Applications
        </Badge>
      </div>

      <div className="space-y-4">
        {applications.map((application) => (
          <Card
            key={application.application_id || application.id}
            className="cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-l-blue-500"
          >
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-gray-500" />
                    <span className="font-semibold text-lg">{application.tenant_name}</span>
                    <StatusBadge status={application.status} type="application" />
                  </div>
                  
                  <div className="flex items-center gap-3 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm">{application.property_address}</span>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-green-600" />
                      <span className="font-semibold">₹{application.proposed_rent?.toLocaleString()}/month</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-600">
                        Applied on {new Date(application.application_date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleChat(application);
                    }}
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Chat
                  </Button>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewApplication(application);
                    }}
                    size="sm"
                  >
                    View Details
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {applications.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500">No rental applications yet</p>
              <p className="text-sm text-gray-400 mt-2">
                Applications will appear here when tenants apply for your properties
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}