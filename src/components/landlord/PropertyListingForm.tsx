import { useState } from 'react';
import { User, Property, Facility, Room, TitleDeed } from '../../App';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Plus, Trash2 } from 'lucide-react';
import { Switch } from '../ui/switch';

interface PropertyListingFormProps {
  user: User;
  onPropertyAdded: (property: Property) => void;
  onCancel: () => void;
}

export default function PropertyListingForm({ user, onPropertyAdded, onCancel }: PropertyListingFormProps) {
  const [step, setStep] = useState(1);
  
  // Step 1 - Property Details
  const [propertyType, setPropertyType] = useState('');
  const [size, setSize] = useState('');
  const [floor, setFloor] = useState('');
  const [street, setStreet] = useState('');
  const [area, setArea] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [cost, setCost] = useState('');
  
  // Step 2 - Facilities & Rooms
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [newFacilityName, setNewFacilityName] = useState('');
  const [newFacilityAvailable, setNewFacilityAvailable] = useState(true);
  
  const [rooms, setRooms] = useState<Room[]>([]);
  const [newRoomSize, setNewRoomSize] = useState('');
  const [newRoomFloor, setNewRoomFloor] = useState('');
  
  // Step 3 - Title Deed
  const [deedNumber, setDeedNumber] = useState('');
  const [registrationDate, setRegistrationDate] = useState('');

  const handleAddFacility = () => {
    if (newFacilityName) {
      const newFacility: Facility = {
        id: Math.random().toString(36).substr(2, 9),
        name: newFacilityName,
        available: newFacilityAvailable,
      };
      setFacilities([...facilities, newFacility]);
      setNewFacilityName('');
      setNewFacilityAvailable(true);
    }
  };

  const handleRemoveFacility = (id: string) => {
    setFacilities(facilities.filter((f) => f.id !== id));
  };

  const handleAddRoom = () => {
    if (newRoomSize && newRoomFloor) {
      const newRoom: Room = {
        id: Math.random().toString(36).substr(2, 9),
        size: parseFloat(newRoomSize),
        floorNo: parseInt(newRoomFloor),
      };
      setRooms([...rooms, newRoom]);
      setNewRoomSize('');
      setNewRoomFloor('');
    }
  };

  const handleRemoveRoom = (id: string) => {
    setRooms(rooms.filter((r) => r.id !== id));
  };

  const handleSubmit = () => {
    const newProperty: Property = {
      id: Math.random().toString(36).substr(2, 9),
      landlordId: user.id,
      landlordName: `${user.firstName} ${user.lastName}`,
      propertyType,
      size: parseFloat(size),
      floor,
      street,
      area,
      pinCode,
      cost: parseFloat(cost),
      status: 'pending_survey',
      facilities,
      rooms,
      titleDeed: {
        deedNumber,
        registrationDate,
      },
    };
    
    onPropertyAdded(newProperty);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2>List New Property</h2>
        <p className="text-sm text-gray-600">Step {step} of 3</p>
      </div>

      {/* Progress */}
      <div className="flex gap-2">
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className={`flex-1 h-2 rounded-full ${
              s <= step ? 'bg-blue-500' : 'bg-gray-200'
            }`}
          />
        ))}
      </div>

      {/* Step 1 - Property Details */}
      {step === 1 && (
        <div className="space-y-4">
          <h3>Property Details</h3>
          
          <div>
            <Label htmlFor="propertyType">Property Type</Label>
            <Select value={propertyType} onValueChange={setPropertyType}>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Apartment">Apartment</SelectItem>
                <SelectItem value="Villa">Villa</SelectItem>
                <SelectItem value="House">House</SelectItem>
                <SelectItem value="Studio">Studio</SelectItem>
                <SelectItem value="Penthouse">Penthouse</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="size">Size (sq ft)</Label>
            <Input
              id="size"
              type="number"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              placeholder="Enter size"
            />
          </div>

          <div>
            <Label htmlFor="floor">Floor</Label>
            <Input
              id="floor"
              value={floor}
              onChange={(e) => setFloor(e.target.value)}
              placeholder="e.g., 3rd, Ground"
            />
          </div>

          <div>
            <Label htmlFor="street">Street</Label>
            <Input
              id="street"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              placeholder="Enter street name"
            />
          </div>

          <div>
            <Label htmlFor="area">Area</Label>
            <Input
              id="area"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="Enter area"
            />
          </div>

          <div>
            <Label htmlFor="pinCode">Pin Code</Label>
            <Input
              id="pinCode"
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value)}
              placeholder="Enter pin code"
            />
          </div>

          <div>
            <Label htmlFor="cost">Monthly Rent (₹)</Label>
            <Input
              id="cost"
              type="number"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              placeholder="Enter rent amount"
            />
          </div>
        </div>
      )}

      {/* Step 2 - Facilities & Rooms */}
      {step === 2 && (
        <div className="space-y-6">
          <div>
            <h3>Facilities</h3>
            
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-sm">Add Facility</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="facilityName">Facility Name</Label>
                  <Input
                    id="facilityName"
                    value={newFacilityName}
                    onChange={(e) => setNewFacilityName(e.target.value)}
                    placeholder="e.g., Parking, Gym, Swimming Pool"
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <Switch
                    checked={newFacilityAvailable}
                    onCheckedChange={setNewFacilityAvailable}
                  />
                  <Label>Available</Label>
                </div>
                
                <Button onClick={handleAddFacility} className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Facility
                </Button>
              </CardContent>
            </Card>

            {facilities.length > 0 && (
              <div className="mt-4 space-y-2">
                {facilities.map((facility) => (
                  <div
                    key={facility.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <p>{facility.name}</p>
                      <p className="text-sm text-gray-600">
                        {facility.available ? 'Available' : 'Not Available'}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveFacility(facility.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3>Rooms</h3>
            
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-sm">Add Room</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="roomSize">Room Size (sq ft)</Label>
                  <Input
                    id="roomSize"
                    type="number"
                    value={newRoomSize}
                    onChange={(e) => setNewRoomSize(e.target.value)}
                    placeholder="Enter room size"
                  />
                </div>
                
                <div>
                  <Label htmlFor="roomFloor">Floor Number</Label>
                  <Input
                    id="roomFloor"
                    type="number"
                    value={newRoomFloor}
                    onChange={(e) => setNewRoomFloor(e.target.value)}
                    placeholder="Enter floor number"
                  />
                </div>
                
                <Button onClick={handleAddRoom} className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Room
                </Button>
              </CardContent>
            </Card>

            {rooms.length > 0 && (
              <div className="mt-4 space-y-2">
                {rooms.map((room) => (
                  <div
                    key={room.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <p>Room - {room.size} sq ft</p>
                      <p className="text-sm text-gray-600">Floor {room.floorNo}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveRoom(room.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step 3 - Title Deed */}
      {step === 3 && (
        <div className="space-y-4">
          <h3>Title Deed Information</h3>
          
          <div>
            <Label htmlFor="deedNumber">Deed Number</Label>
            <Input
              id="deedNumber"
              value={deedNumber}
              onChange={(e) => setDeedNumber(e.target.value)}
              placeholder="Enter deed number"
            />
          </div>

          <div>
            <Label htmlFor="registrationDate">Registration Date</Label>
            <Input
              id="registrationDate"
              type="date"
              value={registrationDate}
              onChange={(e) => setRegistrationDate(e.target.value)}
            />
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-900">
              After submission, your property will be assigned to a surveyor for verification.
              You'll be notified once the survey is complete.
            </p>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex gap-2 pt-4 border-t">
        {step > 1 && (
          <Button variant="outline" onClick={() => setStep(step - 1)}>
            Previous
          </Button>
        )}
        <Button variant="outline" onClick={onCancel} className="ml-auto">
          Cancel
        </Button>
        {step < 3 ? (
          <Button onClick={() => setStep(step + 1)}>
            Next
          </Button>
        ) : (
          <Button onClick={handleSubmit}>
            Submit Property
          </Button>
        )}
      </div>
    </div>
  );
}
