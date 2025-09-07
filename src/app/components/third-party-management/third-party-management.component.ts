import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ThirdPartyService } from '../../services/third-party.service';
import {
  ThirdPartyEntity,
  ThirdPartySearchCriteria,
  ThirdPartySearchResult,
  THIRD_PARTY_TYPES,
  ThirdPartyType,
  ContractPartyAssignment
} from '../../models/third-party.models';

@Component({
  selector: 'app-third-party-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="third-party-management-container">
      <div class="management-header">
        <h2>Third-Party Services</h2>
        <p>Select additional services and professionals for your insurance contract</p>
        <div class="demo-notice" *ngIf="isUsingMockData">
          <span class="demo-badge">DEMO MODE</span>
          <span>Using sample third-party service data for demonstration</span>
        </div>
      </div>

      <!-- Search and Filter Section -->
      <div class="search-section">
        <div class="search-bar">
          <input
            type="text"
            [(ngModel)]="searchCriteria.searchTerm"
            (input)="onSearchChange()"
            placeholder="Search third-party services..."
            class="search-input"
          />
          <button (click)="searchThirdParties()" class="search-button">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M19 19L13 13M15 8A7 7 0 1 1 1 8A7 7 0 0 1 15 8Z" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

        <div class="filters">
          <div class="filter-group">
            <label>Service Type:</label>
            <select [(ngModel)]="searchCriteria.type" (change)="onFilterChange()">
              <option value="">All Types</option>
              <option *ngFor="let type of thirdPartyTypes" [value]="type.value">{{type.label}}</option>
            </select>
          </div>

          <div class="filter-group">
            <label>State:</label>
            <select [(ngModel)]="searchCriteria.location!.state" (change)="onFilterChange()">
              <option value="">All States</option>
              <option *ngFor="let state of states" [value]="state.code">{{state.name}}</option>
            </select>
          </div>

          <div class="filter-group">
            <label>
              <input
                type="checkbox"
                [(ngModel)]="searchCriteria.isVerified"
                (change)="onFilterChange()"
              />
              Verified Only
            </label>
          </div>
        </div>
      </div>

      <!-- Service Type Categories -->
      <div class="service-categories" *ngIf="!hasSearched">
        <h3>Browse by Service Type</h3>
        <div class="category-grid">
          <div
            *ngFor="let type of thirdPartyTypes"
            class="category-card"
            (click)="filterByType(type.value)"
          >
            <div class="category-icon">{{getTypeIcon(type.value)}}</div>
            <h4>{{type.label}}</h4>
            <p>{{type.description}}</p>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="isLoading" class="loading-section">
        <div class="loading-spinner"></div>
        <p>Loading third-party services...</p>
      </div>

      <!-- No Results -->
      <div *ngIf="!isLoading && searchResults.length === 0 && hasSearched" class="no-results">
        <div class="no-results-icon">🔍</div>
        <h3>No services found</h3>
        <p>Try adjusting your search criteria or browse by category.</p>
        <button (click)="clearSearch()" class="secondary-button">Clear Search</button>
      </div>

      <!-- Third Party Results -->
      <div *ngIf="!isLoading && searchResults.length > 0" class="third-party-results">
        <div class="results-header">
          <h3>{{searchResults.length}} service(s) found</h3>
          <div class="view-toggle">
            <button 
              [class.active]="viewMode === 'grid'"
              (click)="viewMode = 'grid'"
              class="toggle-button"
            >
              Grid
            </button>
            <button 
              [class.active]="viewMode === 'list'"
              (click)="viewMode = 'list'"
              class="toggle-button"
            >
              List
            </button>
          </div>
        </div>

        <div class="third-party-list" [class.grid-view]="viewMode === 'grid'" [class.list-view]="viewMode === 'list'">
          <div
            *ngFor="let result of searchResults"
            class="third-party-card"
            [class.selected]="isSelected(result.thirdParty)"
          >
            <div class="card-header">
              <div class="service-info">
                <div class="service-type">{{getTypeLabel(result.thirdParty.type)}}</div>
                <h4>{{result.thirdParty.name}}</h4>
                <p *ngIf="result.thirdParty.description" class="service-description">
                  {{result.thirdParty.description}}
                </p>
              </div>
              <div class="service-badges">
                <span *ngIf="result.thirdParty.isVerified" class="badge verified">✓ Verified</span>
                <span *ngIf="result.thirdParty.licenseInfo" class="badge licensed">Licensed</span>
              </div>
            </div>

            <div class="card-content">
              <div class="contact-info">
                <div class="contact-item">
                  <span class="contact-label">Email:</span>
                  <span>{{result.thirdParty.contactInfo.email}}</span>
                </div>
                <div class="contact-item">
                  <span class="contact-label">Phone:</span>
                  <span>{{result.thirdParty.contactInfo.phone}}</span>
                </div>
                <div class="contact-item" *ngIf="result.thirdParty.address">
                  <span class="contact-label">Location:</span>
                  <span>{{result.thirdParty.address.city}}, {{result.thirdParty.address.state}}</span>
                </div>
              </div>

              <div class="specializations" *ngIf="result.thirdParty.specializations && result.thirdParty.specializations.length > 0">
                <span class="spec-label">Specializations:</span>
                <div class="spec-tags">
                  <span *ngFor="let spec of result.thirdParty.specializations.slice(0, 3)" class="spec-tag">
                    {{spec}}
                  </span>
                  <span *ngIf="result.thirdParty.specializations.length > 3" class="spec-more">
                    +{{result.thirdParty.specializations.length - 3}} more
                  </span>
                </div>
              </div>

              <div class="license-info" *ngIf="result.thirdParty.licenseInfo">
                <span class="license-label">License:</span>
                <span>{{result.thirdParty.licenseInfo.licenseNumber}} ({{result.thirdParty.licenseInfo.licenseType}})</span>
              </div>
            </div>

            <div class="card-actions">
              <button
                *ngIf="!isSelected(result.thirdParty)"
                (click)="selectThirdParty(result.thirdParty)"
                class="select-button"
              >
                Select Service
              </button>
              <button
                *ngIf="isSelected(result.thirdParty)"
                (click)="deselectThirdParty(result.thirdParty)"
                class="deselect-button"
              >
                Remove Service
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Selected Services Summary -->
      <div *ngIf="selectedThirdParties.length > 0" class="selected-summary">
        <h3>Selected Services ({{selectedThirdParties.length}})</h3>
        <div class="selected-list">
          <div *ngFor="let thirdParty of selectedThirdParties" class="selected-item">
            <div class="selected-info">
              <span class="selected-type">{{getTypeLabel(thirdParty.type)}}</span>
              <span class="selected-name">{{thirdParty.name}}</span>
            </div>
            <button (click)="deselectThirdParty(thirdParty)" class="remove-button">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="action-buttons">
        <button (click)="skipThirdPartySelection()" class="secondary-button">
          Skip Third-Party Services
        </button>
        <button 
          (click)="confirmSelection()" 
          class="primary-button"
          [disabled]="selectedThirdParties.length === 0"
        >
          Continue with Selected Services ({{selectedThirdParties.length}})
        </button>
      </div>
    </div>
  `,
  styleUrl: './third-party-management.component.scss'
})
export class ThirdPartyManagementComponent implements OnInit {
  @Input() contractId?: string;
  @Input() preSelectedThirdParties: ThirdPartyEntity[] = [];
  @Output() thirdPartiesSelected = new EventEmitter<ThirdPartyEntity[]>();
  @Output() selectionSkipped = new EventEmitter<void>();

  searchCriteria: ThirdPartySearchCriteria = {
    location: {
      state: undefined,
      city: undefined,
      radius: undefined
    }
  };

  searchResults: ThirdPartySearchResult[] = [];
  selectedThirdParties: ThirdPartyEntity[] = [];
  viewMode: 'grid' | 'list' = 'grid';
  isLoading = false;
  hasSearched = false;
  isUsingMockData = true; // Show demo notice

  thirdPartyTypes = THIRD_PARTY_TYPES;
  states = [
    { code: 'AL', name: 'Alabama' },
    { code: 'AK', name: 'Alaska' },
    { code: 'AZ', name: 'Arizona' },
    { code: 'AR', name: 'Arkansas' },
    { code: 'CA', name: 'California' },
    { code: 'CO', name: 'Colorado' },
    { code: 'CT', name: 'Connecticut' },
    { code: 'DE', name: 'Delaware' },
    { code: 'FL', name: 'Florida' },
    { code: 'GA', name: 'Georgia' },
    // Add more states as needed
  ];

  constructor(private thirdPartyService: ThirdPartyService) { }

  ngOnInit() {
    this.selectedThirdParties = [...this.preSelectedThirdParties];
    this.loadAllThirdParties();
  }

  loadAllThirdParties() {
    this.isLoading = true;
    this.thirdPartyService.getAllActiveThirdParties().subscribe({
      next: (thirdParties) => {
        this.searchResults = thirdParties.map(thirdParty => ({
          thirdParty,
          matchScore: thirdParty.isVerified ? 80 : 60
        }));
        this.isLoading = false;
        this.hasSearched = true;
      },
      error: (error) => {
        console.error('Error loading third parties:', error);
        this.isLoading = false;
        this.hasSearched = true;
      }
    });
  }

  onSearchChange() {
    if (this.searchCriteria.searchTerm && this.searchCriteria.searchTerm.length >= 3) {
      setTimeout(() => this.searchThirdParties(), 500);
    }
  }

  onFilterChange() {
    this.searchThirdParties();
  }

  filterByType(type: ThirdPartyType) {
    this.searchCriteria.type = type;
    this.searchThirdParties();
  }

  searchThirdParties() {
    this.isLoading = true;
    this.hasSearched = true;

    this.thirdPartyService.searchThirdParties(this.searchCriteria).subscribe({
      next: (results) => {
        this.searchResults = results;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error searching third parties:', error);
        this.isLoading = false;
      }
    });
  }

  clearSearch() {
    this.searchCriteria = {
      location: {
        state: undefined,
        city: undefined,
        radius: undefined
      }
    };
    this.hasSearched = false;
    this.loadAllThirdParties();
  }

  selectThirdParty(thirdParty: ThirdPartyEntity) {
    if (!this.isSelected(thirdParty)) {
      this.selectedThirdParties.push(thirdParty);
    }
  }

  deselectThirdParty(thirdParty: ThirdPartyEntity) {
    this.selectedThirdParties = this.selectedThirdParties.filter(tp => tp.id !== thirdParty.id);
  }

  isSelected(thirdParty: ThirdPartyEntity): boolean {
    return this.selectedThirdParties.some(tp => tp.id === thirdParty.id);
  }

  confirmSelection() {
    this.thirdPartiesSelected.emit(this.selectedThirdParties);
  }

  skipThirdPartySelection() {
    this.selectionSkipped.emit();
  }

  getTypeLabel(type: ThirdPartyType): string {
    const typeInfo = this.thirdPartyTypes.find(t => t.value === type);
    return typeInfo ? typeInfo.label : type;
  }

  getTypeIcon(type: ThirdPartyType): string {
    const icons: { [key in ThirdPartyType]: string } = {
      medical_examiner: '🏥',
      financial_advisor: '💰',
      legal_counsel: '⚖️',
      underwriter: '📊',
      claims_adjuster: '🔍',
      actuary: '📈',
      compliance_officer: '✅',
      customer_service: '🎧',
      other: '🔧'
    };
    return icons[type] || '🔧';
  }
}
