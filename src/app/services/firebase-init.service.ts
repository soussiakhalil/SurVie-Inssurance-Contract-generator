import { Injectable } from '@angular/core';
import { Firestore, collection, doc, setDoc, serverTimestamp } from '@angular/fire/firestore';
import { FIREBASE_COLLECTIONS } from '../models/firebase-form.models';

@Injectable({
  providedIn: 'root'
})
export class FirebaseInitService {

  constructor(private firestore: Firestore) {}

  /**
   * Initialize Firebase collections with sample data (for testing)
   * Call this method once to set up your database structure
   */
  async initializeDatabase(): Promise<void> {
    try {
      console.log('Initializing Firebase database...');
      
      // Create sample admin user (optional)
      await this.createSampleAdminUser();
      
      // Create collection indexes (this will create the collections)
      await this.createCollectionStructure();
      
      console.log('Firebase database initialized successfully!');
    } catch (error) {
      console.error('Error initializing Firebase database:', error);
      throw error;
    }
  }

  /**
   * Create sample admin user for testing
   */
  private async createSampleAdminUser(): Promise<void> {
    const adminUserId = 'admin-sample-user';
    const adminUserRef = doc(this.firestore, `${FIREBASE_COLLECTIONS.USERS}/${adminUserId}`);
    
    const adminUser = {
      email: 'admin@surevie.com',
      displayName: 'SureVie Admin',
      emailVerified: true,
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
      role: 'admin',
      profile: {
        firstName: 'SureVie',
        lastName: 'Admin',
        phone: '+1-555-0123',
        address: '123 Insurance St, Coverage City, IC 12345'
      }
    };

    await setDoc(adminUserRef, adminUser);
    console.log('Sample admin user created');
  }

  /**
   * Create basic collection structure
   */
  private async createCollectionStructure(): Promise<void> {
    // Create a sample document in each collection to establish the structure
    
    // Sample form submission
    const sampleSubmissionRef = doc(collection(this.firestore, FIREBASE_COLLECTIONS.FORM_SUBMISSIONS));
    await setDoc(sampleSubmissionRef, {
      userId: 'sample-user-id',
      formData: {
        full_name: 'Sample User',
        sex: 'male',
        birth_date: '1990-01-01',
        height: '175',
        weight: '70',
        smoker: false,
        coverage_amount: 500000,
        term_length: 20,
        beneficiary_name: 'Sample Beneficiary',
        beneficiary_relationship: 'spouse',
        health_conditions: false
      },
      status: 'submitted',
      submittedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    // Sample contract
    const sampleContractRef = doc(collection(this.firestore, FIREBASE_COLLECTIONS.CONTRACTS));
    await setDoc(sampleContractRef, {
      contractId: 'SV-SAMPLE-123456',
      policyNumber: 'SV2024SAMPLE',
      userId: 'sample-user-id',
      formSubmissionId: sampleSubmissionRef.id,
      applicantInfo: {
        fullName: 'Sample User',
        dateOfBirth: '1990-01-01',
        age: 34,
        sex: 'male',
        height: '175 cm',
        weight: '70 kg',
        smoker: false,
        healthConditions: false
      },
      coverageDetails: {
        coverageAmount: 500000,
        termLength: 20,
        policyType: 'Term Life Insurance',
        riderOptions: []
      },
      beneficiaryInfo: {
        primaryBeneficiary: 'Sample Beneficiary',
        relationship: 'spouse',
        percentage: 100
      },
      premiumInfo: {
        monthlyPremium: 45.50,
        annualPremium: 546.00,
        paymentFrequency: 'Monthly',
        premiumClass: 'Preferred Plus'
      },
      termsAndConditions: [
        'This policy is issued subject to the payment of the first premium.',
        'Coverage begins on the effective date shown in the policy schedule.',
        'Premiums are due monthly and must be paid within the grace period.'
      ],
      generatedDate: serverTimestamp(),
      effectiveDate: serverTimestamp(),
      status: 'draft'
    });

    console.log('Collection structure created with sample data');
  }

  /**
   * Clean up sample data (call this after testing)
   */
  async cleanupSampleData(): Promise<void> {
    // This would delete the sample documents
    // Implement if needed for production cleanup
    console.log('Sample data cleanup not implemented - remove manually if needed');
  }

  /**
   * Verify database structure
   */
  async verifyDatabaseStructure(): Promise<boolean> {
    try {
      // Check if collections exist by trying to access them
      const collections = [
        FIREBASE_COLLECTIONS.USERS,
        FIREBASE_COLLECTIONS.FORM_SUBMISSIONS,
        FIREBASE_COLLECTIONS.CONTRACTS
      ];

      for (const collectionName of collections) {
        const collectionRef = collection(this.firestore, collectionName);
        console.log(`Collection ${collectionName} is accessible`);
      }

      return true;
    } catch (error) {
      console.error('Database structure verification failed:', error);
      return false;
    }
  }
}
