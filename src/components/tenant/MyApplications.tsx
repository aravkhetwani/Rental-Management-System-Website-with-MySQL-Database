import { useState, useEffect } from 'react';
import { User, RentalApplication, ChatMessage } from '../../App';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import StatusBadge from '../StatusBadge';
import ChatInterface from '../ChatInterface';
import ApiService from '../../services/apiService';

interface MyApplicationsProps {
  user: User;
}

export default function MyApplications({ user }: MyApplicationsProps) {
  const [selectedApplication, setSelectedApplication] = useState<RentalApplication | null>(null);
  const [applications, setApplications] = useState<RentalApplication[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadApplications();
  }, [user]);

  const loadApplications = async () => {
    try {
      setLoading(true);
      // For now using mock data until applications API is created
      const mockApplications: RentalApplication[] = [
        {
          id: '1',
          tenantId: user.id,
          tenantName: `${user.firstName} ${user.lastName}`,
          propertyId: '1',
          propertyAddress: '3rd Floor, MG Road, Bangalore Central',
          proposedRent: 23000,
          applicationDate: new Date(Date.now() - 86400000).toISOString(),
          status: 'pending',
        },
        {
          id: '2',
          tenantId: user.id,
          tenantName: `${user.firstName} ${user.lastName}`,
          propertyId: '3',
          propertyAddress: '2nd Floor, Brigade Road, Central Bangalore',
          proposedRent: 18000,
          applicationDate: new Date(Date.now() - 172800000).toISOString(),
          status: 'accepted',
        },
      ];
      setApplications(mockApplications);
    } catch (error) {
      console.error('Failed to load applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadChatMessages = async (propertyId: string) => {
    try {
      // For now using mock data until chat API is created
      const mockMessages: ChatMessage[] = [
        {
          id: '1',
          senderId: user.id,
          senderName: `${user.firstName} ${user.lastName}`,
          message: 'Hi, I am interested in this property. Is it still available?',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          type: 'text',
        },
        {
          id: '2',
          senderId: 'landlord1',
          senderName: 'John Doe',
          message: 'Yes, it is still available. Would you like to schedule a visit?',
          timestamp: new Date(Date.now() - 3000000).toISOString(),
          type: 'text',
        },
        {
          id: '3',
          senderId: 'landlord1',
          senderName: 'John Doe',
          message: 'Counter offer: ₹24000',
          timestamp: new Date(Date.now() - 2400000).toISOString(),
          type: 'counterOffer',
          amount: 24000,
        },
      ];
      setChatMessages(mockMessages);
    } catch (error) {
      console.error('Failed to load chat messages:', error);
    }
  };

  const handleApplicationClick = (application: RentalApplication) => {
    setSelectedApplication(application);
    loadChatMessages(application.propertyId);
  };

  const handleSendMessage = async (message: string, type: 'text' | 'counterOffer', amount?: number) => {
    try {
      if (!selectedApplication) return;

      // Send message via API
      await ApiService.sendMessage({
        property_id: parseInt(selectedApplication.propertyId),
        sender_id: parseInt(user.id),
        sender_type: 'tenant',
        message: message,
        message_type: type,
        offer_amount: amount
      });

      // Add to local state
      const newMessage: ChatMessage = {
        id: Math.random().toString(36).substr(2, 9),
        senderId: user.id,
        senderName: `${user.firstName} ${user.lastName}`,
        message,
        timestamp: new Date().toISOString(),
        type,
        amount,
      };
      setChatMessages(prev => [...prev, newMessage]);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleApplyForProperty = async (propertyId: string, proposedRent: number) => {
    try {
      await ApiService.applyForProperty(
        parseInt(propertyId),
        parseInt(user.id),
        proposedRent
      );
      // Refresh applications list
      loadApplications();
    } catch (error) {
      console.error('Failed to apply for property:', error);
    }
  };

  if (selectedApplication) {
    return (
      <div>
        <Button variant="outline" onClick={() => setSelectedApplication(null)} className="mb-4">
          ← Back to Applications
        </Button>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Application Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Property Address</p>
                <p>{selectedApplication.propertyAddress}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Your Proposed Rent</p>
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
              {selectedApplication.status === 'accepted' && (
                <div className="bg-green-50 p-4 rounded-lg">
                  <p className="text-sm text-green-900">
                    Your application has been accepted! A relationship manager will be assigned to
                    help you complete the contract.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <ChatInterface
            currentUserId={user.id}
            currentUserName={`${user.firstName} ${user.lastName}`}
            otherUserName="John Doe"
            propertyAddress={selectedApplication.propertyAddress}
            messages={chatMessages}
            onSendMessage={handleSendMessage}
          />
        </div>
      </div>
    );
  }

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
      <h2>My Applications</h2>

      <div className="space-y-4">
        {applications.map((application) => (
          <Card
            key={application.id}
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => handleApplicationClick(application)}
          >
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{application.propertyAddress}</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">
                    Applied on{' '}
                    {new Date(application.applicationDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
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
                  <p className="text-xl">₹{application.proposedRent.toLocaleString()}/month</p>
                </div>
                <Button variant="outline" size="sm">
                  View Details
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {applications.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500">No applications yet</p>
              <Button 
                variant="outline" 
                className="mt-4"
                // You can add navigation to properties page here
              >
                Browse Properties
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}