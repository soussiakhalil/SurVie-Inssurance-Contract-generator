import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FirebaseFormService } from '../services/firebase-form.service';
import { FirebaseContract } from '../models/firebase-form.models';

@Component({
  selector: 'app-contracts-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="contracts-page">
      <div class="container">
        <div class="page-header">
          <h1>My Contracts</h1>
          <p>Review all contracts you have submitted.</p>
        </div>

        <div *ngIf="isLoading" class="loading">
          <div class="spinner"></div>
          <p>Loading your contracts...</p>
        </div>

        <div *ngIf="!isLoading && contracts.length === 0" class="empty-state">
          <p>You have not created any contracts yet.</p>
          <button class="btn btn-primary" (click)="startNewApplication()">Start New Application</button>
        </div>

        <div *ngIf="!isLoading && contracts.length > 0" class="contracts-grid">
          <div class="contract-card" *ngFor="let contract of contracts">
            <div class="card-header">
              <h3>{{ contract.policyNumber }}</h3>
              <span class="status" [class]="'status-' + contract.status">{{ contract.status | titlecase }}</span>
            </div>
            <div class="card-body">
              <div class="row"><span>Contract ID:</span><span>{{ contract.contractId }}</span></div>
              <div class="row"><span>Coverage:</span><span>\${{ contract.coverageDetails.coverageAmount | number }}</span></div>
              <div class="row"><span>Monthly Premium:</span><span>\${{ contract.premiumInfo.monthlyPremium }}</span></div>
              <div class="row"><span>Effective Date:</span><span>{{ contract.effectiveDate.toDate() | date:'mediumDate' }}</span></div>
            </div>
            <div class="card-actions">
              <button class="btn btn-secondary" (click)="view(contract.id!)">View</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .container { max-width: 1024px; margin: 0 auto; padding: 1.5rem; }
      .page-header h1 { margin: 0 0 .25rem; }
      .page-header p { margin: 0 0 1rem; color: #555; }
      .loading { display: grid; gap: .5rem; place-items: center; padding: 2rem 0; }
      .spinner { width: 28px; height: 28px; border: 3px solid #e5e7eb; border-top-color: #e31e24; border-radius: 50%; animation: spin 1s linear infinite; }
      @keyframes spin { to { transform: rotate(360deg); } }
      .empty-state { padding: 2rem 0; }
      .contracts-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; }
      .contract-card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 1rem; background: white; }
      .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: .5rem; }
      .status { padding: .125rem .5rem; border-radius: 999px; font-size: .75rem; background: #eef2ff; color: #3730a3; }
      .status-active { background: #ecfdf5; color: #065f46; }
      .status-draft { background: #fef3c7; color: #92400e; }
      .status-cancelled { background: #fee2e2; color: #991b1b; }
      .card-body .row { display: flex; justify-content: space-between; padding: .25rem 0; font-size: .9rem; }
      .card-actions { margin-top: .75rem; display: flex; justify-content: flex-end; }
      .btn { padding: .5rem .75rem; border-radius: 6px; border: 1px solid transparent; cursor: pointer; }
      .btn-primary { background: #e31e24; color: white; }
      .btn-secondary { background: #111827; color: white; }
    `
  ]
})
export class ContractsListComponent implements OnInit {
  contracts: FirebaseContract[] = [];
  isLoading = true;

  constructor(
    private firebaseFormService: FirebaseFormService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.firebaseFormService.getUserContracts().subscribe({
      next: (contracts) => {
        this.contracts = contracts;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  view(contractId: string) {
    this.router.navigate(['/contract-preview'], { queryParams: { contractId } });
  }

  startNewApplication() {
    this.router.navigate(['/apply']);
  }
}



