import { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { ArrowLeft, Plus, X } from 'lucide-react';
import { toast } from 'sonner';

export default function AddPropertyPage() {
  const { goBack, addProperty, currentUser, navigateTo } = useApp();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step 1: Basic Details
  const [propertyType, setPropertyType] = useState('');
  const [size, setSize] = useState('');
  const [floor, setFloor] = useState('');
  const [street, setStreet] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [state, setState] = useState('Maharashtra');
  const [pincode, setPincode] = useState('');
  const [rentAmount, setRentAmount] = useState('');
  const [securityDeposit, setSecurityDeposit] = useState('');
  const [description, setDescription] = useState('');
  const [availableFrom, setAvailableFrom] = useState('');

  // Step 2: Facilities & Rooms
  const [facilities, setFacilities] = useState([
    { id: 'f1', name: 'Parking', available: false },
    { id: 'f2', name: 'Gym', available: false },
    { id: 'f3', name: 'Swimming Pool', available: false },
    { id: 'f4', name: '24/7 Security', available: false },
    { id: 'f5', name: 'Elevator', available: false },
    { id: 'f6', name: 'Power Backup', available: false },
    { id: 'f7', name: 'Water Supply', available: false },
    { id: 'f8', name: 'WiFi', available: false },
  ]);
  const [rooms, setRooms] = useState([
    { id: 'r1', room_type: 'Bedroom', size: '', floor_number: '' },
  ]);

  // Step 3: Title Deed
  const [deedNumber, setDeedNumber] = useState('');
  const [registrationDate, setRegistrationDate] = useState('');

  const toggleFacility = (id: string) => {
    setFacilities(facilities.map(f => 
      f.id === id ? { ...f, available: !f.available } : f
    ));
  };

  const addRoom = () => {
    setRooms([...rooms, { id: `r${Date.now()}`, room_type: 'Bedroom', size: '', floor_number: '' }]);
  };

  const updateRoom = (index: number, field: string, value: any) => {
    const updated = [...rooms];
    updated[index] = { ...updated[index], [field]: value };
    setRooms(updated);
  };

  const removeRoom = (index: number) => {
    if (rooms.length > 1) {
      setRooms(rooms.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async () => {
    if (!currentUser) {
      toast.error('Please login to list property');
      return;
    }

    // Validation
    if (!propertyType || !size || !floor || !street || !area || !pincode || !rentAmount) {
      toast.error('Please fill all required fields');
      return;
    }

    setIsSubmitting(true);

    try {
      // SIMPLIFIED property data
      const propertyData = {
        landlord_id: parseInt(currentUser.id),
        property_type: propertyType,
        size: parseInt(size),
        floor: floor,
        street_address: street,
        area: area,
        city: city,
        state: state,
        pincode: pincode,
        rent_amount: parseInt(rentAmount),
        security_deposit: securityDeposit ? parseInt(securityDeposit) : 0,
        description: description,
        available_from: availableFrom || new Date().toISOString().split('T')[0],
        facilities: facilities.filter(f => f.available).map(f => ({
          name: f.name,
          available: f.available
        })),
        rooms: rooms.filter(r => r.size && r.floor_number).map(r => ({
          room_type: r.room_type,
          size: parseInt(r.size),
          floor_number: parseInt(r.floor_number)
        })),
        deed_number: deedNumber,
        registration_date: registrationDate
      };

      console.log('🔄 Sending property data:', propertyData);

      const response = await fetch('http://localhost:5000/api/properties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(propertyData)
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to create property');
      }

      console.log('✅ Property creation successful:', result);
      
      // Create property object for local state
      const newProperty = {
        Property_ID: result.property_id,
        Landlord_ID: parseInt(currentUser.id),
        Verification_Status: 'Pending',
        Cost: parseInt(rentAmount),
        Size: parseInt(size),
        Location: `${street}, ${area}, ${city}, ${state}`,
        Floor: floor,
        Street: street,
        Area: area,
        PIN_Code: pincode,
        Property_Type: propertyType,
        First_Name: currentUser.firstName,
        Last_Name: currentUser.lastName
      };

      addProperty(newProperty);
      toast.success(result.message || 'Property listed successfully!');
      
      setTimeout(() => {
        navigateTo('properties');
      }, 1500);

    } catch (error: any) {
      console.error('Property creation error:', error);
      toast.error(error.message || 'Failed to list property. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="propertyType">Property Type*</Label>
          <Input
            id="propertyType"
            placeholder="e.g., Apartment, Villa, Studio"
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="size">Size (sq ft)*</Label>
          <Input
            id="size"
            type="number"
            placeholder="e.g., 1200"
            value={size}
            onChange={(e) => setSize(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="floor">Floor*</Label>
          <Input
            id="floor"
            placeholder="e.g., 3rd, Ground"
            value={floor}
            onChange={(e) => setFloor(e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="street">Street Address*</Label>
          <Input
            id="street"
            placeholder="e.g., MG Road"
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="area">Area/Locality*</Label>
          <Input
            id="area"
            placeholder="e.g., Koramangala"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="city">City*</Label>
          <Input
            id="city"
            placeholder="e.g., Bangalore"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="state">State*</Label>
          <Input
            id="state"
            placeholder="e.g., Karnataka"
            value={state}
            onChange={(e) => setState(e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="pincode">Pin Code*</Label>
          <Input
            id="pincode"
            placeholder="e.g., 560034"
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="rentAmount">Monthly Rent (₹)*</Label>
          <Input
            id="rentAmount"
            type="number"
            placeholder="e.g., 25000"
            value={rentAmount}
            onChange={(e) => setRentAmount(e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="securityDeposit">Security Deposit (₹)</Label>
          <Input
            id="securityDeposit"
            type="number"
            placeholder="e.g., 50000"
            value={securityDeposit}
            onChange={(e) => setSecurityDeposit(e.target.value)}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="availableFrom">Available From</Label>
        <Input
          id="availableFrom"
          type="date"
          value={availableFrom}
          onChange={(e) => setAvailableFrom(e.target.value)}
        />
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Describe your property..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
        />
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-4">Facilities</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {facilities.map((facility) => (
            <button
              key={facility.id}
              type="button"
              onClick={() => toggleFacility(facility.id)}
              className={`p-4 rounded-lg border-2 transition-all ${
                facility.available
                  ? 'bg-gradient-to-r from-blue-50 to-purple-50 border-blue-300'
                  : 'bg-white border-gray-200 hover:border-gray-300'
              }`}
            >
              <p className={`text-sm font-medium ${facility.available ? 'text-blue-900' : 'text-gray-700'}`}>
                {facility.name}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium">Rooms</h3>
          <Button onClick={addRoom} variant="outline" size="sm" type="button">
            <Plus className="w-4 h-4 mr-2" />
            Add Room
          </Button>
        </div>
        <div className="space-y-3">
          {rooms.map((room, index) => (
            <div key={room.id} className="flex gap-3 items-start p-4 bg-gray-50 rounded-lg">
              <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3">
                <Input
                  placeholder="Room Type*"
                  value={room.room_type}
                  onChange={(e) => updateRoom(index, 'room_type', e.target.value)}
                  required
                />
                <Input
                  type="number"
                  placeholder="Size (sq ft)*"
                  value={room.size}
                  onChange={(e) => updateRoom(index, 'size', e.target.value)}
                  required
                />
                <Input
                  type="number"
                  placeholder="Floor No.*"
                  value={room.floor_number}
                  onChange={(e) => updateRoom(index, 'floor_number', e.target.value)}
                  required
                />
              </div>
              {rooms.length > 1 && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeRoom(index)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  type="button"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="deedNumber">Title Deed Number*</Label>
        <Input
          id="deedNumber"
          placeholder="e.g., TD-2024-001"
          value={deedNumber}
          onChange={(e) => setDeedNumber(e.target.value)}
          required
        />
      </div>
      <div>
        <Label htmlFor="registrationDate">Registration Date*</Label>
        <Input
          id="registrationDate"
          type="date"
          value={registrationDate}
          onChange={(e) => setRegistrationDate(e.target.value)}
          required
        />
      </div>
      <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
        <p className="text-sm text-blue-900">
          After submission, a surveyor will be assigned to verify your property. You'll be notified once the verification is complete.
        </p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        onClick={goBack}
        className="hover:bg-white/70"
        disabled={isSubmitting}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back
      </Button>

      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-3xl">List New Property</CardTitle>
          <div className="flex items-center gap-2 mt-4">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`flex-1 h-2 rounded-full transition-all ${
                  s <= step ? 'bg-gradient-to-r from-blue-500 to-purple-600' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-gray-600 mt-2">
            Step {step} of 3: {
              step === 1 ? 'Basic Details' :
              step === 2 ? 'Facilities & Rooms' :
              'Title Deed'
            }
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={(e) => e.preventDefault()}>
            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
            {step === 3 && renderStep3()}

            <div className="flex justify-between mt-6 pt-6 border-t">
              {step > 1 && (
                <Button
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  disabled={isSubmitting}
                  type="button"
                >
                  Previous
                </Button>
              )}
              {step < 3 ? (
                <Button
                  onClick={() => setStep(step + 1)}
                  className="ml-auto bg-gradient-to-r from-blue-500 to-purple-600"
                  disabled={isSubmitting}
                  type="button"
                >
                  Next
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  className="ml-auto bg-gradient-to-r from-blue-500 to-purple-600"
                  disabled={isSubmitting}
                  type="button"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Property'}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}