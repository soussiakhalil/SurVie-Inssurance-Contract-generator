import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AdminService } from '../../services/admin.service';
import { BrokerService } from '../../services/broker.service';
import { ThirdPartyService } from '../../services/third-party.service';
import { FirebaseFormService } from '../../services/firebase-form.service';
import { FirebaseUser, FirebaseContract, FirebaseFormSubmission } from '../../models/firebase-form.models';
import { BrokerProfile } from '../../models/third-party.models';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
    templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss'
})
export class AdminDashboardComponent implements OnInit, OnDestroy {
  // Tab management
  activeTab = 'users';
  tabs = [
    { id: 'users', label: '👥 Users' },
    { id: 'contracts', label: '📋 Contracts' },
    { id: 'applications', label: '📝 Applications' },
    { id: 'brokers', label: '🏢 Brokers' },
    { id: 'settings', label: '⚙️ Settings' },
    { id: 'analytics', label: '📊 Analytics' }
  ];

  // Data properties
  users: FirebaseUser[] = [];
  contracts: FirebaseContract[] = [];
  applications: FirebaseFormSubmission[] = [];
  brokers: BrokerProfile[] = [];
  
  // Filter properties
  userSearchTerm = '';
  contractStatusFilter = '';
  applicationStatusFilter = '';
  
  // Statistics
  totalUsers = 0;
  totalContracts = 0;
  totalApplications = 0;
  totalBrokers = 0;
  
  // Settings properties
  platformName = 'SurVie Insurance';
  maintenanceMode = false;
  smtpServer = '';
  smtpPort = 587;
  sessionTimeout = 30;
  require2FA = true;
  
  // Analytics properties
  startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  endDate = new Date().toISOString().split('T')[0];
  
  private destroy$ = new Subject<void>();

  constructor(
    private adminService: AdminService,
    private brokerService: BrokerService,
    private thirdPartyService: ThirdPartyService,
    private firebaseFormService: FirebaseFormService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadDashboardData();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadDashboardData() {
    // Load users
    this.adminService.getAllUsers()
      .pipe(takeUntil(this.destroy$))
      .subscribe(users => {
        this.users = users;
        this.totalUsers = users.length;
      });

    // Load contracts
    this.firebaseFormService.getAllContracts()
      .pipe(takeUntil(this.destroy$))
      .subscribe(contracts => {
        this.contracts = contracts;
        this.totalContracts = contracts.length;
      });

    // Load applications
    this.firebaseFormService.getAllFormSubmissions()
      .pipe(takeUntil(this.destroy$))
      .subscribe(applications => {
        this.applications = applications;
        this.totalApplications = applications.length;
      });

    // Load brokers
    this.brokerService.getAllBrokers()
      .pipe(takeUntil(this.destroy$))
      .subscribe(brokers => {
        this.brokers = brokers;
        this.totalBrokers = brokers.length;
      });
  }

  // Tab management
  setActiveTab(tabId: string) {
    this.activeTab = tabId;
  }

  // User management
  get filteredUsers(): FirebaseUser[] {
    if (!this.userSearchTerm) return this.users;
    return this.users.filter(user => 
      user.displayName?.toLowerCase().includes(this.userSearchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(this.userSearchTerm.toLowerCase())
    );
  }

  getUserInitials(user: FirebaseUser): string {
    if (user.displayName) {
      return user.displayName.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    return user.email.charAt(0).toUpperCase();
  }

  updateUserRole(user: FirebaseUser, event: any) {
    const newRole = event.target.value;
    this.adminService.updateUserRole(user.uid!, newRole)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        user.role = newRole;
      });
  }

  createUser() {
    const email = prompt('Enter user email:');
    if (!email) { return; }
    const displayName = prompt('Enter display name (optional):') || undefined;
    const role = (prompt('Enter role (client|broker|admin|user):', 'client') || 'client').trim() as FirebaseUser['role'];
    this.adminService.createUser({ email, displayName, role }).pipe(takeUntil(this.destroy$)).subscribe((uid) => {
      // Immediately fetch and refresh list
      this.adminService.getAllUsers().pipe(takeUntil(this.destroy$)).subscribe(users => {
        this.users = users;
        this.totalUsers = users.length;
      });
    });
  }

  editUser(user: FirebaseUser) {
    const newDisplay = prompt('Update display name:', user.displayName || '') || user.displayName;
    const newActiveInput = prompt('Is Active? (true/false):', String(user.isActive ?? true));
    const newActive = newActiveInput ? newActiveInput.toLowerCase() === 'true' : user.isActive;
    this.adminService.updateUser(user.uid!, { displayName: newDisplay, isActive: newActive }).pipe(takeUntil(this.destroy$)).subscribe(() => {
      user.displayName = newDisplay;
      user.isActive = newActive as boolean;
    });
  }

  deleteUser(user: FirebaseUser) {
    if (confirm(`Are you sure you want to delete user ${user.displayName || user.email}?`)) {
      this.adminService.deleteUser(user.uid!)
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => {
          this.users = this.users.filter(u => u.uid !== user.uid);
          this.totalUsers--;
        });
    }
  }

