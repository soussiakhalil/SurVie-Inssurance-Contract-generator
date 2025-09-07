import { Injectable } from '@angular/core';
import { Firestore, collection, doc, addDoc, updateDoc, deleteDoc, getDocs, getDoc, query, where, orderBy, limit } from '@angular/fire/firestore';
import { Observable, from, map, catchError, of } from 'rxjs';
import { BrokerProfile, BrokerSearchCriteria, BrokerSearchResult, THIRD_PARTY_COLLECTIONS } from '../models/third-party.models';
import { MockDataService } from './mock-data.service';

@Injectable({
  providedIn: 'root'
})
export class BrokerService {
  // Set to true to use mock data for faster testing
  private useMockData = true;

  constructor(
    private firestore: Firestore,
    private mockDataService: MockDataService
  ) { }

  /**
   * Create a new broker profile
   */
  createBrokerProfile(brokerData: Omit<BrokerProfile, 'id' | 'createdAt' | 'updatedAt'>): Observable<string> {
    const brokersRef = collection(this.firestore, THIRD_PARTY_COLLECTIONS.BROKERS);
    const brokerWithTimestamps = {
      ...brokerData,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    return from(addDoc(brokersRef, brokerWithTimestamps)).pipe(
      map(docRef => docRef.id),
      catchError(error => {
        console.error('Error creating broker profile:', error);
        throw error;
      })
    );
  }

  /**
   * Get broker profile by ID
   */
  getBrokerProfile(brokerId: string): Observable<BrokerProfile | null> {
    const brokerRef = doc(this.firestore, THIRD_PARTY_COLLECTIONS.BROKERS, brokerId);

    return from(getDoc(brokerRef)).pipe(
      map(docSnap => {
        if (docSnap.exists()) {
          return { id: docSnap.id, ...docSnap.data() } as BrokerProfile;
        }
        return null;
      }),
      catchError(error => {
        console.error('Error getting broker profile:', error);
        return of(null);
      })
    );
  }

  /**
   * Get broker profile by user ID
   */
  getBrokerByUserId(userId: string): Observable<BrokerProfile | null> {
    const brokersRef = collection(this.firestore, THIRD_PARTY_COLLECTIONS.BROKERS);
    const q = query(brokersRef, where('userId', '==', userId), limit(1));

    return from(getDocs(q)).pipe(
      map(querySnapshot => {
        if (!querySnapshot.empty) {
          const doc = querySnapshot.docs[0];
          return { id: doc.id, ...doc.data() } as BrokerProfile;
        }
        return null;
      }),
      catchError(error => {
        console.error('Error getting broker by user ID:', error);
        return of(null);
      })
    );
  }

  /**
   * Update broker profile
   */
  updateBrokerProfile(brokerId: string, updates: Partial<BrokerProfile>): Observable<void> {
    const brokerRef = doc(this.firestore, THIRD_PARTY_COLLECTIONS.BROKERS, brokerId);
    const updatesWithTimestamp = {
      ...updates,
      updatedAt: new Date()
    };

    return from(updateDoc(brokerRef, updatesWithTimestamp)).pipe(
      catchError(error => {
        console.error('Error updating broker profile:', error);
        throw error;
      })
    );
  }

  /**
   * Delete broker profile
   */
  deleteBrokerProfile(brokerId: string): Observable<void> {
    const brokerRef = doc(this.firestore, THIRD_PARTY_COLLECTIONS.BROKERS, brokerId);

    return from(deleteDoc(brokerRef)).pipe(
      catchError(error => {
        console.error('Error deleting broker profile:', error);
        throw error;
      })
    );
  }

  /**
   * Search brokers based on criteria
   */
  searchBrokers(criteria: BrokerSearchCriteria): Observable<BrokerSearchResult[]> {
    if (this.useMockData) {
      return this.mockDataService.searchMockBrokers(
        criteria.searchTerm,
        criteria.location?.state
      ).pipe(
        map(brokers => {
          // Apply additional filtering
          let filteredBrokers = brokers;

          if (criteria.specializations && criteria.specializations.length > 0) {
            filteredBrokers = filteredBrokers.filter(broker =>
              criteria.specializations!.some(spec =>
                broker.specializations.includes(spec)
              )
            );
          }

          if (criteria.minRating) {
            filteredBrokers = filteredBrokers.filter(broker =>
              (broker.rating || 0) >= criteria.minRating!
            );
          }

          if (criteria.minExperience) {
            filteredBrokers = filteredBrokers.filter(broker =>
              broker.yearsOfExperience >= criteria.minExperience!
            );
          }

          if (criteria.isVerified !== undefined) {
            filteredBrokers = filteredBrokers.filter(broker =>
              broker.isVerified === criteria.isVerified
            );
          }

          // Convert to search results with match scores
          return filteredBrokers.map(broker => ({
            broker,
            matchScore: this.calculateMatchScore(broker, criteria)
          }));
        })
      );
    }

    // Original Firebase implementation
    const brokersRef = collection(this.firestore, THIRD_PARTY_COLLECTIONS.BROKERS);
    let q = query(brokersRef, where('isActive', '==', true));

    // Add filters based on criteria
    if (criteria.isVerified !== undefined) {
      q = query(q, where('isVerified', '==', criteria.isVerified));
    }

    if (criteria.location?.state) {
      q = query(q, where('businessAddress.state', '==', criteria.location.state));
    }

    if (criteria.minRating) {
      q = query(q, where('rating', '>=', criteria.minRating));
    }

    if (criteria.minExperience) {
      q = query(q, where('yearsOfExperience', '>=', criteria.minExperience));
    }

    // Order by rating (descending) and then by experience
    q = query(q, orderBy('rating', 'desc'), orderBy('yearsOfExperience', 'desc'));

    return from(getDocs(q)).pipe(
      map(querySnapshot => {
        const brokers = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as BrokerProfile));

        // Apply additional filtering that can't be done in Firestore
        let filteredBrokers = brokers;

        if (criteria.specializations && criteria.specializations.length > 0) {
          filteredBrokers = filteredBrokers.filter(broker =>
            criteria.specializations!.some(spec =>
              broker.specializations.includes(spec)
            )
          );
        }

        if (criteria.searchTerm) {
          const searchTerm = criteria.searchTerm.toLowerCase();
          filteredBrokers = filteredBrokers.filter(broker =>
            broker.contactInfo.email.toLowerCase().includes(searchTerm) ||
            broker.licenseNumber.toLowerCase().includes(searchTerm) ||
            (broker.companyName && broker.companyName.toLowerCase().includes(searchTerm))
          );
        }

        // Convert to search results with match scores
        return filteredBrokers.map(broker => ({
          broker,
          matchScore: this.calculateMatchScore(broker, criteria)
        }));
      }),
      catchError(error => {
        console.error('Error searching brokers:', error);
        return of([]);
      })
    );
  }

  /**
   * Get all active brokers
   */
  getAllActiveBrokers(): Observable<BrokerProfile[]> {
    if (this.useMockData) {
      return this.mockDataService.getMockBrokers();
    }

    const brokersRef = collection(this.firestore, THIRD_PARTY_COLLECTIONS.BROKERS);
    const q = query(
      brokersRef,
      where('isActive', '==', true),
      orderBy('rating', 'desc'),
      orderBy('yearsOfExperience', 'desc')
    );

    return from(getDocs(q)).pipe(
      map(querySnapshot =>
        querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as BrokerProfile))
      ),
      catchError(error => {
        console.error('Error getting all active brokers:', error);
        return of([]);
      })
    );
  }

  /**
   * Get top-rated brokers
   */
  getTopRatedBrokers(limitCount: number = 10): Observable<BrokerProfile[]> {
    if (this.useMockData) {
      return this.mockDataService.getTopRatedMockBrokers(limitCount);
    }

    const brokersRef = collection(this.firestore, THIRD_PARTY_COLLECTIONS.BROKERS);
    const q = query(
      brokersRef,
      where('isActive', '==', true),
      where('isVerified', '==', true),
      orderBy('rating', 'desc'),
      orderBy('reviewCount', 'desc'),
      limit(limitCount)
    );

    return from(getDocs(q)).pipe(
      map(querySnapshot =>
        querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as BrokerProfile))
      ),
      catchError(error => {
        console.error('Error getting top-rated brokers:', error);
        return of([]);
      })
    );
  }

  /**
   * Calculate match score for broker search results
   */
  private calculateMatchScore(broker: BrokerProfile, criteria: BrokerSearchCriteria): number {
    let score = 0;

    // Base score from rating
    if (broker.rating) {
      score += broker.rating * 20; // Max 100 points from rating
    }

    // Experience bonus
    score += Math.min(broker.yearsOfExperience * 2, 20); // Max 20 points from experience

    // Verification bonus
    if (broker.isVerified) {
      score += 10;
    }

    // Specialization match bonus
    if (criteria.specializations && criteria.specializations.length > 0) {
      const matchingSpecs = criteria.specializations.filter(spec =>
        broker.specializations.includes(spec)
      );
      score += matchingSpecs.length * 5; // 5 points per matching specialization
    }

    // Location match bonus
    if (criteria.location?.state && broker.businessAddress.state === criteria.location.state) {
      score += 15;
    }

    return Math.min(score, 100); // Cap at 100
  }

  /**
   * Verify broker license (placeholder for external API integration)
   */
  verifyBrokerLicense(licenseNumber: string, state: string): Observable<boolean> {
    // In a real implementation, this would call an external license verification API
    console.log(`Verifying license ${licenseNumber} in ${state}`);

    // Simulate verification process
    return of(true).pipe(
      map(() => {
        // Mock verification logic
        return licenseNumber.length >= 6 && state.length === 2;
      }),
      catchError(() => of(false))
    );
  }

  /**
   * Get all brokers (admin only)
   */
  getAllBrokers(): Observable<BrokerProfile[]> {
    if (this.useMockData) {
      return this.mockDataService.getMockBrokers();
    }

    const brokersRef = collection(this.firestore, THIRD_PARTY_COLLECTIONS.BROKERS);
    const q = query(brokersRef, orderBy('companyName'));

    return from(getDocs(q)).pipe(
      map(querySnapshot =>
        querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as BrokerProfile))
      ),
      catchError(error => {
        console.error('Error getting all brokers:', error);
        return of([]);
      })
    );
  }

  /**
   * Remove broker (admin only)
   */
  removeBroker(brokerId: string): Observable<void> {
    const brokerRef = doc(this.firestore, THIRD_PARTY_COLLECTIONS.BROKERS, brokerId);
    
    return from(deleteDoc(brokerRef)).pipe(
      catchError(error => {
        console.error('Error removing broker:', error);
        throw error;
      })
    );
  }
}
