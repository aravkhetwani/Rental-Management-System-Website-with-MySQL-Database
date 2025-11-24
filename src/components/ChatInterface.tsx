import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Send, DollarSign } from 'lucide-react';
import { ChatMessage } from '../App';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';

interface ChatInterfaceProps {
  currentUserId: string;
  currentUserName: string;
  otherUserName: string;
  propertyAddress?: string;
  messages: ChatMessage[];
  onSendMessage: (message: string, type: 'text' | 'counterOffer', amount?: number) => void;
}

export default function ChatInterface({
  currentUserId,
  currentUserName,
  otherUserName,
  propertyAddress,
  messages,
  onSendMessage,
}: ChatInterfaceProps) {
  const [newMessage, setNewMessage] = useState('');
  const [counterOfferAmount, setCounterOfferAmount] = useState('');
  const [isCounterOfferOpen, setIsCounterOfferOpen] = useState(false);

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      onSendMessage(newMessage, 'text');
      setNewMessage('');
    }
  };

  const handleSendCounterOffer = () => {
    if (counterOfferAmount) {
      onSendMessage(
        `Counter offer: ₹${counterOfferAmount}`,
        'counterOffer',
        parseFloat(counterOfferAmount)
      );
      setCounterOfferAmount('');
      setIsCounterOfferOpen(false);
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Card className="flex flex-col h-[600px]">
      <CardHeader>
        <CardTitle>Chat with {otherUserName}</CardTitle>
        {propertyAddress && (
          <p className="text-sm text-gray-600">Property: {propertyAddress}</p>
        )}
      </CardHeader>
      <CardContent className="flex-1 flex flex-col p-0">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center text-gray-500 mt-8">
              No messages yet. Start the conversation!
            </div>
          ) : (
            messages.map((message) => {
              const isCurrentUser = message.senderId === currentUserId;
              return (
                <div
                  key={message.id}
                  className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-2 max-w-[70%] ${isCurrentUser ? 'flex-row-reverse' : ''}`}>
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="text-xs">
                        {message.senderName[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      {message.type === 'counterOffer' ? (
                        <div
                          className={`p-3 rounded-lg border-2 ${
                            isCurrentUser
                              ? 'bg-blue-50 border-blue-200'
                              : 'bg-orange-50 border-orange-200'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <DollarSign className="w-4 h-4" />
                            <span>Counter Offer</span>
                          </div>
                          <p className="text-xl">₹{message.amount?.toLocaleString()}</p>
                        </div>
                      ) : (
                        <div
                          className={`p-3 rounded-lg ${
                            isCurrentUser
                              ? 'bg-blue-500 text-white'
                              : 'bg-gray-200 text-gray-900'
                          }`}
                        >
                          <p>{message.message}</p>
                        </div>
                      )}
                      <p className="text-xs text-gray-500 mt-1 px-1">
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
        <div className="border-t p-4">
          <div className="flex gap-2 mb-2">
            <Dialog open={isCounterOfferOpen} onOpenChange={setIsCounterOfferOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <DollarSign className="w-4 h-4 mr-1" />
                  Counter Offer
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Make Counter Offer</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="counterOffer">Amount (₹)</Label>
                    <Input
                      id="counterOffer"
                      type="number"
                      placeholder="Enter amount"
                      value={counterOfferAmount}
                      onChange={(e) => setCounterOfferAmount(e.target.value)}
                    />
                  </div>
                  <Button onClick={handleSendCounterOffer} className="w-full">
                    Send Counter Offer
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Type your message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            />
            <Button onClick={handleSendMessage}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