  // Contract management
  get filteredContracts(): FirebaseContract[] {
    if (!this.contractStatusFilter) return this.contracts;
    return this.contracts.filter(contract => 
      contract.status === this.contractStatusFilter
    );
  }

  viewContract(contractId: string) {
    if (!contractId) {
      alert('Invalid contract ID');
      return;
    }
    this.router.navigate(['/contract-preview'], { queryParams: { contractId } });
  }

  editContract(contract: FirebaseContract) {
    const statusInput = prompt('Update status (draft|active|cancelled|expired):', contract.status) || contract.status;
    const allowedStatuses: Array<FirebaseContract['status']> = ['draft', 'active', 'cancelled', 'expired'];
    const newStatus: FirebaseContract['status'] = allowedStatuses.includes(statusInput as FirebaseContract['status'])
      ? (statusInput as FirebaseContract['status'])
      : contract.status;
    const newCoverageStr = prompt('Update coverage amount:', String(contract.coverageDetails?.coverageAmount || ''));
    const updates: Partial<FirebaseContract> = { status: newStatus };
    if (newCoverageStr && !isNaN(Number(newCoverageStr))) {
      updates.coverageDetails = { ...(contract.coverageDetails || { termLength: 0, policyType: '' }), coverageAmount: Number(newCoverageStr) } as any;
    }
    this.adminService.updateContract(contract.id!, updates).pipe(takeUntil(this.destroy$)).subscribe(() => {
      contract.status = newStatus as any;
      if (updates.coverageDetails) {
        contract.coverageDetails = updates.coverageDetails as any;
      }
    });
  }

  deleteContract(contract: FirebaseContract) {
    if (confirm(`Are you sure you want to delete contract ${contract.policyNumber}?`)) {
      this.adminService.deleteContract(contract.id!)
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => {
          this.contracts = this.contracts.filter(c => c.id !== contract.id);
          this.totalContracts--;
        });
    }
  }

  // Application management
  get filteredApplications(): FirebaseFormSubmission[] {
    if (!this.applicationStatusFilter) return this.applications;
    return this.applications.filter(app => 
      app.status === this.applicationStatusFilter
    );
  }

  reviewApplication(app: FirebaseFormSubmission) {
    // Implementation for reviewing application
    console.log('Review application:', app);
  }

  approveApplication(app: FirebaseFormSubmission) {
    this.adminService.approveApplication(app.id!)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        app.status = 'approved';
      });
  }

  rejectApplication(app: FirebaseFormSubmission) {
    this.adminService.rejectApplication(app.id!)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        app.status = 'rejected';
      });
  }

  // Broker management
  addBroker() {
    // Implementation for adding broker
    console.log('Add broker functionality');
  }

  editBroker(broker: BrokerProfile) {
    // Implementation for editing broker
    console.log('Edit broker:', broker);
  }

  removeBroker(broker: BrokerProfile) {
    if (confirm(`Are you sure you want to remove broker ${broker.companyName || 'this broker'}?`)) {
      this.brokerService.removeBroker(broker.id!)
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => {
          this.brokers = this.brokers.filter(b => b.id !== broker.id);
          this.totalBrokers--;
        });
    }
  }

  // Settings management
  savePlatformSettings() {
    // Implementation for saving platform settings
    console.log('Platform settings saved');
  }

  saveEmailSettings() {
    // Implementation for saving email settings
    console.log('Email settings saved');
  }

  saveSecuritySettings() {
    // Implementation for saving security settings
    console.log('Security settings saved');
  }

  // Analytics
  generateReport() {
    // Implementation for generating reports
    console.log('Generating report from', this.startDate, 'to', this.endDate);
  }
}
