import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { 
  User, 
  Property, 
  RentalApplication, 
  Contract, 
  Notification, 
  SurveyReport,
  ChatMessage,
  PageView,
  NavigationContext
} from '../types';
import ApiService from '../services/apiService';

interface AppContextType {
  // User state
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  
  // Navigation
  navigation: NavigationContext;
  navigateTo: (view: PageView, data?: any) => void;
  goBack: () => void;
  
  // Properties
  properties: Property[];
  setProperties: (properties: Property[]) => void;
  addProperty: (property: Property) => void;
  updateProperty: (id: string, updates: Partial<Property>) => void;
  loadPropertiesFromAPI: () => Promise<void>;
  
  // Applications
  applications: RentalApplication[];
  setApplications: (applications: RentalApplication[]) => void;
  addApplication: (application: RentalApplication) => void;
  updateApplication: (id: string, updates: Partial<RentalApplication>) => void;
  
  // Contracts
  contracts: Contract[];
  setContracts: (contracts: Contract[]) => void;
  addContract: (contract: Contract) => void;
  updateContract: (id: string, updates: Partial<Contract>) => void;
  loadContractsFromAPI: () => Promise<void>;
  
  // Notifications
  notifications: Notification[];
  addNotification: (notification: Notification) => void;
  markNotificationAsRead: (id: string) => void;
  clearNotifications: () => void;
  
  // Survey Reports
  surveyReports: SurveyReport[];
  addSurveyReport: (report: SurveyReport) => void;
  
  // Chat
  chatMessages: { [applicationId: string]: ChatMessage[] };
  addChatMessage: (applicationId: string, message: ChatMessage) => void;

  // Loading states
  loading: {
    properties: boolean;
    contracts: boolean;
  };

  // Logout function
  handleLogout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [navigation, setNavigation] = useState<NavigationContext>({
    currentView: 'dashboard',
  });
  
