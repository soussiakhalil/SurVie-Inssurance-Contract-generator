import { Injectable } from '@angular/core';
import { Observable, from, throwError } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import {
  Firestore,
  collection,
  addDoc,
  doc,
  updateDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  serverTimestamp
} from '@angular/fire/firestore';
import { Auth, user } from '@angular/fire/auth';
import {
  FirebaseFormSubmission,
  FirebaseContract,
  FIREBASE_COLLECTIONS
} from '../models/firebase-form.models';
import { FormData } from '../models/form.models';
import { ContractData } from './contract-generation.service';

@Injectable({
  providedIn: 'root'
})
export class FirebaseFormService {
  private currentUser$: Observable<any>;

  constructor(
    private firestore: Firestore,
    private auth: Auth
  ) {
    this.currentUser$ = user(this.auth);
  }

  /**
   * Submit form data to Firebase
   */
  submitFormToFirebase(formData: FormData): Observable<string> {
    return this.currentUser$.pipe(
      switchMap(user => {
        if (!user) {
          return throwError(() => new Error('User not authenticated'));
        }

        const formSubmission: Omit<FirebaseFormSubmission, 'id'> = {
          userId: user.uid,
          formData: formData,
          status: 'submitted',
          submittedAt: serverTimestamp() as Timestamp,
          updatedAt: serverTimestamp() as Timestamp
        };

        const formSubmissionsRef = collection(this.firestore, FIREBASE_COLLECTIONS.FORM_SUBMISSIONS);
        return from(addDoc(formSubmissionsRef, formSubmission));
      }),
      map(docRef => docRef.id),
      catchError(error => {
        console.error('Error submitting form to Firebase:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Save contract to Firebase
   */
  saveContractToFirebase(contractData: ContractData, formSubmissionId: string): Observable<string> {
    return this.currentUser$.pipe(
      switchMap(user => {
        if (!user) {
          return throwError(() => new Error('User not authenticated'));
        }

        const firebaseContract: Omit<FirebaseContract, 'id'> = {
          contractId: contractData.contractId,
          policyNumber: contractData.policyNumber,
          userId: user.uid,
          formSubmissionId: formSubmissionId,
          applicantInfo: contractData.applicantInfo,
          coverageDetails: contractData.coverageDetails,
          beneficiaryInfo: contractData.beneficiaryInfo,
          premiumInfo: contractData.premiumInfo,
          termsAndConditions: contractData.termsAndConditions,
          generatedDate: Timestamp.fromDate(contractData.generatedDate),
          effectiveDate: Timestamp.fromDate(contractData.effectiveDate),
          status: 'draft'
        };

        const contractsRef = collection(this.firestore, FIREBASE_COLLECTIONS.CONTRACTS);
        return from(addDoc(contractsRef, firebaseContract));
      }),
      map(docRef => docRef.id),
      catchError(error => {
        console.error('Error saving contract to Firebase:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Get user's form submissions
   */
  getUserFormSubmissions(): Observable<FirebaseFormSubmission[]> {
    return this.currentUser$.pipe(
      switchMap(user => {
        if (!user) {
          return throwError(() => new Error('User not authenticated'));
        }

        const formSubmissionsRef = collection(this.firestore, FIREBASE_COLLECTIONS.FORM_SUBMISSIONS);
        // Simplified query without orderBy to avoid index requirement
        const q = query(
          formSubmissionsRef,
          where('userId', '==', user.uid)
        );

        return from(getDocs(q));
      }),
      map(querySnapshot => {
        const submissions = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as FirebaseFormSubmission));

        // Sort manually by submittedAt (descending - newest first)
        return submissions.sort((a, b) => {
          const dateA = a.submittedAt?.toDate?.() || new Date(0);
          const dateB = b.submittedAt?.toDate?.() || new Date(0);
          return dateB.getTime() - dateA.getTime();
        });
      }),
      catchError(error => {
        console.error('Error getting form submissions:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Get user's contracts
   */
  getUserContracts(): Observable<FirebaseContract[]> {
    return this.currentUser$.pipe(
      switchMap(user => {
        if (!user) {
          return throwError(() => new Error('User not authenticated'));
        }

        const contractsRef = collection(this.firestore, FIREBASE_COLLECTIONS.CONTRACTS);
        // Simplified query without orderBy to avoid index requirement
        const q = query(
          contractsRef,
          where('userId', '==', user.uid)
        );

        return from(getDocs(q));
      }),
      map(querySnapshot => {
        const contracts = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as FirebaseContract));

        // Sort manually by generatedDate (descending - newest first)
        return contracts.sort((a, b) => {
          const dateA = a.generatedDate?.toDate?.() || new Date(0);
          const dateB = b.generatedDate?.toDate?.() || new Date(0);
          return dateB.getTime() - dateA.getTime();
        });
      }),
      catchError(error => {
        console.error('Error getting contracts:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Get specific contract by ID
   */
  getContractById(contractId: string): Observable<FirebaseContract | null> {
    console.log('🔍 Firebase Service: Getting contract by ID:', contractId);

    const contractRef = doc(this.firestore, FIREBASE_COLLECTIONS.CONTRACTS, contractId);
    console.log('📄 Contract reference created for collection:', FIREBASE_COLLECTIONS.CONTRACTS);

    return from(getDoc(contractRef)).pipe(
      map(docSnapshot => {
        console.log('📄 Document snapshot received');
        console.log('📄 Document exists:', docSnapshot.exists());

        if (docSnapshot.exists()) {
          console.log('✅ Document data found:', docSnapshot.data());
          const contractData = {
            id: docSnapshot.id,
            ...docSnapshot.data()
          } as FirebaseContract;
          console.log('✅ Formatted contract data:', contractData);
          return contractData;
        } else {
          console.log('❌ Document does not exist');
          return null;
        }
      }),
      catchError(error => {
        console.error('❌ Error getting contract from Firebase:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Update contract status
   */
  updateContractStatus(contractId: string, status: FirebaseContract['status']): Observable<void> {
    const contractRef = doc(this.firestore, FIREBASE_COLLECTIONS.CONTRACTS, contractId);

    return from(updateDoc(contractRef, {
      status: status,
      updatedAt: serverTimestamp()
    })).pipe(
      catchError(error => {
        console.error('Error updating contract status:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Update form submission status
   */
  updateFormSubmissionStatus(submissionId: string, status: FirebaseFormSubmission['status']): Observable<void> {
    const submissionRef = doc(this.firestore, FIREBASE_COLLECTIONS.FORM_SUBMISSIONS, submissionId);

    return from(updateDoc(submissionRef, {
      status: status,
      updatedAt: serverTimestamp()
    })).pipe(
      catchError(error => {
        console.error('Error updating form submission status:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): Observable<boolean> {
    return this.currentUser$.pipe(
      map(user => !!user)
    );
  }

  /**
   * Get current user ID
   */
  getCurrentUserId(): Observable<string | null> {
    return this.currentUser$.pipe(
      map(user => user?.uid || null)
    );
  }

  /**
   * Get the latest contract for the current user
   */
  getLatestUserContract(): Observable<FirebaseContract | null> {
    return this.getUserContracts().pipe(
      map(contracts => {
        // getUserContracts already sorts by date, so just return the first one
        return contracts.length > 0 ? contracts[0] : null;
      }),
      catchError(error => {
        console.error('Error getting latest contract:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Get all contracts (admin only)
   */
  getAllContracts(): Observable<FirebaseContract[]> {
    const contractsRef = collection(this.firestore, FIREBASE_COLLECTIONS.CONTRACTS);

    return from(getDocs(contractsRef)).pipe(
      map(querySnapshot => {
        const contracts = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as FirebaseContract));

        // Sort manually by generatedDate (descending - newest first)
        return contracts.sort((a, b) => {
          const dateA = a.generatedDate?.toDate?.() || new Date(0);
          const dateB = b.generatedDate?.toDate?.() || new Date(0);
          return dateB.getTime() - dateA.getTime();
        });
      }),
      catchError(error => {
        console.error('Error getting all contracts:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Get all form submissions (admin only)
   */
  getAllFormSubmissions(): Observable<FirebaseFormSubmission[]> {
    const submissionsRef = collection(this.firestore, FIREBASE_COLLECTIONS.FORM_SUBMISSIONS);

    return from(getDocs(submissionsRef)).pipe(
      map(querySnapshot => {
        const submissions = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as FirebaseFormSubmission));

        // Sort manually by submittedAt (descending - newest first)
        return submissions.sort((a, b) => {
          const dateA = a.submittedAt?.toDate?.() || new Date(0);
          const dateB = b.submittedAt?.toDate?.() || new Date(0);
          return dateB.getTime() - dateA.getTime();
        });
      }),
      catchError(error => {
        console.error('Error getting all form submissions:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Generate contract from form submission data
   */
  generateContractFromSubmission(submissionId: string): Observable<string> {
    return this.currentUser$.pipe(
      switchMap(user => {
        if (!user) {
          return throwError(() => new Error('User not authenticated'));
        }

        // Get the form submission
        const submissionRef = doc(this.firestore, FIREBASE_COLLECTIONS.FORM_SUBMISSIONS, submissionId);
        return from(getDoc(submissionRef));
      }),
      switchMap(submissionDoc => {
        if (!submissionDoc.exists()) {
          return throwError(() => new Error('Form submission not found'));
        }

        const submissionData = submissionDoc.data() as FirebaseFormSubmission;

        // Generate contract using the contract generation service
        // Note: You'll need to inject ContractGenerationService here
        // For now, we'll create a basic contract structure

        const contractData: Omit<FirebaseContract, 'id'> = {
          contractId: `SV-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`.toUpperCase(),
          policyNumber: `SV${new Date().getFullYear()}${Math.random().toString().substr(2, 8)}`,
          userId: submissionData.userId,
          formSubmissionId: submissionId,
          applicantInfo: {
            fullName: submissionData.formData['full_name'] || 'Not Provided',
            dateOfBirth: submissionData.formData['birth_date'] || '',
            age: this.calculateAge(new Date(submissionData.formData['birth_date'])),
            sex: submissionData.formData['sex'] || '',
            height: `${submissionData.formData['height']} cm`,
            weight: `${submissionData.formData['weight']} kg`,
            smoker: submissionData.formData['smoker'] || false,
            healthConditions: submissionData.formData['health_conditions'] || false
          },
          coverageDetails: {
            coverageAmount: submissionData.formData['coverage_amount'] || 500000,
            termLength: submissionData.formData['term_length'] || 20,
            policyType: 'Term Life Insurance',
            riderOptions: []
          },
          beneficiaryInfo: {
            primaryBeneficiary: submissionData.formData['beneficiary_name'] || '',
            relationship: submissionData.formData['beneficiary_relationship'] || '',
            percentage: 100
          },
          premiumInfo: {
            monthlyPremium: this.calculatePremium(submissionData.formData),
            annualPremium: this.calculatePremium(submissionData.formData) * 12,
            paymentFrequency: 'Monthly',
            premiumClass: 'Standard'
          },
          termsAndConditions: [
            'This policy is issued subject to the payment of the first premium.',
            'Coverage begins on the effective date shown in the policy schedule.',
            'Premiums are due monthly and must be paid within the grace period.'
          ],
          generatedDate: serverTimestamp() as Timestamp,
          effectiveDate: serverTimestamp() as Timestamp,
          status: 'active'
        };

        // Save the contract
        const contractsRef = collection(this.firestore, FIREBASE_COLLECTIONS.CONTRACTS);
        return from(addDoc(contractsRef, contractData));
      }),
      map(docRef => docRef.id),
      catchError(error => {
        console.error('Error generating contract from submission:', error);
        return throwError(() => error);
      })
    );
  }

  private calculateAge(birthDate: Date): number {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  }

  private calculatePremium(formData: any): number {
    let basePremium = 50;

    const age = this.calculateAge(new Date(formData['birth_date']));
    if (age > 40) basePremium *= 1.5;
    if (age > 50) basePremium *= 2;

    const coverageFactor = (formData['coverage_amount'] || 500000) / 100000;
    basePremium *= coverageFactor;

    if (formData['smoker']) basePremium *= 2;
    if (formData['sex'] === 'male') basePremium *= 1.1;
    if (formData['health_conditions']) basePremium *= 1.3;

    return Math.round(basePremium * 100) / 100;
  }
}
