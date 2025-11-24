import { useState } from 'react';
import { Property, User } from '../../App';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Star, MapPin } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface PropertySurveyFormProps {
  property: Property;
  user: User;
  onSubmit: () => void;
}

export default function PropertySurveyForm({ property, user, onSubmit }: PropertySurveyFormProps) {
  const [verificationStatus, setVerificationStatus] = useState<'approved' | 'rejected' | ''>('');
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [notes, setNotes] = useState('');

  const handleSubmit = () => {
    if (!verificationStatus) {
      toast.error('Please select a verification status');
      return;
    }
    if (rating === 0) {
      toast.error('Please provide a rating');
      return;
    }

    toast.success('Survey submitted successfully!');
    onSubmit();
  };

  return (
    <div className="space-y-6">
      <h2>Property Survey</h2>

      {/* Property Details (Read-only) */}
      <Card>
        <div className="aspect-video bg-gray-200 rounded-t-lg overflow-hidden">
          <img
            src={property.image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800'}
            alt={property.propertyType}
            className="w-full h-full object-cover"
          />
        </div>
        <CardHeader>
          <CardTitle>{property.propertyType}</CardTitle>
          <div className="flex items-center gap-2 text-gray-600">
            <MapPin className="w-4 h-4" />
            <p className="text-sm">
              {property.floor}, {property.street}, {property.area}, {property.pinCode}
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600">Landlord</p>
              <p>{property.landlordName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Size</p>
              <p>{property.size} sq ft</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Monthly Rent</p>
              <p>₹{property.cost.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Rooms</p>
              <p>{property.rooms.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Property Facilities */}
      <Card>
        <CardHeader>
          <CardTitle>Facilities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {property.facilities.map((facility) => (
              <div key={facility.id} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <div
                  className={`w-3 h-3 rounded-full ${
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
              <div
                key={room.id}
                className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
              >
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

      {/* Survey Form */}
      <Card>
        <CardHeader>
          <CardTitle>Survey Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Verification Status */}
          <div>
            <Label htmlFor="verificationStatus">Verification Status</Label>
            <Select value={verificationStatus} onValueChange={(value: 'approved' | 'rejected') => setVerificationStatus(value)}>
              <SelectTrigger id="verificationStatus">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Rating */}
          <div>
            <Label>Property Rating</Label>
            <div className="flex items-center gap-2 mt-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= (hoveredRating || rating)
                        ? 'text-yellow-500 fill-yellow-500'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-lg">{rating > 0 ? `${rating} / 5` : 'Not rated'}</span>
            </div>
          </div>

          {/* Notes */}
          <div>
            <Label htmlFor="notes">Survey Notes (Private)</Label>
            <Textarea
              id="notes"
              placeholder="Enter your observations and notes about the property..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={6}
            />
            <p className="text-xs text-gray-500 mt-1">
              These notes are private and will not be visible to the landlord or tenants.
            </p>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-900">
              After submitting this survey, the property will be marked as{' '}
              {verificationStatus === 'approved' ? 'verified and listed' : 'rejected'} in the
              system. The landlord will be notified of the verification status.
            </p>
          </div>

          {/* Submit Button */}
          <Button onClick={handleSubmit} className="w-full" size="lg">
            Submit Survey
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
