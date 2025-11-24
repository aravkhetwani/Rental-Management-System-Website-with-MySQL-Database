// src/services/apiService.ts
const API_BASE = 'http://localhost:5000/api';

export interface User {
  id: string;
  email: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  dateOfBirth: string;
  age: number;
  mobileNo: string;
  role: 'tenant' | 'landlord' | 'surveyor' | 'relationshipManager';
  aadharNumber?: string;
  surveyorId?: string;
  managerId?: string;
  rating?: number;
}

export interface LoginResponse {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    type: 'tenant' | 'landlord' | 'surveyor' | 'relationship_manager';
  };
}

export interface ApiUser {
  id: number;
  name: string;
  email: string;
  type: 'tenant' | 'landlord' | 'surveyor' | 'relationship_manager';
}

export interface Property {
  Property_ID: number;
  Landlord_ID?: number;
  Verification_Status: string;
  Property_Rating?: number;
  Cost: number;
  Size?: string;
  Location: string;
  Floor?: number;
  Street?: string;
  Area?: string;
  PIN_Code?: string;
  First_Name?: string;
  Last_Name?: string;
  Landlord_Rating?: number;
}

export interface Contract {
  Contract_ID: number;
  Property_ID: number;
  Start_Date: string;
  End_Date: string;
  Deposit_Amount: number;
  Location?: string;
  Cost?: number;
  Landlord_First?: string;
  Landlord_Last?: string;
  Tenant_First?: string;
  Tenant_Last?: string;
}

export interface Application {
  id: number;
  property_id: number;
  tenant_id: number;
  proposed_rent: number;
  status: 'pending' | 'accepted' | 'rejected' | 'negotiating';
  property_address?: string;
  landlord_name?: string;
}

export interface RegisterResponse {
  success: boolean;
  userId: number;
  message: string;
}

class ApiService {
  // AUTHENTICATION
  static async login(email: string, password: string): Promise<LoginResponse> {
    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Login failed');
      }

      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  static async register(userData: any, userType: string): Promise<RegisterResponse> {
    try {
      console.log('🔄 Sending registration request...', { userData, userType });
      
      const response = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          ...userData, 
          user_type: userType 
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Registration failed');
      }

      const result = await response.json();
      console.log('✅ Registration successful:', result);
      return result;

    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // PROPERTIES
  static async getVerifiedProperties(): Promise<Property[]> {
    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/properties/verified`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch properties');
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  static async getMyProperties(landlordId: number): Promise<Property[]> {
    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/properties/my-properties?landlord_id=${landlordId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch properties');
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }
  
  // Add this method to the ApiService class in apiService.ts
  static async rentProperty(propertyId: number, tenantId: number): Promise<{ message: string }> {
    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/properties/${propertyId}/rent`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tenant_id: tenantId,
          status: 'Rented'
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to rent property');
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  static async addProperty(propertyData: any): Promise<{ message: string; property_id: number }> {
    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/properties`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(propertyData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add property');
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  static async updatePropertyVerification(propertyId: number, verificationStatus: string, rating?: number): Promise<{ message: string }> {
    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/properties/${propertyId}/verify`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          verification_status: verificationStatus,
          rating: rating
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update property verification');
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  static async getPropertiesPendingSurvey(): Promise<Property[]> {
    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/properties/pending-survey`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch pending properties');
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // CONTRACTS
  // In your ApiService - update the getMyContracts method
static async getMyContracts(userId: number, userType: string): Promise<Contract[]> {
  try {
    const token = getToken();
    console.log(`🔍 Fetching contracts for ${userType} ID: ${userId}`);
    console.log(`📞 Calling: ${API_BASE}/contracts/my-contracts?user_id=${userId}&user_type=${userType}`);
    
    const response = await fetch(`${API_BASE}/contracts/my-contracts?user_id=${userId}&user_type=${userType}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    
    console.log(`📊 Response status: ${response.status}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ HTTP error! status: ${response.status}, body:`, errorText);
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('✅ Contracts API response:', data);
    return data;
    
  } catch (error) {
    console.error('❌ API Error in getMyContracts:', error);
    throw new Error(`Failed to fetch contracts: ${error.message}`);
  }
}

  static async createContract(contractData: any): Promise<{ message: string; contract_id: number }> {
    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/contracts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contractData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create contract');
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // APPLICATIONS
  static async applyForProperty(propertyId: number, tenantId: number, proposedRent: number): Promise<{ message: string; application_id: number }> {
    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/applications`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          property_id: propertyId,
          tenant_id: tenantId,
          proposed_rent: proposedRent,
          status: 'pending'
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to apply for property');
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  static async getMyApplications(userId: number, userType: string): Promise<Application[]> {
    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/applications/my-applications?user_id=${userId}&user_type=${userType}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch applications');
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  static async updateApplicationStatus(applicationId: number, status: string): Promise<{ message: string }> {
    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/applications/${applicationId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update application status');
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // CHAT
  static async sendMessage(chatData: {
    property_id: number;
    sender_id: number;
    sender_type: string;
    message: string;
    message_type?: 'text' | 'offer';
    offer_amount?: number;
  }): Promise<{ message: string; chat_id: number }> {
    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/chat/send`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(chatData),
      });
      
      if (!response.ok) {
        throw new Error('Failed to send message');
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  static async getChatMessages(propertyId: number): Promise<any[]> {
    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/chat/${propertyId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch messages');
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // PAYMENTS
  static async makePayment(paymentData: {
    contract_id: number;
    amount: number;
    payment_date: string;
    payment_method: string;
  }): Promise<{ message: string; payment_id: number }> {
    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/payments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentData),
      });
      
      if (!response.ok) {
        throw new Error('Failed to process payment');
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  static async getPaymentHistory(contractId: number): Promise<any[]> {
    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/payments/history?contract_id=${contractId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch payment history');
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }
}



// Utility functions
export const getCurrentUser = (): User | null => {
  if (typeof window === 'undefined') return null;
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

export const getToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
};

// FIXED LOGOUT FUNCTION
export const logout = (): void => {
  if (typeof window === 'undefined') return;
  
  console.log('🚪 Logging out...');
  
  // Clear all storage
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  
  // Redirect to login page
  window.location.href = '/';
};

export const mapApiUserToAppUser = (apiUser: ApiUser): User => {
  // Split name into first and last name
  const nameParts = apiUser.name.split(' ');
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || 'Unknown';
  
  // Map API user type to app user role
  const roleMap = {
    'tenant': 'tenant',
    'landlord': 'landlord', 
    'surveyor': 'surveyor',
    'relationship_manager': 'relationshipManager'
  } as const;

  return {
    id: apiUser.id.toString(),
    email: apiUser.email,
    firstName,
    middleName: undefined,
    lastName,
    dateOfBirth: '1990-01-01',
    age: 34,
    mobileNo: '1234567890',
    role: roleMap[apiUser.type],
  };
};


export default ApiService;