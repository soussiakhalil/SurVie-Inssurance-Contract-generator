import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import { map } from 'rxjs/operators';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDocs, 
  getDoc,
  addDoc,
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  DocumentData,
  QueryDocumentSnapshot
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { FirebaseUser, FirebaseContract, FirebaseFormSubmission } from '../models/firebase-form.models';

export interface AdminStats {
  totalUsers: number;
  totalContracts: number;
  totalApplications: number;
  totalBrokers: number;
  activeUsers: number;
  pendingApplications: number;
  monthlyRevenue: number;
  userGrowthRate: number;
}

export interface UserManagementData {
  users: FirebaseUser[];
  totalCount: number;
  hasMore: boolean;
}

export interface ContractManagementData {
  contracts: FirebaseContract[];
  totalCount: number;
  hasMore: boolean;
}

export interface ApplicationManagementData {
  applications: FirebaseFormSubmission[];
  totalCount: number;
  hasMore: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private db = getFirestore();
  private auth = getAuth();

  constructor() {}

  // User Management
  createUser(userData: { email: string; displayName?: string; role?: FirebaseUser['role']; isActive?: boolean }): Observable<string> {
    const usersRef = collection(this.db, 'users');
    const payload: Omit<FirebaseUser, 'uid'> = {
      email: userData.email,
      displayName: userData.displayName || '',
      photoURL: null,
      emailVerified: false,
      createdAt: serverTimestamp() as any,
      lastLoginAt: serverTimestamp() as any,
      role: userData.role || 'user',
      isActive: userData.isActive ?? true,
      profile: {}
    };
    return from(addDoc(usersRef, payload)).pipe(map(ref => ref.id));
  }

  getAllUsers(): Observable<FirebaseUser[]> {
    return from(getDocs(collection(this.db, 'users')))
      .pipe(
        map(snapshot => 
          snapshot.docs.map(doc => ({
            uid: doc.id,
            ...doc.data()
          } as FirebaseUser))
        )
      );
  }

  getUsersWithPagination(
    pageSize: number = 20,
    lastDoc?: QueryDocumentSnapshot<DocumentData>
  ): Observable<UserManagementData> {
    let q = query(
      collection(this.db, 'users'),
      orderBy('createdAt', 'desc'),
      limit(pageSize)
    );

    if (lastDoc) {
      q = query(q, startAfter(lastDoc));
    }

    return from(getDocs(q)).pipe(
      map(snapshot => {
        const users = snapshot.docs.map(doc => ({
          uid: doc.id,
          ...doc.data()
        } as FirebaseUser));

        const hasMore = snapshot.docs.length === pageSize;
        const lastVisible = snapshot.docs[snapshot.docs.length - 1];

        return {
          users,
          totalCount: users.length,
          hasMore,
          lastDoc: lastVisible
        };
      })
    );
  }

  updateUserRole(userId: string, newRole: string): Observable<void> {
    const userRef = doc(this.db, 'users', userId);
    return from(updateDoc(userRef, { role: newRole }));
  }

  updateUser(userId: string, updates: Partial<FirebaseUser>): Observable<void> {
    const userRef = doc(this.db, 'users', userId);
    return from(updateDoc(userRef, updates as any));
  }

  updateUserStatus(userId: string, newStatus: string): Observable<void> {
    const userRef = doc(this.db, 'users', userId);
    return from(updateDoc(userRef, { status: newStatus }));
  }

  deleteUser(userId: string): Observable<void> {
    const userRef = doc(this.db, 'users', userId);
    return from(deleteDoc(userRef));
  }

  searchUsers(searchTerm: string): Observable<FirebaseUser[]> {
    return from(getDocs(collection(this.db, 'users')))
      .pipe(
        map(snapshot => 
          snapshot.docs
            .map(doc => ({
              uid: doc.id,
              ...doc.data()
            } as FirebaseUser))
            .filter(user => 
              user.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
              user.email.toLowerCase().includes(searchTerm.toLowerCase())
            )
        )
      );
  }

