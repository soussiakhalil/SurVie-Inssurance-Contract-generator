import { Timestamp } from 'firebase/firestore';

// Broker Profile Interface
export interface BrokerProfile {
  id?: string;
  userId: string; // Reference to FirebaseUser
  licenseNumber: string;
  licenseState: string;
  licenseExpirationDate: Date;
  companyName?: string;
  businessAddress: Address;
  contactInfo: ContactInfo;
  specializations: string[]; // e.g., ['life', 'health', 'disability']
  yearsOfExperience: number;
  certifications: string[];
  rating?: number; // 1-5 star rating
  reviewCount?: number;
  isActive: boolean;
  isVerified: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Third Party Entity Interface
export interface ThirdPartyEntity {
  id?: string;
  type: ThirdPartyType;
  name: string;
  description?: string;
  contactInfo: ContactInfo;
  address?: Address;
  licenseInfo?: LicenseInfo;
  specializations?: string[];
  isActive: boolean;
  isVerified: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Contract Party Assignment Interface
export interface ContractPartyAssignment {
  id?: string;
  contractId: string;
  partyType: ContractPartyType;
  partyId: string; // Reference to BrokerProfile or ThirdPartyEntity
  role: string;
  responsibilities: string[];
  commissionRate?: number;
  isActive: boolean;
  assignedAt: Timestamp;
  assignedBy: string; // User ID who made the assignment
}

// Supporting Interfaces
export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface ContactInfo {
  email: string;
  phone: string;
  alternatePhone?: string;
  website?: string;
  socialMedia?: {
    linkedin?: string;
    twitter?: string;
    facebook?: string;
  };
}

export interface LicenseInfo {
  licenseNumber: string;
  licenseType: string;
  issuingAuthority: string;
  issueDate: Date;
  expirationDate: Date;
  status: 'active' | 'expired' | 'suspended' | 'revoked';
}

// Enums and Types
export type ThirdPartyType = 
  | 'medical_examiner'
  | 'financial_advisor'
  | 'legal_counsel'
  | 'underwriter'
  | 'claims_adjuster'
  | 'actuary'
  | 'compliance_officer'
  | 'customer_service'
  | 'other';

export type ContractPartyType = 
  | 'broker'
  | 'third_party';

// Broker Search and Filter Interfaces
export interface BrokerSearchCriteria {
  location?: {
    state?: string;
    city?: string;
    radius?: number; // in miles
  };
  specializations?: string[];
  minRating?: number;
  minExperience?: number;
  isVerified?: boolean;
  searchTerm?: string; // for name, company, or license number search
}

export interface BrokerSearchResult {
  broker: BrokerProfile;
  distance?: number; // if location-based search
  matchScore?: number; // relevance score
}

// Third Party Search and Filter Interfaces
export interface ThirdPartySearchCriteria {
  type?: ThirdPartyType;
  location?: {
    state?: string;
    city?: string;
    radius?: number;
  };
  specializations?: string[];
  isVerified?: boolean;
  searchTerm?: string;
}

export interface ThirdPartySearchResult {
  thirdParty: ThirdPartyEntity;
  distance?: number;
  matchScore?: number;
}

// Contract Party Summary Interface
export interface ContractPartySummary {
  contractId: string;
  broker?: BrokerProfile;
  thirdParties: {
    entity: ThirdPartyEntity;
    assignment: ContractPartyAssignment;
  }[];
  totalParties: number;
  assignmentDate: Timestamp;
}

// Firebase Collection Names
export const THIRD_PARTY_COLLECTIONS = {
  BROKERS: 'brokers',
  THIRD_PARTIES: 'thirdParties',
  CONTRACT_PARTY_ASSIGNMENTS: 'contractPartyAssignments'
} as const;

// Default Third Party Types with Descriptions
export const THIRD_PARTY_TYPES: { value: ThirdPartyType; label: string; description: string }[] = [
  {
    value: 'medical_examiner',
    label: 'Medical Examiner',
    description: 'Conducts medical examinations for insurance applications'
  },
  {
    value: 'financial_advisor',
    label: 'Financial Advisor',
    description: 'Provides financial planning and investment advice'
  },
  {
    value: 'legal_counsel',
    label: 'Legal Counsel',
    description: 'Provides legal advice and contract review services'
  },
  {
    value: 'underwriter',
    label: 'Underwriter',
    description: 'Evaluates and prices insurance risks'
  },
  {
    value: 'claims_adjuster',
    label: 'Claims Adjuster',
    description: 'Investigates and settles insurance claims'
  },
  {
    value: 'actuary',
    label: 'Actuary',
    description: 'Analyzes risk and uncertainty for insurance pricing'
  },
  {
    value: 'compliance_officer',
    label: 'Compliance Officer',
    description: 'Ensures adherence to regulatory requirements'
  },
  {
    value: 'customer_service',
    label: 'Customer Service',
    description: 'Provides customer support and service'
  },
  {
    value: 'other',
    label: 'Other',
    description: 'Other specialized third-party services'
  }
];

// Broker Specializations
export const BROKER_SPECIALIZATIONS = [
  'Life Insurance',
  'Health Insurance',
  'Disability Insurance',
  'Annuities',
  'Long-term Care',
  'Business Insurance',
  'Estate Planning',
  'Retirement Planning',
  'Investment Products',
  'Group Benefits'
];
