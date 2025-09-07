import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { BrokerProfile, ThirdPartyEntity, BROKER_SPECIALIZATIONS, THIRD_PARTY_TYPES } from '../models/third-party.models';

@Injectable({
  providedIn: 'root'
})
export class MockDataService {

  private mockBrokers: BrokerProfile[] = [
    {
      id: 'broker-1',
      userId: 'user-1',
      licenseNumber: 'LIC-001-CA',
      licenseState: 'CA',
      licenseExpirationDate: new Date('2025-12-31'),
      companyName: 'Premier Insurance Solutions',
      businessAddress: {
        street: '123 Main Street',
        city: 'Los Angeles',
        state: 'CA',
        zipCode: '90210',
        country: 'USA'
      },
      contactInfo: {
        email: 'john.smith@premierins.com',
        phone: '(555) 123-4567',
        website: 'www.premierins.com'
      },
      specializations: ['Life Insurance', 'Health Insurance', 'Retirement Planning'],
      yearsOfExperience: 12,
      certifications: ['CLU', 'ChFC', 'LUTCF'],
      rating: 4.8,
      reviewCount: 156,
      isActive: true,
      isVerified: true,
      createdAt: new Date('2020-01-15') as any,
      updatedAt: new Date('2024-01-15') as any
    },
    {
      id: 'broker-2',
      userId: 'user-2',
      licenseNumber: 'LIC-002-NY',
      licenseState: 'NY',
      licenseExpirationDate: new Date('2025-08-15'),
      companyName: 'Metropolitan Life Advisors',
      businessAddress: {
        street: '456 Broadway',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'USA'
      },
      contactInfo: {
        email: 'sarah.johnson@metlife.com',
        phone: '(555) 987-6543',
        website: 'www.metlifeadvisors.com'
      },
      specializations: ['Life Insurance', 'Disability Insurance', 'Estate Planning'],
      yearsOfExperience: 8,
      certifications: ['CLU', 'CFP'],
      rating: 4.6,
      reviewCount: 89,
      isActive: true,
      isVerified: true,
      createdAt: new Date('2021-03-10') as any,
      updatedAt: new Date('2024-02-01') as any
    },
    {
      id: 'broker-3',
      userId: 'user-3',
      licenseNumber: 'LIC-003-TX',
      licenseState: 'TX',
      licenseExpirationDate: new Date('2026-01-20'),
      companyName: 'Lone Star Insurance Group',
      businessAddress: {
        street: '789 Oak Avenue',
        city: 'Dallas',
        state: 'TX',
        zipCode: '75201',
        country: 'USA'
      },
      contactInfo: {
        email: 'mike.rodriguez@lonestarins.com',
        phone: '(555) 456-7890',
        website: 'www.lonestarins.com'
      },
      specializations: ['Life Insurance', 'Annuities', 'Business Insurance'],
      yearsOfExperience: 15,
      certifications: ['CLU', 'ChFC', 'CPCU'],
      rating: 4.9,
      reviewCount: 203,
      isActive: true,
      isVerified: true,
      createdAt: new Date('2019-06-20') as any,
      updatedAt: new Date('2024-01-30') as any
    },
    {
      id: 'broker-4',
      userId: 'user-4',
      licenseNumber: 'LIC-004-FL',
      licenseState: 'FL',
      licenseExpirationDate: new Date('2025-11-10'),
      companyName: 'Sunshine Financial Services',
      businessAddress: {
        street: '321 Palm Drive',
        city: 'Miami',
        state: 'FL',
        zipCode: '33101',
        country: 'USA'
      },
      contactInfo: {
        email: 'lisa.martinez@sunshinefi.com',
        phone: '(555) 234-5678',
        website: 'www.sunshinefi.com'
      },
      specializations: ['Life Insurance', 'Long-term Care', 'Investment Products'],
      yearsOfExperience: 6,
      certifications: ['CLU', 'LUTCF'],
      rating: 4.4,
      reviewCount: 67,
      isActive: true,
      isVerified: true,
      createdAt: new Date('2022-01-05') as any,
      updatedAt: new Date('2024-02-15') as any
    },
    {
      id: 'broker-5',
      userId: 'user-5',
      licenseNumber: 'LIC-005-WA',
      licenseState: 'WA',
      licenseExpirationDate: new Date('2025-09-30'),
      companyName: 'Pacific Northwest Insurance',
      businessAddress: {
        street: '555 Pine Street',
        city: 'Seattle',
        state: 'WA',
        zipCode: '98101',
        country: 'USA'
      },
      contactInfo: {
        email: 'david.chen@pnwins.com',
        phone: '(555) 345-6789',
        website: 'www.pnwins.com'
      },
      specializations: ['Life Insurance', 'Health Insurance', 'Group Benefits'],
      yearsOfExperience: 10,
      certifications: ['CLU', 'RHU', 'REBC'],
      rating: 4.7,
      reviewCount: 124,
      isActive: true,
      isVerified: true,
      createdAt: new Date('2020-08-12') as any,
      updatedAt: new Date('2024-01-20') as any
    },
    {
      id: 'broker-6',
      userId: 'user-6',
      licenseNumber: 'LIC-006-IL',
      licenseState: 'IL',
      licenseExpirationDate: new Date('2025-07-25'),
      companyName: 'Windy City Financial',
      businessAddress: {
        street: '777 Michigan Avenue',
        city: 'Chicago',
        state: 'IL',
        zipCode: '60601',
        country: 'USA'
      },
      contactInfo: {
        email: 'jennifer.brown@windycityfi.com',
        phone: '(555) 567-8901',
        website: 'www.windycityfi.com'
      },
      specializations: ['Life Insurance', 'Disability Insurance', 'Retirement Planning'],
      yearsOfExperience: 9,
      certifications: ['CLU', 'CFP', 'ChFC'],
      rating: 4.5,
      reviewCount: 98,
      isActive: true,
      isVerified: true,
      createdAt: new Date('2021-02-28') as any,
      updatedAt: new Date('2024-02-10') as any
    }
  ];