  // Contract Management
  getAllContracts(): Observable<FirebaseContract[]> {
    return from(getDocs(collection(this.db, 'contracts')))
      .pipe(
        map(snapshot => 
          snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          } as FirebaseContract))
        )
      );
  }

  getContractsWithPagination(
    pageSize: number = 20,
    lastDoc?: QueryDocumentSnapshot<DocumentData>
  ): Observable<ContractManagementData> {
    let q = query(
      collection(this.db, 'contracts'),
      orderBy('effectiveDate', 'desc'),
      limit(pageSize)
    );

    if (lastDoc) {
      q = query(q, startAfter(lastDoc));
    }

    return from(getDocs(q)).pipe(
      map(snapshot => {
        const contracts = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as FirebaseContract));

        const hasMore = snapshot.docs.length === pageSize;
        const lastVisible = snapshot.docs[snapshot.docs.length - 1];

        return {
          contracts,
          totalCount: contracts.length,
          hasMore,
          lastDoc: lastVisible
        };
      })
    );
  }

  getContractsByStatus(status: string): Observable<FirebaseContract[]> {
    const q = query(
      collection(this.db, 'contracts'),
      where('status', '==', status)
    );

    return from(getDocs(q))
      .pipe(
        map(snapshot => 
          snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          } as FirebaseContract))
        )
      );
  }

  updateContractStatus(contractId: string, newStatus: string): Observable<void> {
    const contractRef = doc(this.db, 'contracts', contractId);
    return from(updateDoc(contractRef, { status: newStatus }));
  }

  deleteContract(contractId: string): Observable<void> {
    const contractRef = doc(this.db, 'contracts', contractId);
    return from(deleteDoc(contractRef));
  }

  getContractById(contractId: string): Observable<FirebaseContract | null> {
    const contractRef = doc(this.db, 'contracts', contractId);
    return from(getDoc(contractRef)).pipe(
      map(snap => (snap.exists() ? ({ id: snap.id, ...snap.data() } as FirebaseContract) : null))
    );
  }

  updateContract(contractId: string, updates: Partial<FirebaseContract>): Observable<void> {
    const contractRef = doc(this.db, 'contracts', contractId);
    return from(updateDoc(contractRef, updates as any));
  }

  // Application Management
  getAllApplications(): Observable<FirebaseFormSubmission[]> {
    return from(getDocs(collection(this.db, 'formSubmissions')))
      .pipe(
        map(snapshot => 
          snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          } as FirebaseFormSubmission))
        )
      );
  }

  getApplicationsWithPagination(
    pageSize: number = 20,
    lastDoc?: QueryDocumentSnapshot<DocumentData>
  ): Observable<ApplicationManagementData> {
    let q = query(
      collection(this.db, 'formSubmissions'),
      orderBy('submittedAt', 'desc'),
      limit(pageSize)
    );

    if (lastDoc) {
      q = query(q, startAfter(lastDoc));
    }

    return from(getDocs(q)).pipe(
      map(snapshot => {
        const applications = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as FirebaseFormSubmission));

        const hasMore = snapshot.docs.length === pageSize;
        const lastVisible = snapshot.docs[snapshot.docs.length - 1];

        return {
          applications,
          totalCount: applications.length,
          hasMore,
          lastDoc: lastVisible
        };
      })
    );
  }

  getApplicationsByStatus(status: string): Observable<FirebaseFormSubmission[]> {
    const q = query(
      collection(this.db, 'formSubmissions'),
      where('status', '==', status)
    );

    return from(getDocs(q))
      .pipe(
        map(snapshot => 
          snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          } as FirebaseFormSubmission))
        )
      );
  }

  approveApplication(applicationId: string): Observable<void> {
    const appRef = doc(this.db, 'formSubmissions', applicationId);
    return from(updateDoc(appRef, { 
      status: 'approved',
      approvedAt: new Date(),
      approvedBy: this.auth.currentUser?.uid
    }));
  }

  rejectApplication(applicationId: string): Observable<void> {
    const appRef = doc(this.db, 'formSubmissions', applicationId);
    return from(updateDoc(appRef, { 
      status: 'rejected',
      rejectedAt: new Date(),
      rejectedBy: this.auth.currentUser?.uid
    }));
  }

  updateApplicationStatus(applicationId: string, newStatus: string): Observable<void> {
    const appRef = doc(this.db, 'formSubmissions', applicationId);
    return from(updateDoc(appRef, { 
      status: newStatus,
      updatedAt: new Date(),
      updatedBy: this.auth.currentUser?.uid
    }));
  }

  // Analytics and Statistics
  getDashboardStats(): Observable<AdminStats> {
    return from(Promise.all([
      this.getAllUsers().toPromise(),
      this.getAllContracts().toPromise(),
      this.getAllApplications().toPromise()
    ])).pipe(
      map(([users, contracts, applications]) => {
        const totalUsers = users?.length || 0;
        const totalContracts = contracts?.length || 0;
        const totalApplications = applications?.length || 0;
        
        const activeUsers = users?.filter(u => u.isActive).length || 0;
        const pendingApplications = applications?.filter(a => a.status === 'submitted').length || 0;
        
        // Calculate monthly revenue (placeholder logic)
        const monthlyRevenue = contracts
          ?.filter(c => c.status === 'active')
          ?.reduce((sum, c) => sum + (c.premiumInfo?.monthlyPremium || 0), 0) || 0;
        
        // Calculate user growth rate (placeholder logic)
        const userGrowthRate = 0.15; // 15% monthly growth

        return {
          totalUsers,
          totalContracts,
          totalApplications,
          totalBrokers: 0, // Will be implemented when broker service is available
          activeUsers,
          pendingApplications,
          monthlyRevenue,
          userGrowthRate
        };
      })
    );
  }

  // System Settings
  getSystemSettings(): Observable<any> {
    return from(getDocs(collection(this.db, 'systemSettings')))
      .pipe(
        map(snapshot => {
          const settings: any = {};
          snapshot.docs.forEach(doc => {
            settings[doc.id] = doc.data();
          });
          return settings;
        })
      );
  }

  updateSystemSettings(settings: any): Observable<void> {
    const settingsRef = doc(this.db, 'systemSettings', 'general');
    return from(updateDoc(settingsRef, settings));
  }

  // Maintenance Mode
  setMaintenanceMode(enabled: boolean): Observable<void> {
    const settingsRef = doc(this.db, 'systemSettings', 'maintenance');
    return from(updateDoc(settingsRef, { 
      enabled,
      updatedAt: new Date(),
      updatedBy: this.auth.currentUser?.uid
    }));
  }

  getMaintenanceMode(): Observable<boolean> {
    const settingsRef = doc(this.db, 'systemSettings', 'maintenance');
    return from(getDocs(collection(this.db, 'systemSettings')))
      .pipe(
        map(snapshot => {
          const maintenanceDoc = snapshot.docs.find(doc => doc.id === 'maintenance');
          return maintenanceDoc?.data()?.['enabled'] || false;
        })
      );
  }

  // User Activity Monitoring
  getUserActivity(userId: string): Observable<any[]> {
    const q = query(
      collection(this.db, 'userActivity'),
      where('userId', '==', userId),
      orderBy('timestamp', 'desc'),
      limit(50)
    );

    return from(getDocs(q))
      .pipe(
        map(snapshot => 
          snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }))
        )
      );
  }

  // Audit Log
  getAuditLog(
    startDate?: Date,
    endDate?: Date,
    action?: string,
    userId?: string
  ): Observable<any[]> {
    let q = query(
      collection(this.db, 'auditLog'),
      orderBy('timestamp', 'desc'),
      limit(100)
    );

    if (action) {
      q = query(q, where('action', '==', action));
    }

    if (userId) {
      q = query(q, where('userId', '==', userId));
    }

    return from(getDocs(q))
      .pipe(
        map(snapshot => 
          snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }))
        )
      );
  }

  // Bulk Operations
  bulkUpdateUserRoles(userIds: string[], newRole: string): Observable<void[]> {
    const updates = userIds.map(userId => 
      this.updateUserRole(userId, newRole).toPromise()
    );
    return from(Promise.all(updates));
  }

  bulkUpdateContractStatuses(contractIds: string[], newStatus: string): Observable<void[]> {
    const updates = contractIds.map(contractId => 
      this.updateContractStatus(contractId, newStatus).toPromise()
    );
    return from(Promise.all(updates));
  }

  // Data Export
  exportUsersData(): Observable<string> {
    return this.getAllUsers().pipe(
      map(users => {
        const csvData = users.map(user => ({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          role: user.role,
          isActive: user.isActive,
          createdAt: user.createdAt?.toDate?.() || user.createdAt
        }));
        
        const csv = this.convertToCSV(csvData);
        return csv;
      })
    );
  }

  exportContractsData(): Observable<string> {
    return this.getAllContracts().pipe(
      map(contracts => {
        const csvData = contracts.map(contract => ({
          id: contract.id,
          policyNumber: contract.policyNumber,
          status: contract.status,
          coverageAmount: contract.coverageDetails?.coverageAmount,
          monthlyPremium: contract.premiumInfo?.monthlyPremium,
          effectiveDate: contract.effectiveDate?.toDate?.() || contract.effectiveDate
        }));
        
        const csv = this.convertToCSV(csvData);
        return csv;
      })
    );
  }

  private convertToCSV(data: any[]): string {
    if (data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const value = row[header];
          if (typeof value === 'string' && value.includes(',')) {
            return `"${value}"`;
          }
          return value || '';
        }).join(',')
      )
    ];
    
    return csvRows.join('\n');
  }
}
