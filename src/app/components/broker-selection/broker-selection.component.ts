import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BrokerService } from '../../services/broker.service';
import { BrokerProfile, BrokerSearchCriteria, BrokerSearchResult, BROKER_SPECIALIZATIONS } from '../../models/third-party.models';

@Component({
  selector: 'app-broker-selection',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="broker-selection-container">
      <div class="selection-header">
        <h2>Select a Broker</h2>
        <p>Choose a licensed insurance broker to assist with your application</p>
        <div class="demo-notice" *ngIf="isUsingMockData">
          <span class="demo-badge">DEMO MODE</span>
          <span>Using sample broker data for demonstration</span>
        </div>
      </div>

      <!-- Search and Filter Section -->
      <div class="search-section">
        <div class="search-bar">
          <input
            type="text"
            [(ngModel)]="searchCriteria.searchTerm"
            (input)="onSearchChange()"
            placeholder="Search by name, company, or license number..."
            class="search-input"
          />
          <button (click)="searchBrokers()" class="search-button">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M19 19L13 13M15 8A7 7 0 1 1 1 8A7 7 0 0 1 15 8Z" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

        <div class="filters">
          <div class="filter-group">
            <label>State:</label>
            <select [(ngModel)]="searchCriteria.location!.state" (change)="onFilterChange()">
              <option value="">All States</option>
              <option *ngFor="let state of states" [value]="state.code">{{state.name}}</option>
            </select>
          </div>

          <div class="filter-group">
            <label>Specialization:</label>
            <select [(ngModel)]="selectedSpecialization" (change)="onSpecializationChange()">
              <option value="">All Specializations</option>
              <option *ngFor="let spec of specializations" [value]="spec">{{spec}}</option>
            </select>
          </div>

          <div class="filter-group">
            <label>Min Rating:</label>
            <select [(ngModel)]="searchCriteria.minRating" (change)="onFilterChange()">
              <option value="">Any Rating</option>
              <option value="3">3+ Stars</option>
              <option value="4">4+ Stars</option>
              <option value="4.5">4.5+ Stars</option>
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

      <!-- Loading State -->
      <div *ngIf="isLoading" class="loading-section">
        <div class="loading-spinner"></div>
        <p>Searching for brokers...</p>
      </div>

      <!-- No Results -->
      <div *ngIf="!isLoading && searchResults.length === 0 && hasSearched" class="no-results">
        <div class="no-results-icon">🔍</div>
        <h3>No brokers found</h3>
        <p>Try adjusting your search criteria or browse all available brokers.</p>
        <button (click)="loadTopBrokers()" class="secondary-button">View Top Rated Brokers</button>
      </div>

      <!-- Broker Results -->
      <div *ngIf="!isLoading && searchResults.length > 0" class="broker-results">
        <div class="results-header">
          <h3>{{searchResults.length}} broker(s) found</h3>
          <div class="sort-options">
            <label>Sort by:</label>
            <select [(ngModel)]="sortBy" (change)="sortResults()">
              <option value="rating">Rating</option>
              <option value="experience">Experience</option>
              <option value="match">Best Match</option>
            </select>
          </div>
        </div>

        <div class="broker-list">
          <div
            *ngFor="let result of searchResults"
            class="broker-card"
            [class.selected]="selectedBroker?.id === result.broker.id"
            (click)="selectBroker(result.broker)"
          >
            <div class="broker-header">
              <div class="broker-info">
                <h4>{{result.broker.companyName || 'Independent Broker'}}</h4>
                <p class="broker-license">License: {{result.broker.licenseNumber}} ({{result.broker.licenseState}})</p>
              </div>
              <div class="broker-rating" *ngIf="result.broker.rating">
                <div class="stars">
                  <span *ngFor="let star of getStarArray(result.broker.rating)" class="star">★</span>
                </div>
                <span class="rating-text">{{result.broker.rating}}</span>
                <span class="review-count" *ngIf="result.broker.reviewCount">({{result.broker.reviewCount}} reviews)</span>
              </div>
            </div>

            <div class="broker-details">
              <div class="experience">
                <strong>{{result.broker.yearsOfExperience}} years</strong> of experience
              </div>
              
              <div class="specializations" *ngIf="result.broker.specializations.length > 0">
                <span class="spec-label">Specializations:</span>
                <div class="spec-tags">
                  <span *ngFor="let spec of result.broker.specializations.slice(0, 3)" class="spec-tag">
                    {{spec}}
                  </span>
                  <span *ngIf="result.broker.specializations.length > 3" class="spec-more">
                    +{{result.broker.specializations.length - 3}} more
                  </span>
                </div>
              </div>

              <div class="contact-info">
                <div class="contact-item">
                  <span class="contact-label">Email:</span>
                  <span>{{result.broker.contactInfo.email}}</span>
                </div>
                <div class="contact-item">
                  <span class="contact-label">Phone:</span>
                  <span>{{result.broker.contactInfo.phone}}</span>
                </div>
              </div>

              <div class="broker-badges">
                <span *ngIf="result.broker.isVerified" class="badge verified">✓ Verified</span>
                <span *ngIf="result.broker.certifications.length > 0" class="badge certified">
                  {{result.broker.certifications.length}} Certification(s)
                </span>
              </div>
            </div>

            <div class="selection-indicator" *ngIf="selectedBroker?.id === result.broker.id">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="action-buttons" *ngIf="!isLoading">
        <button 
          (click)="skipBrokerSelection()" 
          class="secondary-button"
        >
          Skip Broker Selection
        </button>
        <button 
          (click)="confirmSelection()" 
          class="primary-button"
          [disabled]="!selectedBroker"
        >
          Continue with Selected Broker
        </button>
      </div>
    </div>
  `,
  styleUrls: ['./broker-selection.component.scss']
})
export class BrokerSelectionComponent implements OnInit {
  @Input() preSelectedBrokerId?: string;
  @Output() brokerSelected = new EventEmitter<BrokerProfile | null>();
  @Output() selectionSkipped = new EventEmitter<void>();

  searchCriteria: BrokerSearchCriteria = {
    location: {
      state: undefined,
      city: undefined,
      radius: undefined
    },
    specializations: [],
    isVerified: undefined
  };

  searchResults: BrokerSearchResult[] = [];
  selectedBroker: BrokerProfile | null = null;
  selectedSpecialization = '';
  sortBy = 'rating';
  isLoading = false;
  hasSearched = false;
  isUsingMockData = true; // Show demo notice

  specializations = BROKER_SPECIALIZATIONS;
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

  constructor(private brokerService: BrokerService) { }

  ngOnInit() {
    this.loadTopBrokers();

    if (this.preSelectedBrokerId) {
      this.loadPreSelectedBroker();
    }
  }

  loadPreSelectedBroker() {
    if (!this.preSelectedBrokerId) return;

    this.brokerService.getBrokerProfile(this.preSelectedBrokerId).subscribe({
      next: (broker) => {
        if (broker) {
          this.selectedBroker = broker;
        }
      },
      error: (error) => {
        console.error('Error loading pre-selected broker:', error);
      }
    });
  }

  loadTopBrokers() {
    this.isLoading = true;
    this.brokerService.getTopRatedBrokers(20).subscribe({
      next: (brokers) => {
        this.searchResults = brokers.map(broker => ({
          broker,
          matchScore: broker.rating ? broker.rating * 20 : 0
        }));
        this.isLoading = false;
        this.hasSearched = true;
      },
      error: (error) => {
        console.error('Error loading top brokers:', error);
        this.isLoading = false;
        this.hasSearched = true;
      }
    });
  }

  onSearchChange() {
    // Debounce search
    if (this.searchCriteria.searchTerm && this.searchCriteria.searchTerm.length >= 3) {
      setTimeout(() => this.searchBrokers(), 500);
    }
  }

  onFilterChange() {
    this.searchBrokers();
  }

  onSpecializationChange() {
    if (this.selectedSpecialization) {
      this.searchCriteria.specializations = [this.selectedSpecialization];
    } else {
      this.searchCriteria.specializations = [];
    }
    this.searchBrokers();
  }

  searchBrokers() {
    this.isLoading = true;
    this.hasSearched = true;

    this.brokerService.searchBrokers(this.searchCriteria).subscribe({
      next: (results) => {
        this.searchResults = results;
        this.sortResults();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error searching brokers:', error);
        this.isLoading = false;
      }
    });
  }

  sortResults() {
    this.searchResults.sort((a, b) => {
      switch (this.sortBy) {
        case 'rating':
          return (b.broker.rating || 0) - (a.broker.rating || 0);
        case 'experience':
          return b.broker.yearsOfExperience - a.broker.yearsOfExperience;
        case 'match':
          return (b.matchScore || 0) - (a.matchScore || 0);
        default:
          return 0;
      }
    });
  }

  selectBroker(broker: BrokerProfile) {
    this.selectedBroker = broker;
  }

  confirmSelection() {
    if (this.selectedBroker) {
      this.brokerSelected.emit(this.selectedBroker);
    }
  }

  skipBrokerSelection() {
    this.selectionSkipped.emit();
  }

  getStarArray(rating: number): number[] {
    const fullStars = Math.floor(rating);
    return Array(fullStars).fill(0);
  }
}
