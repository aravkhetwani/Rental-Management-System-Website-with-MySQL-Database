import { useState } from 'react';
import { Property, User, RentalApplication, ChatMessage } from '../../App';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Star, MapPin, Home, Calendar } from 'lucide-react';
import StatusBadge from '../StatusBadge';
import ChatInterface from '../ChatInterface';
import { toast } from 'sonner@2.0.3';

interface PropertyManagementProps {
  property: Property;
  user: User;
}

export default function PropertyManagement({ property, user }: PropertyManagementProps) {
  const [selectedApplication, setSelectedApplication] = useState<RentalApplication | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      senderId: 'tenant1',
      senderName: 'Jane Smith',
      message: 'Hi, I am interested in this property. Is it still available?',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      type: 'text',
    },
    {
      id: '2',
      senderId: user.id,
      senderName: `${user.firstName} ${user.lastName}`,
      message: 'Yes, it is still available. Would you like to schedule a visit?',
      timestamp: new Date(Date.now() - 3000000).toISOString(),
      type: 'text',
    },
  ]);

  // Mock rental applications
  const [applications] = useState<RentalApplication[]>(
    property.status === 'verified'
      ? [
          {
            id: '1',
            tenantId: 'tenant1',
            tenantName: 'Jane Smith',
            propertyId: property.id,
            propertyAddress: `${property.street}, ${property.area}`,
            proposedRent: property.cost - 2000,
            applicationDate: new Date(Date.now() - 86400000).toISOString(),
            status: 'pending',
          },
          {
            id: '2',
            tenantId: 'tenant2',
            tenantName: 'Michael Johnson',
            propertyId: property.id,
            propertyAddress: `${property.street}, ${property.area}`,
            proposedRent: property.cost,
            applicationDate: new Date(Date.now() - 172800000).toISOString(),
            status: 'pending',
          },
        ]
      : []
  );

  const handleSendMessage = (message: string, type: 'text' | 'counterOffer', amount?: number) => {
    const newMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: user.id,
      senderName: `${user.firstName} ${user.lastName}`,
      message,
      timestamp: new Date().toISOString(),
      type,
      amount,
    };
    setChatMessages([...chatMessages, newMessage]);
  };

  const handleAcceptApplication = (application: RentalApplication) => {
    toast.success(`Application from ${application.tenantName} accepted!`);
  };

  return (
    <div className="space-y-6">
      {/* Property Header */}
      <Card>
        <div className="aspect-video bg-gray-200 rounded-t-lg overflow-hidden">
          <img
            src={property.image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800'}
            alt={property.propertyType}
            className="w-full h-full object-cover"
          />
        </div>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>{property.propertyType}</CardTitle>
              <div className="flex items-center gap-2 text-gray-600 mt-2">
                <MapPin className="w-4 h-4" />
                <p className="text-sm">
                  {property.floor}, {property.street}, {property.area}, {property.pinCode}
                </p>
              </div>
            </div>
            <StatusBadge status={property.status} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600">Size</p>
              <p className="text-lg">{property.size} sq ft</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Monthly Rent</p>
              <p className="text-lg">₹{property.cost.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Facilities</p>
              <p className="text-lg">{property.facilities.length}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Rooms</p>
              <p className="text-lg">{property.rooms.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Verification Status */}
      <Card>
        <CardHeader>
          <CardTitle>Verification Status</CardTitle>
        </CardHeader>
        <CardContent>
          {property.status === 'pending_survey' && (
            <div className="bg-yellow-50 p-4 rounded-lg">
              <p className="text-sm text-yellow-900">
                Awaiting Surveyor Assignment. Your property will be assigned to a surveyor shortly.
              </p>
            </div>
          )}

          {property.status === 'under_survey' && property.surveyorName && (
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-blue-900 mb-2">
                <strong>Surveyor Assigned:</strong> {property.surveyorName}
              </p>
              <p className="text-sm text-blue-900">
                Survey in progress. You will be notified once the verification is complete.
              </p>
            </div>
          )}

          {property.status === 'verified' && property.verificationStatus === 'approved' && (
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-900 mb-2">
                    <strong>Status:</strong> Verified & Approved
                  </p>
                  {property.surveyorName && (
                    <p className="text-sm text-green-900">
                      <strong>Surveyor:</strong> {property.surveyorName}
                    </p>
                  )}
                </div>
                {property.surveyorRating && (
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                    <span>{property.surveyorRating}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="details" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="applications">
            Applications
            {applications.length > 0 && (
              <Badge className="ml-2 bg-red-500">{applications.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="title">Title Deed</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-6">
          {/* Facilities */}
          <Card>
            <CardHeader>
              <CardTitle>Facilities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {property.facilities.map((facility) => (
                  <div key={facility.id} className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        facility.available ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                    />
                    <span>{facility.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Rooms */}
          <Card>
            <CardHeader>
              <CardTitle>Rooms</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {property.rooms.map((room, index) => (
                  <div key={room.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span>Room {index + 1}</span>
                    <div className="text-sm text-gray-600">
                      <span>{room.size} sq ft</span>
                      <span className="mx-2">•</span>
                      <span>Floor {room.floorNo}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="applications">
          {property.status !== 'verified' ? (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="text-gray-500">
                  Applications will appear once your property is verified.
                </p>
              </CardContent>
            </Card>
          ) : selectedApplication ? (
            <div>
              <Button
                variant="outline"
                onClick={() => setSelectedApplication(null)}
                className="mb-4"
              >
                ← Back to Applications
              </Button>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Application Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600">Tenant Name</p>
                      <p>{selectedApplication.tenantName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Proposed Rent</p>
                      <p className="text-xl">₹{selectedApplication.proposedRent.toLocaleString()}/month</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Application Date</p>
                      <p>
                        {new Date(selectedApplication.applicationDate).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Status</p>
                      <StatusBadge status={selectedApplication.status} type="application" />
                    </div>
                    <Button
                      onClick={() => handleAcceptApplication(selectedApplication)}
                      className="w-full"
                    >
                      Accept Application
                    </Button>
                  </CardContent>
                </Card>

                <ChatInterface
                  currentUserId={user.id}
                  currentUserName={`${user.firstName} ${user.lastName}`}
                  otherUserName={selectedApplication.tenantName}
                  propertyAddress={`${property.street}, ${property.area}`}
                  messages={chatMessages}
                  onSendMessage={handleSendMessage}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((application) => (
                <Card
                  key={application.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => setSelectedApplication(application)}
                >
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>{application.tenantName}</CardTitle>
                        <p className="text-sm text-gray-600 mt-1">
                          Applied on{' '}
                          {new Date(application.applicationDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                      <StatusBadge status={application.status} type="application" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm text-gray-600">Proposed Rent</p>
                        <p className="text-lg">₹{application.proposedRent.toLocaleString()}/month</p>
                      </div>
                      {application.proposedRent !== property.cost && (
                        <Badge variant="outline">
                          {application.proposedRent > property.cost ? '+' : ''}
                          {((application.proposedRent - property.cost) / property.cost * 100).toFixed(1)}%
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}

              {applications.length === 0 && (
                <Card>
                  <CardContent className="py-8 text-center">
                    <p className="text-gray-500">No applications yet</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="title">
          <Card>
            <CardHeader>
              <CardTitle>Title Deed Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {property.titleDeed ? (
                <>
                  <div>
                    <p className="text-sm text-gray-600">Deed Number</p>
                    <p>{property.titleDeed.deedNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Registration Date</p>
                    <p>
                      {new Date(property.titleDeed.registrationDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-gray-500">No title deed information available</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
