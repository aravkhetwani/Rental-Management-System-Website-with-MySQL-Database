import { useState, useEffect } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Search, MapPin, Home, DollarSign, RefreshCw, Plus, AlertCircle } from 'lucide-react';

export default function PropertiesPage() {
  const { currentUser, properties, setProperties, navigateTo } = useApp();
  const [searchArea, setSearchArea] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Simple property loader
  const loadPropertiesFromAPI = async () => {
    if (!currentUser) {
      setLoading(false);
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const token = localStorage.getItem('token');
      let url = '';
      
      if (currentUser.role === 'landlord') {
        url = `http://localhost:5000/api/properties/my-properties?landlord_id=${currentUser.id}`;
      } else {
        url = 'http://localhost:5000/api/properties/verified';
      }
      
      console.log('🔄 Loading properties from:', url);
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const apiProperties = await response.json();
        console.log('✅ Properties loaded:', apiProperties);
        
        // Ensure we always have an array
        if (Array.isArray(apiProperties)) {
          setProperties(apiProperties);
        } else {
          console.error('Invalid properties data:', apiProperties);
          setProperties([]);
        }
      } else {
        const errorText = await response.text();
        console.error('❌ API error:', response.status, errorText);
        setError(`Failed to load properties: ${response.status} ${errorText}`);
        setProperties([]);
      }
    } catch (error: any) {
      console.error('❌ Network error:', error);
      setError('Network error: ' + error.message);
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  // Load on mount
  useEffect(() => {
    loadPropertiesFromAPI();
  }, [currentUser]);

  const filteredProperties = properties.filter(property => 
    !searchArea || 
    (property.Area && property.Area.toLowerCase().includes(searchArea.toLowerCase())) ||
    (property.Location && property.Location.toLowerCase().includes(searchArea.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading properties...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {currentUser?.role === 'landlord' ? 'My Properties' : 'Browse Properties'}
          </h1>
          <p className="text-gray-600 mt-1">
            {filteredProperties.length} of {properties.length} properties
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button 
            onClick={loadPropertiesFromAPI} 
            disabled={loading}
            variant="outline"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          
          {currentUser?.role === 'landlord' && (
            <Button onClick={() => navigateTo('add-property')}>
              <Plus className="w-4 h-4 mr-2" />
              Add Property
            </Button>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <Card className="bg-red-50 border-red-200">
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <div>
                <p className="text-red-800 font-medium">Error loading properties</p>
                <p className="text-red-600 text-sm">{error}</p>
              </div>
              <Button 
                onClick={loadPropertiesFromAPI} 
                size="sm" 
                className="ml-auto"
                variant="outline"
              >
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        <Input
          placeholder="Search by area or location..."
          value={searchArea}
          onChange={(e) => setSearchArea(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Properties Grid */}
      {filteredProperties.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Home className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500 text-lg mb-2">
              {properties.length === 0 ? 'No properties found' : 'No properties match your search'}
            </p>
            {properties.length === 0 && currentUser?.role === 'landlord' && (
              <Button onClick={() => navigateTo('add-property')}>
                List Your First Property
              </Button>
            )}
            {properties.length > 0 && (
              <Button onClick={() => setSearchArea('')} variant="outline">
                Clear Search
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProperties.map((property) => (
            <Card 
              key={property.Property_ID} 
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => navigateTo('property-detail', { property })}
            >
              <div className="aspect-video bg-gray-200 rounded-t-lg overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600"
                  alt={property.Property_Type || 'Property'}
                  className="w-full h-full object-cover"
                />
              </div>
              
              <CardHeader>
                <CardTitle className="text-xl">{property.Property_Type || 'Property'}</CardTitle>
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <p className="text-sm truncate">
                    {property.Street && `${property.Street}, `}{property.Area}
                  </p>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-green-600" />
                    <span className="text-xl font-bold">₹{property.Cost?.toLocaleString()}</span>
                    <span className="text-gray-500 text-sm">/month</span>
                  </div>
                  
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    property.Verification_Status === 'Verified' 
                      ? 'bg-green-100 text-green-800' 
                      : property.Verification_Status === 'Pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {property.Verification_Status || 'Unknown'}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 mt-3 text-sm text-gray-600">
                  <div>Size: {property.Size} sq ft</div>
                  <div>Floor: {property.Floor}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}