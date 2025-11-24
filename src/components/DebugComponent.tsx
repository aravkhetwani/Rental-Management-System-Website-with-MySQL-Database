// src/components/DebugComponent.tsx
import { useState, useEffect } from 'react';
import { useApp } from '../contexts/AppContext';
import ApiService from '../services/apiService';

export default function DebugComponent() {
  const { currentUser, properties } = useApp();
  const [apiTest, setApiTest] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testApiConnection = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      
      console.log('🔍 DEBUG - Testing API connection...');
      console.log('User:', user);
      console.log('Token exists:', !!token);
      
      // Test 1: Direct fetch to properties endpoint
      if (user.id) {
        const response = await fetch(`http://localhost:5000/api/properties/landlord/${user.id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        
        console.log('API Response Status:', response.status);
        console.log('API Response OK:', response.ok);
        
        if (response.ok) {
          const data = await response.json();
          console.log('API Data:', data);
          setApiTest({ success: true, data: data, status: response.status });
        } else {
          const errorText = await response.text();
          console.log('API Error:', errorText);
          setApiTest({ success: false, error: errorText, status: response.status });
        }
      }
    } catch (error) {
      console.error('❌ API Test Failed:', error);
      setApiTest({ success: false, error: error.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    testApiConnection();
  }, []);

  return (
    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
      <h3 className="font-bold text-yellow-800 mb-2">🔧 Debug Information</h3>
      
      <div className="space-y-2 text-sm">
        <div>
          <strong>Current User:</strong> {currentUser ? `${currentUser.firstName} ${currentUser.lastName} (${currentUser.role})` : 'None'}
        </div>
        <div>
          <strong>User ID:</strong> {currentUser?.id || 'None'}
        </div>
        <div>
          <strong>Properties in State:</strong> {properties.length}
        </div>
        <div>
          <strong>API Test:</strong> 
          {loading ? ' Testing...' : apiTest ? (
            <span className={apiTest.success ? 'text-green-600' : 'text-red-600'}>
              {apiTest.success ? ' ✅ Success' : ' ❌ Failed'} (Status: {apiTest.status})
            </span>
          ) : ' Not tested'}
        </div>
      </div>

      <button 
        onClick={testApiConnection}
        disabled={loading}
        className="mt-3 px-3 py-1 bg-blue-500 text-white rounded text-sm disabled:opacity-50"
      >
        {loading ? 'Testing...' : 'Test API Again'}
      </button>

      {apiTest && !apiTest.success && (
        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded">
          <strong>Error Details:</strong>
          <pre className="text-xs mt-1">{JSON.stringify(apiTest, null, 2)}</pre>
        </div>
      )}

      {properties.length > 0 && (
        <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded">
          <strong>First Property Data:</strong>
          <pre className="text-xs mt-1">{JSON.stringify(properties[0], null, 2)}</pre>
        </div>
      )}
    </div>
  );
}