import { Timestamp } from 'firebase/firestore';

export interface FirebaseFormSubmission {
  id?: string;
  userId: string;
  formData: { [key: string]: any };
  status: 'draft' | 'submitted' | 'processed' | 'approved' | 'rejected';
  submittedAt: Timestamp;
  updatedAt: Timestamp;
  contractId?: string;
}

export interface FirebaseContract {
  id?: string;
  contractId: string;
  policyNumber: string;
  userId: string;
  formSubmissionId: string;

  // Applicant Information
  applicantInfo: {
    fullName: string;
    dateOfBirth: string;
    age: number;
    sex: string;
    height: string;
    weight: string;
    smoker: boolean;
    healthConditions?: boolean;
    occupation?: string;
    income?: number;
  };

  // Coverage Details
  coverageDetails: {
    coverageAmount: number;
    termLength: number;
    policyType: string;
    riderOptions?: string[];
  };

  // Beneficiary Information
  beneficiaryInfo: {
    primaryBeneficiary: string;
    relationship: string;
    percentage: number;
  };

  // Premium Information
  premiumInfo: {
    monthlyPremium: number;
    annualPremium: number;
    paymentFrequency: string;
    premiumClass: string;
  };

  // Broker and Third-Party Information
  brokerInfo?: {
    brokerId: string;
    brokerName: string;
    licenseNumber: string;
    commissionRate?: number;
    assignedAt: Timestamp;
  };

  thirdParties?: {
    partyId: string;
    partyName: string;
    partyType: string;
    role: string;
    assignedAt: Timestamp;
  }[];

  // Contract Details
  termsAndConditions: string[];
  generatedDate: Timestamp;
  effectiveDate: Timestamp;
  status: 'draft' | 'active' | 'cancelled' | 'expired';

  // Document URLs
  pdfUrl?: string;
  documentUrls?: string[];
}

export interface FirebaseUser {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string | null;
  emailVerified: boolean;
  createdAt: Timestamp;
  lastLoginAt: Timestamp;
  role: 'client' | 'broker' | 'admin' | 'user';
  isActive: boolean;
  profile?: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    address?: string;
    dateOfBirth?: string;
  };
}

// Collection names
export const FIREBASE_COLLECTIONS = {
  USERS: 'users',
  FORM_SUBMISSIONS: 'formSubmissions',
  CONTRACTS: 'contracts',
  DOCUMENTS: 'documents',
  BROKERS: 'brokers',
  THIRD_PARTIES: 'thirdParties',
  CONTRACT_PARTY_ASSIGNMENTS: 'contractPartyAssignments'
} as const;