  private mockThirdParties: ThirdPartyEntity[] = [
    {
      id: 'tp-1',
      type: 'medical_examiner',
      name: 'HealthCheck Medical Services',
      description: 'Professional medical examinations for insurance applications',
      contactInfo: {
        email: 'exams@healthcheck.com',
        phone: '(555) 111-2222'
      },
      address: {
        street: '100 Medical Plaza',
        city: 'Los Angeles',
        state: 'CA',
        zipCode: '90210',
        country: 'USA'
      },
      licenseInfo: {
        licenseNumber: 'MED-001-CA',
        licenseType: 'Medical Practice',
        issuingAuthority: 'California Medical Board',
        issueDate: new Date('2020-01-01'),
        expirationDate: new Date('2025-01-01'),
        status: 'active'
      },
      specializations: ['Life Insurance Exams', 'Disability Assessments'],
      isActive: true,
      isVerified: true,
      createdAt: new Date('2020-01-01') as any,
      updatedAt: new Date('2024-01-01') as any
    },
    {
      id: 'tp-2',
      type: 'financial_advisor',
      name: 'Wealth Management Pros',
      description: 'Comprehensive financial planning and investment advisory services',
      contactInfo: {
        email: 'advisors@wealthpros.com',
        phone: '(555) 333-4444'
      },
      address: {
        street: '200 Financial Center',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'USA'
      },
      licenseInfo: {
        licenseNumber: 'FA-002-NY',
        licenseType: 'Investment Advisor',
        issuingAuthority: 'SEC',
        issueDate: new Date('2019-06-15'),
        expirationDate: new Date('2025-06-15'),
        status: 'active'
      },
      specializations: ['Retirement Planning', 'Estate Planning', 'Tax Strategy'],
      isActive: true,
      isVerified: true,
      createdAt: new Date('2019-06-15') as any,
      updatedAt: new Date('2024-01-15') as any
    },
    {
      id: 'tp-3',
      type: 'legal_counsel',
      name: 'Insurance Law Associates',
      description: 'Specialized legal services for insurance matters and estate planning',
      contactInfo: {
        email: 'legal@inslaw.com',
        phone: '(555) 555-6666'
      },
      address: {
        street: '300 Legal Plaza',
        city: 'Dallas',
        state: 'TX',
        zipCode: '75201',
        country: 'USA'
      },
      licenseInfo: {
        licenseNumber: 'LAW-003-TX',
        licenseType: 'Legal Practice',
        issuingAuthority: 'Texas State Bar',
        issueDate: new Date('2018-09-01'),
        expirationDate: new Date('2025-09-01'),
        status: 'active'
      },
      specializations: ['Insurance Law', 'Estate Planning', 'Contract Review'],
      isActive: true,
      isVerified: true,
      createdAt: new Date('2018-09-01') as any,
      updatedAt: new Date('2024-01-01') as any
    },
    {
      id: 'tp-4',
      type: 'underwriter',
      name: 'Risk Assessment Solutions',
      description: 'Professional underwriting and risk evaluation services',
      contactInfo: {
        email: 'underwriting@riskassess.com',
        phone: '(555) 777-8888'
      },
      address: {
        street: '400 Risk Center',
        city: 'Miami',
        state: 'FL',
        zipCode: '33101',
        country: 'USA'
      },
      specializations: ['Life Insurance Underwriting', 'Risk Analysis', 'Medical Underwriting'],
      isActive: true,
      isVerified: true,
      createdAt: new Date('2020-03-15') as any,
      updatedAt: new Date('2024-02-01') as any
    }
  ];

  constructor() { }

  /**
   * Get mock brokers with simulated delay
   */
  getMockBrokers(): Observable<BrokerProfile[]> {
    return of(this.mockBrokers).pipe(delay(500)); // Simulate network delay
  }

  /**
   * Get mock third parties with simulated delay
   */
  getMockThirdParties(): Observable<ThirdPartyEntity[]> {
    return of(this.mockThirdParties).pipe(delay(300));
  }

  /**
   * Get top rated mock brokers
   */
  getTopRatedMockBrokers(limit: number = 10): Observable<BrokerProfile[]> {
    const topBrokers = [...this.mockBrokers]
      .sort((a, b) => (b.rating || 0) - (a.rating || 0))
      .slice(0, limit);
    return of(topBrokers).pipe(delay(400));
  }

  /**
   * Search mock brokers (simplified)
   */
  searchMockBrokers(searchTerm?: string, state?: string): Observable<BrokerProfile[]> {
    let filtered = [...this.mockBrokers];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(broker =>
        broker.companyName?.toLowerCase().includes(term) ||
        broker.licenseNumber.toLowerCase().includes(term) ||
        broker.contactInfo.email.toLowerCase().includes(term)
      );
    }

    if (state) {
      filtered = filtered.filter(broker => broker.licenseState === state);
    }

    return of(filtered).pipe(delay(600));
  }

  /**
   * Get mock third parties by type
   */
  getMockThirdPartiesByType(type: string): Observable<ThirdPartyEntity[]> {
    const filtered = this.mockThirdParties.filter(tp => tp.type === type);
    return of(filtered).pipe(delay(400));
  }
}
