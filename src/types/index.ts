// Core Types and Interfaces

export type UserRole = 'tenant' | 'landlord' | 'surveyor' | 'relationshipManager';

export interface User {
  id: string;
  email: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  dateOfBirth: string;
  age: number;
  mobileNo: string;
  role: UserRole;
  aadharNumber?: string;
  surveyorId?: string;
  managerId?: string;
  rating?: number;
  profilePicture?: string;
}

export interface Property {
  id: string;
  landlordId: string;
  landlordName: string;
  propertyType: string;
  size: number;
  floor: string;
  street: string;
  area: string;
  pinCode: string;
  cost: number;
  status: 'draft' | 'pending_survey' | 'under_survey' | 'verified' | 'rented';
  facilities: Facility[];
  rooms: Room[];
  titleDeed?: TitleDeed;
  surveyorId?: string;
  surveyorName?: string;
  surveyorRating?: number;
  verificationStatus?: 'approved' | 'rejected' | 'pending';
  image?: string;
  description?: string;
  availableFrom?: string;
  deposit?: number;
  amenities?: string[];
  images?: string[];
}

export interface Facility {
  id: string;
  name: string;
  available: boolean;
}

export interface Room {
  id: string;
  size: number;
  floorNo: number;
  type?: string;
}

export interface TitleDeed {
  deedNumber: string;
  registrationDate: string;
}

export interface RentalApplication {
  id: string;
  tenantId: string;
  tenantName: string;
  propertyId: string;
  propertyAddress: string;
  proposedRent: number;
  applicationDate: string;
  status: 'pending' | 'accepted' | 'rejected' | 'negotiating';
  landlordId: string;
  landlordName: string;
  property?: Property;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  message: string;
  timestamp: string;
  type: 'text' | 'counterOffer';
  amount?: number;
}

export interface Contract {
  id: string;
  propertyId: string;
  propertyAddress: string;
  tenantId: string;
  tenantName: string;
  landlordId: string;
  landlordName: string;
  relationshipManagerId: string;
  relationshipManagerName: string;
  startDate: string;
  endDate: string;
  deposit: number;
  rentAmount: number;
  status: 'active' | 'completed' | 'terminated' | 'pending';
  property?: Property;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'application' | 'survey' | 'contract' | 'message' | 'verification';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

export interface SurveyReport {
  id: string;
  propertyId: string;
  surveyorId: string;
  surveyorName: string;
  propertyCondition: 'excellent' | 'good' | 'fair' | 'poor';
  structuralIntegrity: number;
  facilitiesRating: number;
  overallRating: number;
  comments: string;
  images: string[];
  verificationStatus: 'approved' | 'rejected' | 'pending';
  surveyDate: string;
}

// Navigation types
export type PageView = 
  | 'dashboard'
  | 'properties'
  | 'property-detail'
  | 'applications'
  | 'contracts'
  | 'chat'
  | 'survey'
  | 'add-property'
  | 'notifications'
  | 'profile';

export interface NavigationContext {
  currentView: PageView;
  previousView?: PageView;
  data?: any;
}
