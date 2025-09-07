import { Injectable } from '@angular/core';
import { Firestore, collection, doc, addDoc, updateDoc, deleteDoc, getDocs, getDoc, query, where, orderBy, limit } from '@angular/fire/firestore';
import { Observable, from, map, catchError, of } from 'rxjs';
import {
  ThirdPartyEntity,
  ThirdPartySearchCriteria,
  ThirdPartySearchResult,
  ContractPartyAssignment,
  ContractPartySummary,
  THIRD_PARTY_COLLECTIONS,
  ThirdPartyType
} from '../models/third-party.models';
import { MockDataService } from './mock-data.service';

@Injectable({
  providedIn: 'root'
})
export class ThirdPartyService {
  // Set to true to use mock data for faster testing
  private useMockData = true;

  constructor(
    private firestore: Firestore,
    private mockDataService: MockDataService
  ) { }

  /**
   * Create a new third-party entity
   */
  createThirdParty(thirdPartyData: Omit<ThirdPartyEntity, 'id' | 'createdAt' | 'updatedAt'>): Observable<string> {
    const thirdPartiesRef = collection(this.firestore, THIRD_PARTY_COLLECTIONS.THIRD_PARTIES);
    const thirdPartyWithTimestamps = {
      ...thirdPartyData,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    return from(addDoc(thirdPartiesRef, thirdPartyWithTimestamps)).pipe(
      map(docRef => docRef.id),
      catchError(error => {
        console.error('Error creating third party:', error);
        throw error;
      })
    );
  }

  /**
   * Get third-party entity by ID
   */
  getThirdParty(thirdPartyId: string): Observable<ThirdPartyEntity | null> {
    const thirdPartyRef = doc(this.firestore, THIRD_PARTY_COLLECTIONS.THIRD_PARTIES, thirdPartyId);

    return from(getDoc(thirdPartyRef)).pipe(
      map(docSnap => {
        if (docSnap.exists()) {
          return { id: docSnap.id, ...docSnap.data() } as ThirdPartyEntity;
        }
        return null;
      }),
      catchError(error => {
        console.error('Error getting third party:', error);
        return of(null);
      })
    );
  }

  /**
   * Update third-party entity
   */
  updateThirdParty(thirdPartyId: string, updates: Partial<ThirdPartyEntity>): Observable<void> {
    const thirdPartyRef = doc(this.firestore, THIRD_PARTY_COLLECTIONS.THIRD_PARTIES, thirdPartyId);
    const updatesWithTimestamp = {
      ...updates,
      updatedAt: new Date()
    };

    return from(updateDoc(thirdPartyRef, updatesWithTimestamp)).pipe(
      catchError(error => {
        console.error('Error updating third party:', error);
        throw error;
      })
    );
  }

  /**
   * Delete third-party entity
   */
  deleteThirdParty(thirdPartyId: string): Observable<void> {
    const thirdPartyRef = doc(this.firestore, THIRD_PARTY_COLLECTIONS.THIRD_PARTIES, thirdPartyId);

    return from(deleteDoc(thirdPartyRef)).pipe(
      catchError(error => {
        console.error('Error deleting third party:', error);
        throw error;
      })
    );
  }

  /**
   * Search third parties based on criteria
   */
  searchThirdParties(criteria: ThirdPartySearchCriteria): Observable<ThirdPartySearchResult[]> {
    if (this.useMockData) {
      return this.mockDataService.getMockThirdParties().pipe(
        map(thirdParties => {
          // Apply filtering
          let filteredThirdParties = thirdParties;

          if (criteria.type) {
            filteredThirdParties = filteredThirdParties.filter(tp => tp.type === criteria.type);
          }

          if (criteria.isVerified !== undefined) {
            filteredThirdParties = filteredThirdParties.filter(tp => tp.isVerified === criteria.isVerified);
          }

          if (criteria.location?.state) {
            filteredThirdParties = filteredThirdParties.filter(tp =>
              tp.address?.state === criteria.location!.state
            );
          }

          if (criteria.specializations && criteria.specializations.length > 0) {
            filteredThirdParties = filteredThirdParties.filter(thirdParty =>
              thirdParty.specializations &&
              criteria.specializations!.some(spec =>
                thirdParty.specializations!.includes(spec)
              )
            );
          }

          if (criteria.searchTerm) {
            const searchTerm = criteria.searchTerm.toLowerCase();
            filteredThirdParties = filteredThirdParties.filter(thirdParty =>
              thirdParty.name.toLowerCase().includes(searchTerm) ||
              thirdParty.contactInfo.email.toLowerCase().includes(searchTerm) ||
              (thirdParty.description && thirdParty.description.toLowerCase().includes(searchTerm))
            );
          }

          // Convert to search results with match scores
          return filteredThirdParties.map(thirdParty => ({
            thirdParty,
            matchScore: this.calculateMatchScore(thirdParty, criteria)
          }));
        })
      );
    }

    // Original Firebase implementation
    const thirdPartiesRef = collection(this.firestore, THIRD_PARTY_COLLECTIONS.THIRD_PARTIES);
    let q = query(thirdPartiesRef, where('isActive', '==', true));

    // Add filters based on criteria
    if (criteria.type) {
      q = query(q, where('type', '==', criteria.type));
    }

    if (criteria.isVerified !== undefined) {
      q = query(q, where('isVerified', '==', criteria.isVerified));
    }

    if (criteria.location?.state) {
      q = query(q, where('address.state', '==', criteria.location.state));
    }

    // Order by verification status and creation date
    q = query(q, orderBy('isVerified', 'desc'), orderBy('createdAt', 'desc'));

    return from(getDocs(q)).pipe(
      map(querySnapshot => {
        const thirdParties = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as ThirdPartyEntity));

        // Apply additional filtering
        let filteredThirdParties = thirdParties;

        if (criteria.specializations && criteria.specializations.length > 0) {
          filteredThirdParties = filteredThirdParties.filter(thirdParty =>
            thirdParty.specializations &&
            criteria.specializations!.some(spec =>
              thirdParty.specializations!.includes(spec)
            )
          );
        }

        if (criteria.searchTerm) {
          const searchTerm = criteria.searchTerm.toLowerCase();
          filteredThirdParties = filteredThirdParties.filter(thirdParty =>
            thirdParty.name.toLowerCase().includes(searchTerm) ||
            thirdParty.contactInfo.email.toLowerCase().includes(searchTerm) ||
            (thirdParty.description && thirdParty.description.toLowerCase().includes(searchTerm))
          );
        }

        // Convert to search results with match scores
        return filteredThirdParties.map(thirdParty => ({
          thirdParty,
          matchScore: this.calculateMatchScore(thirdParty, criteria)
        }));
      }),
      catchError(error => {
        console.error('Error searching third parties:', error);
        return of([]);
      })
    );
  }

  /**
   * Get third parties by type
   */
  getThirdPartiesByType(type: ThirdPartyType): Observable<ThirdPartyEntity[]> {
    const thirdPartiesRef = collection(this.firestore, THIRD_PARTY_COLLECTIONS.THIRD_PARTIES);
    const q = query(
      thirdPartiesRef,
      where('type', '==', type),
      where('isActive', '==', true),
      orderBy('isVerified', 'desc'),
      orderBy('name', 'asc')
    );

    return from(getDocs(q)).pipe(
      map(querySnapshot =>
        querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as ThirdPartyEntity))
      ),
      catchError(error => {
        console.error('Error getting third parties by type:', error);
        return of([]);
      })
    );
  }

  /**
   * Get all active third parties
   */
  getAllActiveThirdParties(): Observable<ThirdPartyEntity[]> {
    if (this.useMockData) {
      return this.mockDataService.getMockThirdParties();
    }

    const thirdPartiesRef = collection(this.firestore, THIRD_PARTY_COLLECTIONS.THIRD_PARTIES);
    const q = query(
      thirdPartiesRef,
      where('isActive', '==', true),
      orderBy('type', 'asc'),
      orderBy('name', 'asc')
    );

    return from(getDocs(q)).pipe(
      map(querySnapshot =>
        querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as ThirdPartyEntity))
      ),
      catchError(error => {
        console.error('Error getting all active third parties:', error);
        return of([]);
      })
    );
  }

  /**
   * Create contract party assignment
   */
  createContractPartyAssignment(assignment: Omit<ContractPartyAssignment, 'id' | 'assignedAt'>): Observable<string> {
    const assignmentsRef = collection(this.firestore, THIRD_PARTY_COLLECTIONS.CONTRACT_PARTY_ASSIGNMENTS);
    const assignmentWithTimestamp = {
      ...assignment,
      assignedAt: new Date()
    };

    return from(addDoc(assignmentsRef, assignmentWithTimestamp)).pipe(
      map(docRef => docRef.id),
      catchError(error => {
        console.error('Error creating contract party assignment:', error);
        throw error;
      })
    );
  }

  /**
   * Get contract party assignments by contract ID
   */
  getContractPartyAssignments(contractId: string): Observable<ContractPartyAssignment[]> {
    const assignmentsRef = collection(this.firestore, THIRD_PARTY_COLLECTIONS.CONTRACT_PARTY_ASSIGNMENTS);
    const q = query(
      assignmentsRef,
      where('contractId', '==', contractId),
      where('isActive', '==', true),
      orderBy('assignedAt', 'desc')
    );

    return from(getDocs(q)).pipe(
      map(querySnapshot =>
        querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as ContractPartyAssignment))
      ),
      catchError(error => {
        console.error('Error getting contract party assignments:', error);
        return of([]);
      })
    );
  }

  /**
   * Update contract party assignment
   */
  updateContractPartyAssignment(assignmentId: string, updates: Partial<ContractPartyAssignment>): Observable<void> {
    const assignmentRef = doc(this.firestore, THIRD_PARTY_COLLECTIONS.CONTRACT_PARTY_ASSIGNMENTS, assignmentId);

    return from(updateDoc(assignmentRef, updates)).pipe(
      catchError(error => {
        console.error('Error updating contract party assignment:', error);
        throw error;
      })
    );
  }

  /**
   * Remove contract party assignment
   */
  removeContractPartyAssignment(assignmentId: string): Observable<void> {
    return this.updateContractPartyAssignment(assignmentId, { isActive: false });
  }

  /**
   * Calculate match score for third-party search results
   */
  private calculateMatchScore(thirdParty: ThirdPartyEntity, criteria: ThirdPartySearchCriteria): number {
    let score = 0;

    // Base score for verification
    if (thirdParty.isVerified) {
      score += 30;
    }

    // Type match bonus
    if (criteria.type && thirdParty.type === criteria.type) {
      score += 25;
    }

    // Specialization match bonus
    if (criteria.specializations && criteria.specializations.length > 0 && thirdParty.specializations) {
      const matchingSpecs = criteria.specializations.filter(spec =>
        thirdParty.specializations!.includes(spec)
      );
      score += matchingSpecs.length * 10;
    }

    // Location match bonus
    if (criteria.location?.state && thirdParty.address?.state === criteria.location.state) {
      score += 15;
    }

    // Search term relevance
    if (criteria.searchTerm) {
      const searchTerm = criteria.searchTerm.toLowerCase();
      if (thirdParty.name.toLowerCase().includes(searchTerm)) {
        score += 20;
      }
      if (thirdParty.description && thirdParty.description.toLowerCase().includes(searchTerm)) {
        score += 10;
      }
    }

    return Math.min(score, 100); // Cap at 100
  }
}
