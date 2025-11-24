import { useState, useEffect } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { 
  ArrowLeft, MapPin, Star, Home, DollarSign, Maximize, Bed, 
  Check, Calendar, FileText, User, Shield
} from 'lucide-react';
import StatusBadge from '../StatusBadge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { toast } from 'sonner';
import ApiService from '../../services/apiService';

export default function PropertyDetailPage() {
  const { navigation, goBack, addApplication, currentUser, navigateTo } = useApp();
  const [propertyDetails, setPropertyDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [renting, setRenting] = useState(false);

  const property = navigation.data?.property;

  useEffect(() => {
    if (property) {
      loadPropertyDetails();
    }
  }, [property]);

  const loadPropertyDetails = async () => {
    try {
      setLoading(true);
      // Use the property data directly since we already have it
      const enhancedProperty = await enhancePropertyData(property);
      setPropertyDetails(enhancedProperty);
    } catch (error) {
      console.error('Failed to load property details:', error);
      const enhancedProperty = await enhancePropertyData(property);
      setPropertyDetails(enhancedProperty);
    } finally {
      setLoading(false);
    }
  };

  // Enhance property data with rooms and facilities
  const enhancePropertyData = async (baseProperty: any) => {
    const rooms = generateMockRooms(baseProperty);
    const facilities = generateMockFacilities(baseProperty);

    return {
      ...baseProperty,
      rooms,
      facilities,
      amenities: facilities.filter((f: any) => f.type === 'amenity'),
      landlordName: getLandlordName(baseProperty),
    };
  };

  const getLandlordName = (property: any) => {
    if (property.landlordName) return property.landlordName;
    if (property.Landlord_First && property.Landlord_Last) {
      return `${property.Landlord_First} ${property.Landlord_Last}`;
    }
    if (property.First_Name && property.Last_Name) {
      return `${property.First_Name} ${property.Last_Name}`;
    }
    return 'Unknown Landlord';
  };

  const generateMockRooms = (property: any) => {
    const roomTypes = ['Bedroom', 'Living Room', 'Kitchen', 'Bathroom'];
    const sizes = [120, 150, 100, 80, 200];
    
    return roomTypes.map((type, index) => ({
      id: `room-${index + 1}`,
      type: type,
      size: sizes[index] || 100,
      floorNo: property.Floor || 1,
    }));
  };

  const generateMockFacilities = (property: any) => {
    const commonFacilities = [
      { id: 'fac-1', name: 'WiFi', available: true, type: 'amenity' },
      { id: 'fac-2', name: 'Parking', available: true, type: 'facility' },
      { id: 'fac-3', name: 'Security', available: true, type: 'facility' },
      { id: 'fac-4', name: 'Water Supply', available: true, type: 'utility' },
      { id: 'fac-5', name: 'Power Backup', available: true, type: 'utility' },
      { id: 'fac-6', name: 'Lift', available: property.Floor > 1, type: 'facility' },
      { id: 'fac-7', name: 'Furnished', available: true, type: 'amenity' },
      { id: 'fac-8', name: 'Modular Kitchen', available: true, type: 'amenity' },
    ];

    return commonFacilities;
  };

  // Transform API property data
  const transformProperty = (apiProperty: any) => {
    if (!apiProperty) return null;
    
    const transformed = {
      id: apiProperty.Property_ID || apiProperty.id,
      Property_ID: apiProperty.Property_ID,
      landlordId: apiProperty.Landlord_ID,
      landlordName: getLandlordName(apiProperty),
      propertyType: apiProperty.Property_Type || apiProperty.propertyType || 'Property',
      size: apiProperty.Size || apiProperty.size,
      floor: apiProperty.Floor || apiProperty.floor,
      street: apiProperty.Street || apiProperty.street,
      area: apiProperty.Area || apiProperty.area,
      pinCode: apiProperty.PIN_Code || apiProperty.pinCode,
      cost: apiProperty.Cost || apiProperty.cost,
      status: apiProperty.Verification_Status || apiProperty.status,
      verificationStatus: apiProperty.Verification_Status,
      surveyorRating: apiProperty.Property_Rating || apiProperty.surveyorRating,
      surveyorName: apiProperty.surveyorName,
      description: apiProperty.description || `A beautiful ${apiProperty.Property_Type || 'property'} located in ${apiProperty.Area || apiProperty.Location}.`,
      availableFrom: apiProperty.available_from || apiProperty.availableFrom,
      deposit: apiProperty.deposit || apiProperty.security_deposit || Math.round((apiProperty.Cost || 10000) * 2),
      facilities: apiProperty.facilities || [],
      rooms: apiProperty.rooms || [],
      amenities: apiProperty.amenities || [],
      images: apiProperty.images || [
        'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
        'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800',
        'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800',
        'https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?w=800'
      ]
    };

    return transformed;
  };

  const transformedProperty = transformProperty(propertyDetails || property);

  const handleRentProperty = async () => {
    if (!currentUser || !transformedProperty) return;
    
    try {
      setRenting(true);
      console.log('Attempting to rent property:', {
        propertyId: transformedProperty.id,
        tenantId: currentUser.id
      });
      
      await ApiService.rentProperty(transformedProperty.id, parseInt(currentUser.id));
      toast.success('Property rented successfully!');
      
      // Update the property status locally
      if (propertyDetails) {
        setPropertyDetails({
          ...propertyDetails,
          Verification_Status: 'Rented'
        });
      }
      
      // Navigate to contracts page
      setTimeout(() => {
        navigateTo('contracts');
      }, 1500);
    } catch (error: any) {
      console.error('Failed to rent property:', error);
      
      // Show more detailed error message
      if (error.message?.includes('Failed to rent property')) {
        toast.error('Backend error: Could not update property status. Please check if the backend endpoint is working.');
      } else {
        toast.error('Failed to rent property. Please try again.');
      }
    } finally {
      setRenting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="mt-4 text-gray-600">Loading property details...</p>
      </div>
    );
  }

  if (!transformedProperty) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-96">
        <p className="text-gray-500">Property not found</p>
        <Button onClick={goBack} className="mt-4">Go Back</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button
        variant="ghost"
        onClick={goBack}
        className="hover:bg-white/70"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back
      </Button>

      {/* Property Header with Images */}
      <Card className="border-none shadow-xl overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
          {/* Main Image */}
          <div className="aspect-video md:aspect-square rounded-lg overflow-hidden">
            <img
              src={transformedProperty.images[0]}
              alt={transformedProperty.propertyType}
              className="w-full h-full object-cover"
            />
          </div>
          
          {/* Additional Images */}
          <div className="grid grid-cols-2 gap-4">
            {transformedProperty.images.slice(1, 5).map((img: string, idx: number) => (
              <div key={idx} className="aspect-square rounded-lg overflow-hidden">
                <img
                  src={img}
                  alt={`${transformedProperty.propertyType} ${idx + 2}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between items-start gap-4">
            <div className="flex-1">
              <div className="flex items-start gap-3">
                <div>
                  <CardTitle className="text-4xl mb-2">{transformedProperty.propertyType}</CardTitle>
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="w-5 h-5" />
                    <p className="text-lg">
                      {transformedProperty.floor && `${transformedProperty.floor}, `}
                      {transformedProperty.street && `${transformedProperty.street}, `}
                      {transformedProperty.area}, {transformedProperty.pinCode}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <StatusBadge status={transformedProperty.status} />
              {transformedProperty.surveyorRating && (
                <div className="flex items-center gap-2 bg-yellow-50 px-3 py-2 rounded-lg">
                  <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                  <span className="font-medium">{transformedProperty.surveyorRating}</span>
                  <span className="text-sm text-gray-600">Rating</span>
                </div>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {/* Key Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl">
              <div className="flex items-center gap-2 text-blue-600 mb-2">
                <DollarSign className="w-5 h-5" />
                <span className="text-sm">Monthly Rent</span>
              </div>
              <p className="text-2xl font-semibold">₹{transformedProperty.cost?.toLocaleString()}</p>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl">
              <div className="flex items-center gap-2 text-purple-600 mb-2">
                <Maximize className="w-5 h-5" />
                <span className="text-sm">Size</span>
              </div>
              <p className="text-2xl font-semibold">{transformedProperty.size} sq ft</p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl">
              <div className="flex items-center gap-2 text-green-600 mb-2">
                <Bed className="w-5 h-5" />
                <span className="text-sm">Rooms</span>
              </div>
              <p className="text-2xl font-semibold">{transformedProperty.rooms?.length || 0}</p>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-xl">
              <div className="flex items-center gap-2 text-orange-600 mb-2">
                <Home className="w-5 h-5" />
                <span className="text-sm">Facilities</span>
              </div>
              <p className="text-2xl font-semibold">{transformedProperty.facilities?.length || 0}</p>
            </div>
          </div>

          {/* Description */}
          {transformedProperty.description && (
            <div className="mb-6">
              <h3 className="text-xl mb-3">Description</h3>
              <p className="text-gray-700 leading-relaxed">{transformedProperty.description}</p>
            </div>
          )}

          {/* RENT BUTTON WITH PURPLE TEXT */}
          {currentUser?.role === 'tenant' && transformedProperty.status === 'Verified' && (
            <div className="mb-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
              <h3 className="text-lg font-semibold mb-3 text-purple-900">Ready to Rent?</h3>
              <Button
                size="lg"
                onClick={handleRentProperty}
                disabled={renting}
                className="w-full bg-white hover:bg-purple-50 text-purple-700 border border-purple-300 font-bold py-3 px-6 rounded-lg text-lg hover:shadow-md transition-all"
              >
                <Home className="w-5 h-5 mr-2" />
                {renting ? 'Renting Property...' : 'RENT THIS PROPERTY NOW'}
              </Button>
              <p className="text-sm text-purple-700 mt-2">
                Click to instantly rent this property. The status will be updated to "Rented".
              </p>
            </div>
          )}

          {/* Show message if property is already Rented */}
          {transformedProperty.status === 'Rented' && (
            <div className="bg-green-50 border border-green-200 p-4 rounded-lg mb-6">
              <p className="text-green-800 font-medium text-lg">✅ This property has been Rented.</p>
            </div>
          )}

          {/* Debug info - Remove this in production */}
          <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg mt-4">
            <p className="text-yellow-800 text-sm">
              <strong>Debug Info:</strong> User: {currentUser?.role}, Status: {transformedProperty.status}, Show Button: {currentUser?.role === 'tenant' && transformedProperty.status === 'Verified' ? 'YES' : 'NO'}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Landlord Info */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Landlord Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Name</span>
                <span className="font-medium">{transformedProperty.landlordName}</span>
              </div>
              {transformedProperty.landlordId && (
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Landlord ID</span>
                  <span className="font-medium text-sm">{transformedProperty.landlordId}</span>
                </div>
              )}
              {transformedProperty.deposit && (
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Security Deposit</span>
                  <span className="font-medium">₹{transformedProperty.deposit.toLocaleString()}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Surveyor Verification */}
        {transformedProperty.surveyorRating && (
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Surveyor Verification
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Status</span>
                  <StatusBadge status={transformedProperty.verificationStatus || 'approved'} type="verification" />
                </div>
                {transformedProperty.surveyorName && (
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-600">Surveyor</span>
                    <span className="font-medium">{transformedProperty.surveyorName}</span>
                  </div>
                )}
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Rating</span>
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                    <span className="font-medium text-lg">{transformedProperty.surveyorRating}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Facilities */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle>Facilities & Amenities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {transformedProperty.facilities && transformedProperty.facilities.length > 0 ? (
              transformedProperty.facilities.map((facility: any, index: number) => {
                const facilityName = facility.name || facility.facilityName || `Facility ${index + 1}`;
                const isAvailable = facility.available !== false;
                
                return (
                  <div
                    key={facility.id || `facility-${index}`}
                    className={`flex items-center gap-3 p-4 rounded-lg ${
                      isAvailable ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
                    }`}
                  >
                    <Check className={`w-5 h-5 ${isAvailable ? 'text-green-500' : 'text-gray-300'}`} />
                    <span className={isAvailable ? 'text-green-900' : 'text-gray-500'}>
                      {facilityName}
                    </span>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full text-center py-8 text-gray-500">
                No facilities listed
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Rooms */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle>Room Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {transformedProperty.rooms && transformedProperty.rooms.length > 0 ? (
              transformedProperty.rooms.map((room: any, index: number) => {
                const roomType = room.type || room.roomType || `Room ${index + 1}`;
                const roomSize = room.size || room.roomSize || 'N/A';
                const roomFloor = room.floorNo || room.floor || room.floorNumber || transformedProperty.floor || 'N/A';
                
                return (
                  <div
                    key={room.id || `room-${index}`}
                    className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">{roomType}</span>
                      <Bed className="w-5 h-5 text-gray-500" />
                    </div>
                    <div className="space-y-1 text-sm text-gray-600">
                      <p>Size: {roomSize} sq ft</p>
                      <p>Floor: {roomFloor}</p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full text-center py-8 text-gray-500">
                No room details available
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}