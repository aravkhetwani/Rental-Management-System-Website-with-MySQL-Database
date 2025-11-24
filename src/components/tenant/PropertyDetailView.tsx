import { useState } from 'react'; 
import { Property, User } from '../../App';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { MapPin, Star, Home, DollarSign } from 'lucide-react';
import StatusBadge from '../StatusBadge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { toast } from 'sonner';
import ApiService from '../../services/apiService';

interface PropertyDetailViewProps {
  property: Property;
  user: User;
}

export default function PropertyDetailView({ property, user }: PropertyDetailViewProps) {
  const [isApplicationOpen, setIsApplicationOpen] = useState(false);
  const [proposedRent, setProposedRent] = useState(property.cost.toString());
  const [loading, setLoading] = useState(false);

  const handleSubmitApplication = async () => {
    try {
      setLoading(true);
      await ApiService.applyForProperty(
        parseInt(property.id),
        parseInt(user.id),
        parseInt(proposedRent)
      );
      toast.success('Application submitted successfully!');
      setIsApplicationOpen(false);
    } catch (error) {
      console.error('Failed to submit application:', error);
      toast.error('Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Transform database property to your Property interface
  const transformProperty = (dbProperty: any): Property => ({
    id: dbProperty.Property_ID.toString(),
    propertyType: dbProperty.Size || 'Property',
    cost: dbProperty.Cost,
    size: dbProperty.Size || 'N/A',
    location: dbProperty.Location,
    floor: dbProperty.Floor?.toString() || '',
    street: dbProperty.Street || '',
    area: dbProperty.Area || '',
    pinCode: dbProperty.PIN_Code || '',
    status: dbProperty.Verification_Status === 'Verified' ? 'verified' : 'pending',
    landlordName: `${dbProperty.First_Name} ${dbProperty.Last_Name}` || 'Unknown Landlord',
    surveyorRating: dbProperty.Property_Rating,
    verificationStatus: dbProperty.Verification_Status === 'Verified' ? 'approved' : 'pending',
    facilities: [], // You'll need to fetch facilities separately
    rooms: [], // You'll need to fetch rooms separately
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800'
  });

  const displayProperty = transformProperty(property);

  return (
    <div className="space-y-6">
      {/* Property Header */}
      <Card>
        <div className="aspect-video bg-gray-200 rounded-t-lg overflow-hidden">
          <img
            src={displayProperty.image}
            alt={displayProperty.propertyType}
            className="w-full h-full object-cover"
          />
        </div>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-3xl">{displayProperty.propertyType}</CardTitle>
              <div className="flex items-center gap-2 text-gray-600 mt-2">
                <MapPin className="w-5 h-5" />
                <p>
                  {displayProperty.floor && `${displayProperty.floor}, `}
                  {displayProperty.street && `${displayProperty.street}, `}
                  {displayProperty.area}, {displayProperty.pinCode}
                </p>
              </div>
            </div>
            <StatusBadge status={displayProperty.status} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-sm text-gray-600 mb-1">Monthly Rent</p>
              <p className="text-2xl">₹{displayProperty.cost.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Size</p>
              <p className="text-2xl">{displayProperty.size}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Facilities</p>
              <p className="text-2xl">{displayProperty.facilities.length}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Rooms</p>
              <p className="text-2xl">{displayProperty.rooms.length}</p>
            </div>
          </div>

          <div className="mt-6">
            <Dialog open={isApplicationOpen} onOpenChange={setIsApplicationOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="w-full md:w-auto">
                  <Home className="w-4 h-4 mr-2" />
                  Apply for Rent
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Apply for Rental</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Property</p>
                    <p>
                      {displayProperty.propertyType} - {displayProperty.area}
                    </p>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Landlord</p>
                    <p>{displayProperty.landlordName}</p>
                  </div>

                  <div>
                    <Label htmlFor="proposedRent">Proposed Monthly Rent (₹)</Label>
                    <Input
                      id="proposedRent"
                      type="number"
                      value={proposedRent}
                      onChange={(e) => setProposedRent(e.target.value)}
                      disabled={loading}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Listed rent: ₹{displayProperty.cost.toLocaleString()}
                    </p>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-blue-900">
                      After submitting, you'll be able to chat with the landlord to discuss terms
                      and negotiate the final rent amount.
                    </p>
                  </div>

                  <Button 
                    onClick={handleSubmitApplication} 
                    className="w-full"
                    disabled={loading}
                  >
                    {loading ? 'Submitting...' : 'Submit Application & Start Chat'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Landlord Info */}
      <Card>
        <CardHeader>
          <CardTitle>Landlord Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Name</span>
              <span>{displayProperty.landlordName}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Surveyor Rating */}
      {displayProperty.surveyorRating && (
        <Card>
          <CardHeader>
            <CardTitle>Surveyor Verification</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Verification Status</span>
                <StatusBadge status={displayProperty.verificationStatus || 'approved'} type="verification" />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Property Rating</span>
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                  <span className="text-lg">{displayProperty.surveyorRating}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Facilities */}
      {displayProperty.facilities.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Facilities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {displayProperty.facilities.map((facility) => (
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
      )}

      {/* Rooms */}
      {displayProperty.rooms.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Rooms</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {displayProperty.rooms.map((room, index) => (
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
      )}
    </div>
  );
}