import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { ClipboardCheck, MapPin, Home, User, RefreshCw } from 'lucide-react';
import PropertyVerificationForm from './PropertyVerificationForm';

export default function SurveyorDashboard() {
  const [properties, setProperties] = useState<any[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const getCurrentUser = () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  };

  const currentUser = getCurrentUser();

  const loadProperties = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `http://localhost:5000/api/properties/surveyor-properties?surveyor_id=${currentUser?.surveyorId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log('📋 Loaded properties:', data);
        setProperties(data);
      } else {
        console.warn('Failed to load properties', response.status);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProperties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleVerificationComplete = () => {
    setSelectedProperty(null);
    loadProperties();
  };

  // Small helper button that uses inline styles so theme/CSS layers can't hide it
  function VerifyButton({ onClick }: { onClick: () => void }) {
    const [hover, setHover] = useState(false);

    const baseStyle: React.CSSProperties = {
      backgroundColor: '#000000', // black
      color: '#ffffff', // white text
      border: 'none',
      boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
      padding: '0.5rem 1rem',
      width: '100%',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '0.5rem',
      cursor: 'pointer',
      borderRadius: 6,
      transition: 'background-color 120ms ease',
    };

    const hoverStyle: React.CSSProperties = {
      backgroundColor: '#111111',
    };

    const style = hover ? { ...baseStyle, ...hoverStyle } : baseStyle;

    return (
      <Button
        variant="default"
        onClick={onClick}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        // Keep className for layout but actual colors come from `style`
        className="w-full"
        style={style}
      >
        <ClipboardCheck className="w-4 h-4" />
        <span>Verify Property</span>
      </Button>
    );
  }

  if (selectedProperty) {
    return (
      <PropertyVerificationForm
        property={selectedProperty}
        currentUser={currentUser}
        onVerificationComplete={handleVerificationComplete}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Surveyor Dashboard</h1>
          <p className="text-gray-600">{properties.length} properties pending verification</p>
        </div>
        <Button onClick={loadProperties} disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4">Loading properties...</p>
        </div>
      ) : properties.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <ClipboardCheck className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500">No properties pending verification</p>
            <p className="text-sm text-gray-400 mt-2">
              Properties with 'Pending' status will appear here
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((property) => (
            <Card key={property.Property_ID} className="border shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-xl flex items-center gap-2">
                  <Home className="w-5 h-5 text-blue-600" />
                  {property.Property_Type || 'Property'}
                </CardTitle>
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <p className="text-sm">{property.Street}, {property.Area}</p>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-gray-50 p-2 rounded">
                      <p className="text-gray-500">Size</p>
                      <p className="font-medium">{property.Size} sq ft</p>
                    </div>
                    <div className="bg-gray-50 p-2 rounded">
                      <p className="text-gray-500">Rent</p>
                      <p className="font-medium">₹{property.Cost}/month</p>
                    </div>
                  </div>

                  <div className="bg-blue-50 p-3 rounded border border-blue-200">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-600" />
                      <div>
                        <p className="text-sm font-medium text-blue-900">
                          {property.Landlord_First} {property.Landlord_Last}
                        </p>
                        <p className="text-xs text-blue-700">Property Owner</p>
                      </div>
                    </div>
                  </div>

                  <VerifyButton
                    onClick={() => {
                      console.log('🔍 Selecting property:', property);
                      setSelectedProperty(property);
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
