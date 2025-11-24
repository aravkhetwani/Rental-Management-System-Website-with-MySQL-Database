import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Star, ArrowLeft, MapPin, Home, User } from 'lucide-react';
import { toast } from 'sonner';

interface PropertyVerificationFormProps {
  property: any;
  currentUser: any;
  onVerificationComplete: () => void;
}

export default function PropertyVerificationForm({ 
  property, 
  currentUser, 
  onVerificationComplete 
}: PropertyVerificationFormProps) {
  const [verificationStatus, setVerificationStatus] = useState<'Verified' | 'Rejected'>('Verified');
  const [rating, setRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);

    try {
      console.log('🔄 Submitting verification for property:', property.Property_ID);
      
      const response = await fetch(`http://localhost:5000/api/properties/${property.Property_ID}/verify`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          verification_status: verificationStatus,
          rating: rating,
          surveyor_id: currentUser.surveyorId
        })
      });

      const result = await response.json();
      console.log('📨 Verification response:', result);
      
      if (response.ok && result.success) {
        toast.success(result.message || 'Property verified successfully!');
        onVerificationComplete();
      } else {
        throw new Error(result.error || 'Failed to verify property');
      }

    } catch (error: any) {
      console.error('❌ Verification error:', error);
      toast.error(error.message || 'Failed to verify property');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button
        variant="ghost"
        onClick={onVerificationComplete}
        className="hover:bg-gray-100"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Dashboard
      </Button>

      {/* Property Details */}
      <Card className="border shadow-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Property Verification</CardTitle>
          <p className="text-gray-600">Verify property details and status</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Property Info */}
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <div className="flex items-start gap-3">
                <Home className="w-6 h-6 text-blue-600 mt-1" />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-blue-900">
                    {property.Property_Type || 'Property'} - ID: {property.Property_ID}
                  </h3>
                  <div className="flex items-center gap-2 text-blue-700 mt-1">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm">
                      {property.Street}, {property.Area}, {property.Location}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Property Details */}
              <div className="grid grid-cols-2 gap-4 mt-3 text-sm">
                <div>
                  <p className="text-blue-600">Size</p>
                  <p className="font-medium">{property.Size} sq ft</p>
                </div>
                <div>
                  <p className="text-blue-600">Monthly Rent</p>
                  <p className="font-medium">₹{property.Cost?.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-blue-600">Floor</p>
                  <p className="font-medium">{property.Floor}</p>
                </div>
                <div>
                  <p className="text-blue-600">PIN Code</p>
                  <p className="font-medium">{property.PIN_Code}</p>
                </div>
              </div>

              {/* Landlord Info */}
              <div className="mt-3 p-3 bg-white rounded border">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-600" />
                  <div>
                    <p className="font-medium text-sm">
                      {property.Landlord_First} {property.Landlord_Last}
                    </p>
                    <p className="text-xs text-gray-600">Property Owner</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Verification Form */}
            <div className="space-y-4">
              {/* Status Selection */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Verification Status *
                </label>
                <Select 
                  value={verificationStatus} 
                  onValueChange={(value: 'Verified' | 'Rejected') => setVerificationStatus(value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Verified">✅ Approve & Verify Property</SelectItem>
                    <SelectItem value="Rejected">❌ Reject Property</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Rating (only for approval) */}
              {verificationStatus === 'Verified' && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Property Rating *
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-8 h-8 ${
                            star <= rating
                              ? 'text-yellow-500 fill-yellow-500'
                              : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-lg font-medium">
                      {rating > 0 ? `${rating} / 5` : 'Select rating'}
                    </span>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <Button 
                onClick={handleSubmit}
                disabled={isSubmitting || (verificationStatus === 'Verified' && rating === 0)}
                className={`w-full text-lg py-3 ${
                  verificationStatus === 'Verified' 
                    ? 'bg-green-600 hover:bg-green-700' 
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Submitting...
                  </>
                ) : verificationStatus === 'Verified' ? (
                  '✅ Approve Property'
                ) : (
                  '❌ Reject Property'
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}