  const [properties, setProperties] = useState<Property[]>([]);
  const [applications, setApplications] = useState<RentalApplication[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [surveyReports, setSurveyReports] = useState<SurveyReport[]>([]);
  const [chatMessages, setChatMessages] = useState<{ [applicationId: string]: ChatMessage[] }>({});
  const [loading, setLoading] = useState({
    properties: false,
    contracts: false,
  });

  // Load user ONLY on initial app start - FIXED VERSION
  useEffect(() => {
    const userStr = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    console.log('🔍 Checking localStorage for user...', { userStr: !!userStr, token: !!token });
    
    // Only load user if we have BOTH user and token
    if (userStr && token) {
      try {
        const user = JSON.parse(userStr);
        console.log('👤 User found in localStorage, setting currentUser');
        setCurrentUser(user);
      } catch (error) {
        console.error('Failed to parse user from localStorage:', error);
        // Clear invalid data
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    } else {
      console.log('❌ No valid user/token in localStorage, staying logged out');
      // Clear any partial data
      if (userStr) localStorage.removeItem('user');
      if (token) localStorage.removeItem('token');
    }
  }, []); // Empty dependency array - only runs once on mount

  // Load data when user is set
  useEffect(() => {
    if (currentUser) {
      console.log('👤 User is set, loading data...', currentUser);
      loadPropertiesFromAPI();
      loadContractsFromAPI();
    }
  }, [currentUser]);

  // Logout function - COMPLETELY CLEARS EVERYTHING
  const handleLogout = () => {
    console.log('🚪 FORCE LOGOUT - Clearing everything...');
    
    // 1. Clear ALL React state first
    setCurrentUser(null);
    setProperties([]);
    setApplications([]);
    setContracts([]);
    setNotifications([]);
    setSurveyReports([]);
    setChatMessages({});
    
    // 2. Clear ALL localStorage
    localStorage.clear();
    console.log('✅ All localStorage cleared');
    
    // 3. Force redirect with hard reload after state is cleared
    setTimeout(() => {
      console.log('🔄 Redirecting to login page...');
      window.location.href = '/';
    }, 100);
  };

  // API Data Loading Functions
  const loadPropertiesFromAPI = async () => {
    try {
      setLoading(prev => ({ ...prev, properties: true }));
      console.log('🔄 Loading properties from API...');
      
      let propertiesData: any[] = [];
      
      if (currentUser?.role === 'tenant') {
        // Tenants see verified properties
        propertiesData = await ApiService.getVerifiedProperties();
      } else if (currentUser?.role === 'landlord') {
        // Landlords see their own properties
        propertiesData = await ApiService.getMyProperties(parseInt(currentUser.id));
      } else {
        // Default for other roles
        propertiesData = await ApiService.getVerifiedProperties();
      }
      
      console.log('✅ Properties loaded from API:', propertiesData);

      // Transform API data to match your Property interface
      const transformedProperties: Property[] = propertiesData.map((property: any) => ({
        id: property.Property_ID.toString(),
        propertyType: property.Size || 'Property',
        cost: property.Cost,
        size: property.Size || 'N/A',
        location: property.Location,
        area: property.Area || property.Location,
        pinCode: property.PIN_Code || '',
        status: property.Verification_Status === 'Verified' ? 'verified' : 'pending',
        landlordName: `${property.First_Name} ${property.Last_Name}` || 'Unknown Landlord',
        surveyorRating: property.Property_Rating,
        image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600',
        facilities: [], // You can fetch these separately if needed
        rooms: [], // You can fetch these separately if needed
        floor: property.Floor?.toString() || '',
        street: property.Street || '',
        verificationStatus: property.Verification_Status === 'Verified' ? 'approved' : 'pending',
        landlordId: property.Landlord_ID?.toString() || ''
      }));
      
      setProperties(transformedProperties);
    } catch (error) {
      console.error('❌ Failed to load properties from API:', error);
      // Keep existing properties or set empty array
      setProperties([]);
    } finally {
      setLoading(prev => ({ ...prev, properties: false }));
    }
  };

  const loadContractsFromAPI = async () => {
    try {
      if (!currentUser) return;
      
      setLoading(prev => ({ ...prev, contracts: true }));
      console.log('🔄 Loading contracts from API...');
      
      const contractsData = await ApiService.getMyContracts(
        parseInt(currentUser.id), 
        currentUser.role === 'tenant' ? 'tenant' : 'landlord'
      );
      
      console.log('✅ Contracts loaded from API:', contractsData);

      // Transform API data to match your Contract interface
      const transformedContracts: Contract[] = contractsData.map((contract: any) => ({
        id: `CON${contract.Contract_ID}`,
        propertyId: contract.Property_ID.toString(),
        propertyAddress: contract.Location || 'Unknown Location',
        tenantId: currentUser.role === 'tenant' ? currentUser.id : '',
tenantName: currentUser.role === 'tenant' ? `${currentUser.firstName} ${currentUser.lastName}` : '',

landlordId: currentUser.role === 'landlord' ? currentUser.id : '',
landlordName: currentUser.role === 'landlord' ? `${currentUser.firstName} ${currentUser.lastName}` : '',

        relationshipManagerId: 'mgr1', // You'll need to get this from your data
        relationshipManagerName: 'Relationship Manager', // You'll need to get this from your data
        startDate: contract.Start_Date,
        endDate: contract.End_Date,
        deposit: contract.Deposit_Amount || 0,
        rentAmount: contract.Cost || 0,
        status: 'active' // You might want to calculate this based on dates
      }));
      
      setContracts(transformedContracts);
    } catch (error) {
      console.error('❌ Failed to load contracts from API:', error);
      setContracts([]);
    } finally {
      setLoading(prev => ({ ...prev, contracts: false }));
    }
  };

  const navigateTo = (view: PageView, data?: any) => {
    console.log(`🔄 Navigating to: ${view}`, data);
    setNavigation({
      currentView: view,
      previousView: navigation.currentView,
      data,
    });
  };

  const goBack = () => {
    if (navigation.previousView) {
      setNavigation({
        currentView: navigation.previousView,
        previousView: undefined,
      });
    } else {
      setNavigation({
        currentView: 'dashboard',
      });
    }
  };

  const addProperty = async (propertyData: any) => {
    try {
      // First add to API
      const result = await ApiService.addProperty({
        landlord_id: parseInt(currentUser?.id || '0'),
        ...propertyData
      });
      
      // Then add to local state
      const newProperty: Property = {
        id: result.property_id.toString(),
        propertyType: propertyData.size || 'Property',
        cost: propertyData.cost,
        size: propertyData.size || 'N/A',
        location: propertyData.location,
        area: propertyData.area || propertyData.location,
        pinCode: propertyData.pin_code || '',
        status: 'pending',
        landlordName: `${currentUser?.firstName} ${currentUser?.lastName}`,
        landlordId: currentUser?.id || '',
        image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600',
        facilities: [],
        rooms: [],
        floor: propertyData.floor?.toString() || '',
        street: propertyData.street || '',
        verificationStatus: 'pending'
      };
      
      setProperties([...properties, newProperty]);
      
      // Create notification
      const notification: Notification = {
        id: `notif-${Date.now()}`,
        userId: currentUser?.id || '',
        type: 'property',
        title: 'Property Listed',
        message: 'Your property has been listed and is pending survey',
        timestamp: new Date().toISOString(),
        read: false,
      };
      addNotification(notification);
      
    } catch (error) {
      console.error('Failed to add property:', error);
      throw error;
    }
  };

  const updateProperty = (id: string, updates: Partial<Property>) => {
    setProperties(properties.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const addApplication = (application: RentalApplication) => {
    setApplications([...applications, application]);
    // Create notification for landlord
    const notification: Notification = {
      id: `notif-${Date.now()}`,
      userId: application.landlordId,
      type: 'application',
      title: 'New Rental Application',
      message: `${application.tenantName} has applied for your property`,
      timestamp: new Date().toISOString(),
      read: false,
    };
    addNotification(notification);
  };

  const updateApplication = (id: string, updates: Partial<RentalApplication>) => {
    setApplications(applications.map(a => a.id === id ? { ...a, ...updates } : a));
  };

  const addContract = (contract: Contract) => {
    setContracts([...contracts, contract]);
  };

  const updateContract = (id: string, updates: Partial<Contract>) => {
    setContracts(contracts.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const addNotification = (notification: Notification) => {
    setNotifications([notification, ...notifications]);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const addSurveyReport = (report: SurveyReport) => {
    setSurveyReports([...surveyReports, report]);
  };

  const addChatMessage = (applicationId: string, message: ChatMessage) => {
    setChatMessages({
      ...chatMessages,
      [applicationId]: [...(chatMessages[applicationId] || []), message],
    });
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        navigation,
        navigateTo,
        goBack,
        properties,
        setProperties,
        addProperty,
        updateProperty,
        loadPropertiesFromAPI,
        applications,
        setApplications,
        addApplication,
        updateApplication,
        contracts,
        setContracts,
        addContract,
        updateContract,
        loadContractsFromAPI,
        notifications,
        addNotification,
        markNotificationAsRead,
        clearNotifications,
        surveyReports,
        addSurveyReport,
        chatMessages,
        addChatMessage,
        loading,
        handleLogout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}