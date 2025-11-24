import { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { ArrowLeft, Send, DollarSign, User, Home } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Label } from '../ui/label';
import { ChatMessage } from '../../types';

export default function ChatPage() {
  const { navigation, goBack, currentUser, chatMessages, addChatMessage } = useApp();
  const [newMessage, setNewMessage] = useState('');
  const [isCounterOfferOpen, setIsCounterOfferOpen] = useState(false);
  const [counterOfferAmount, setCounterOfferAmount] = useState('');

  const application = navigation.data?.application;

  if (!application) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <p className="text-gray-500">No application selected</p>
        <Button onClick={goBack} className="mt-4">Go Back</Button>
      </div>
    );
  }

  const messages = chatMessages[application.id] || [];
  const otherUserName = currentUser?.role === 'tenant' 
    ? application.landlordName 
    : application.tenantName;

  const handleSendMessage = () => {
    if (!newMessage.trim() || !currentUser) return;

    const message: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id,
      senderName: `${currentUser.firstName} ${currentUser.lastName}`,
      message: newMessage,
      timestamp: new Date().toISOString(),
      type: 'text',
    };

    addChatMessage(application.id, message);
    setNewMessage('');
  };

  const handleSendCounterOffer = () => {
    if (!counterOfferAmount || !currentUser) return;

    const message: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id,
      senderName: `${currentUser.firstName} ${currentUser.lastName}`,
      message: `Counter offer: ₹${counterOfferAmount}`,
      timestamp: new Date().toISOString(),
      type: 'counterOffer',
      amount: parseFloat(counterOfferAmount),
    };

    addChatMessage(application.id, message);
    setCounterOfferAmount('');
    setIsCounterOfferOpen(false);
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        onClick={goBack}
        className="hover:bg-white/70"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back
      </Button>

      {/* Application Info Card */}
      <Card className="border-none shadow-lg bg-gradient-to-r from-blue-50 to-purple-50">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div className="flex items-start gap-3">
              <Home className="w-6 h-6 text-blue-600 mt-1" />
              <div>
                <h3 className="font-medium text-lg">{application.propertyAddress}</h3>
                <p className="text-sm text-gray-600">
                  Application ID: {application.id}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div>
                <p className="text-sm text-gray-600">Proposed Rent</p>
                <p className="text-2xl font-semibold text-blue-600">
                  ₹{application.proposedRent.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <p className="text-lg font-medium capitalize">{application.status}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chat Interface */}
      <Card className="border-none shadow-xl flex flex-col h-[600px]">
        <CardHeader className="border-b">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                {otherUserName[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-xl">Chat with {otherUserName}</CardTitle>
              <p className="text-sm text-gray-500">{application.propertyAddress}</p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-0">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
                <User className="w-16 h-16 mb-4 text-gray-300" />
                <p>No messages yet</p>
                <p className="text-sm mt-2">Start the conversation!</p>
              </div>
            ) : (
              messages.map((message) => {
                const isCurrentUser = message.senderId === currentUser?.id;
                return (
                  <div
                    key={message.id}
                    className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex gap-3 max-w-[70%] ${isCurrentUser ? 'flex-row-reverse' : ''}`}>
                      <Avatar className="w-10 h-10 flex-shrink-0">
                        <AvatarFallback className={`text-sm ${
                          isCurrentUser 
                            ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white'
                            : 'bg-gray-200 text-gray-700'
                        }`}>
                          {message.senderName[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        {message.type === 'counterOffer' ? (
                          <div
                            className={`p-4 rounded-xl border-2 ${
                              isCurrentUser
                                ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-300'
                                : 'bg-gradient-to-br from-orange-50 to-orange-100 border-orange-300'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <DollarSign className={`w-5 h-5 ${isCurrentUser ? 'text-blue-600' : 'text-orange-600'}`} />
                              <span className="font-medium">Counter Offer</span>
                            </div>
                            <p className="text-2xl font-semibold">₹{message.amount?.toLocaleString()}</p>
                          </div>
                        ) : (
                          <div
                            className={`p-4 rounded-2xl ${
                              isCurrentUser
                                ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white'
                                : 'bg-white border border-gray-200 text-gray-900 shadow-sm'
                            }`}
                          >
                            <p>{message.message}</p>
                          </div>
                        )}
                        <p className={`text-xs text-gray-500 mt-1 px-2 ${isCurrentUser ? 'text-right' : 'text-left'}`}>
                          {formatTime(message.timestamp)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Input area */}
          <div className="border-t p-4 bg-gray-50">
            <div className="flex gap-2 mb-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCounterOfferOpen(true)}
                className="border-blue-200 text-blue-600 hover:bg-blue-50"
              >
                <DollarSign className="w-4 h-4 mr-1" />
                Counter Offer
              </Button>
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Type your message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1"
              />
              <Button 
                onClick={handleSendMessage}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Counter Offer Dialog */}
      <Dialog open={isCounterOfferOpen} onOpenChange={setIsCounterOfferOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Make Counter Offer</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Current Proposed Rent</p>
              <p className="text-2xl font-semibold">₹{application.proposedRent.toLocaleString()}</p>
            </div>
            <div>
              <Label htmlFor="counterOffer">Counter Offer Amount (₹)</Label>
              <Input
                id="counterOffer"
                type="number"
                placeholder="Enter amount"
                value={counterOfferAmount}
                onChange={(e) => setCounterOfferAmount(e.target.value)}
                className="mt-1"
              />
            </div>
            <Button 
              onClick={handleSendCounterOffer} 
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600"
            >
              Send Counter Offer
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
