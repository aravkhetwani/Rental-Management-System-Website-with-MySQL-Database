import { useState } from 'react';
import { Contract, User, ChatMessage } from '../../App';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import StatusBadge from '../StatusBadge';
import ChatInterface from '../ChatInterface';
import { Calendar, DollarSign, User as UserIcon, MessageSquare } from 'lucide-react';

interface ContractManagementProps {
  contract: Contract;
  user: User;
}

export default function ContractManagement({ contract, user }: ContractManagementProps) {
  const [activeChat, setActiveChat] = useState<'tenant' | 'landlord' | null>(null);
  const [tenantMessages, setTenantMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      senderId: contract.tenantId,
      senderName: contract.tenantName,
      message: 'Hi, I have a question about the maintenance fee.',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      type: 'text',
    },
    {
      id: '2',
      senderId: user.id,
      senderName: `${user.firstName} ${user.lastName}`,
      message: 'Sure, I can help you with that. What would you like to know?',
      timestamp: new Date(Date.now() - 3000000).toISOString(),
      type: 'text',
    },
  ]);

  const [landlordMessages, setLandlordMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      senderId: contract.landlordId,
      senderName: contract.landlordName,
      message: 'Is the rent payment for this month received?',
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      type: 'text',
    },
    {
      id: '2',
      senderId: user.id,
      senderName: `${user.firstName} ${user.lastName}`,
      message: 'Yes, the payment was received on time.',
      timestamp: new Date(Date.now() - 6000000).toISOString(),
      type: 'text',
    },
  ]);

  // Mock payment history
  const payments = [
    {
      id: '1',
      date: '2024-11-01',
      amount: contract.rentAmount,
      status: 'paid',
      method: 'Bank Transfer',
    },
    {
      id: '2',
      date: '2024-10-01',
      amount: contract.rentAmount,
      status: 'paid',
      method: 'Bank Transfer',
    },
  ];

  const handleSendMessageToTenant = (message: string, type: 'text' | 'counterOffer', amount?: number) => {
    const newMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: user.id,
      senderName: `${user.firstName} ${user.lastName}`,
      message,
      timestamp: new Date().toISOString(),
      type,
      amount,
    };
    setTenantMessages([...tenantMessages, newMessage]);
  };

  const handleSendMessageToLandlord = (message: string, type: 'text' | 'counterOffer', amount?: number) => {
    const newMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: user.id,
      senderName: `${user.firstName} ${user.lastName}`,
      message,
      timestamp: new Date().toISOString(),
      type,
      amount,
    };
    setLandlordMessages([...landlordMessages, newMessage]);
  };

  if (activeChat) {
    return (
      <div>
        <Button variant="outline" onClick={() => setActiveChat(null)} className="mb-4">
          ← Back to Contract
        </Button>
        <ChatInterface
          currentUserId={user.id}
          currentUserName={`${user.firstName} ${user.lastName}`}
          otherUserName={activeChat === 'tenant' ? contract.tenantName : contract.landlordName}
          propertyAddress={contract.propertyAddress}
          messages={activeChat === 'tenant' ? tenantMessages : landlordMessages}
          onSendMessage={
            activeChat === 'tenant' ? handleSendMessageToTenant : handleSendMessageToLandlord
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>Contract {contract.id}</CardTitle>
              <p className="text-sm text-gray-600 mt-1">{contract.propertyAddress}</p>
            </div>
            <StatusBadge status={contract.status} type="contract" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-sm text-gray-600 mb-1">Monthly Rent</p>
              <p className="text-2xl">₹{contract.rentAmount.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Security Deposit</p>
              <p className="text-2xl">₹{contract.deposit.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Start Date</p>
              <p className="text-lg">
                {new Date(contract.startDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">End Date</p>
              <p className="text-lg">
                {new Date(contract.endDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="details" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="details">Contract Details</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="communication">Communication</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Tenant Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="w-5 h-5" />
                  Tenant Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Name</span>
                    <span>{contract.tenantName}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Landlord Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="w-5 h-5" />
                  Landlord Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Name</span>
                    <span>{contract.landlordName}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Property Details */}
          <Card>
            <CardHeader>
              <CardTitle>Property Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Address</span>
                  <span>{contract.propertyAddress}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {payments.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className="bg-green-100 p-2 rounded-lg">
                        <DollarSign className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <p>₹{payment.amount.toLocaleString()}</p>
                        <p className="text-sm text-gray-600">{payment.method}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm">
                        {new Date(payment.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                      <StatusBadge status={payment.status} />
                    </div>
                  </div>
                ))}

                {payments.length === 0 && (
                  <div className="py-8 text-center text-gray-500">No payment history yet</div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="communication">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Tenant Communication */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Tenant Communication
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-blue-900 mb-2">
                      Last message from {contract.tenantName}:
                    </p>
                    <p className="text-sm">
                      {tenantMessages[tenantMessages.length - 1]?.message || 'No messages yet'}
                    </p>
                    <p className="text-xs text-blue-600 mt-2">
                      {tenantMessages[tenantMessages.length - 1]?.timestamp &&
                        new Date(
                          tenantMessages[tenantMessages.length - 1].timestamp
                        ).toLocaleString()}
                    </p>
                  </div>
                  <Button onClick={() => setActiveChat('tenant')} className="w-full">
                    Open Chat with Tenant
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Landlord Communication */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Landlord Communication
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="bg-green-50 p-4 rounded-lg">
                    <p className="text-sm text-green-900 mb-2">
                      Last message from {contract.landlordName}:
                    </p>
                    <p className="text-sm">
                      {landlordMessages[landlordMessages.length - 1]?.message || 'No messages yet'}
                    </p>
                    <p className="text-xs text-green-600 mt-2">
                      {landlordMessages[landlordMessages.length - 1]?.timestamp &&
                        new Date(
                          landlordMessages[landlordMessages.length - 1].timestamp
                        ).toLocaleString()}
                    </p>
                  </div>
                  <Button onClick={() => setActiveChat('landlord')} className="w-full">
                    Open Chat with Landlord
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Issues & Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500">No issues reported for this contract.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
