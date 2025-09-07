import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { FormData, LifeInsuranceQuestions } from '../models/form.models';
import jsPDF from 'jspdf';

export interface ContractData {
  contractId: string;
  policyNumber: string;
  applicantInfo: ApplicantInfo;
  coverageDetails: CoverageDetails;
  beneficiaryInfo: BeneficiaryInfo;
  premiumInfo: PremiumInfo;
  brokerInfo?: BrokerInfo;
  thirdParties?: ThirdPartyInfo[];
  termsAndConditions: string[];
  generatedDate: Date;
  effectiveDate: Date;
}

export interface BrokerInfo {
  brokerId: string;
  brokerName: string;
  licenseNumber: string;
  companyName?: string;
  contactEmail: string;
  contactPhone: string;
  commissionRate?: number;
}

export interface ThirdPartyInfo {
  partyId: string;
  partyName: string;
  partyType: string;
  role: string;
  contactEmail: string;
  contactPhone: string;
}

export interface ApplicantInfo {
  fullName: string;
  dateOfBirth: string;
  age: number;
  sex: string;
  height: string;
  weight: string;
  smoker: boolean;
  occupation?: string;
  income?: number;
  healthConditions?: boolean;
}

export interface CoverageDetails {
  coverageAmount: number;
  termLength: number;
  policyType: string;
  riderOptions?: string[];
}

export interface BeneficiaryInfo {
  primaryBeneficiary: string;
  relationship: string;
  percentage: number;
}

export interface PremiumInfo {
  monthlyPremium: number;
  annualPremium: number;
  paymentFrequency: string;
  premiumClass: string;
}

@Injectable({
  providedIn: 'root'
})
export class ContractGenerationService {

  constructor() { }

  /**
   * Generate contract from form data
   */
  generateContract(formData: FormData): Observable<ContractData> {
    return of(formData).pipe(
      delay(2000), // Simulate processing time
      map((data) => {
        const contractData = this.processFormData(data);
        return contractData;
      })
    );
  }

  /**
   * Process form data into contract format
   */
  private processFormData(formData: FormData): ContractData {
    const applicantInfo = this.extractApplicantInfo(formData);
    const coverageDetails = this.extractCoverageDetails(formData);
    const beneficiaryInfo = this.extractBeneficiaryInfo(formData);
    const premiumInfo = this.calculatePremium(applicantInfo, coverageDetails);
    const brokerInfo = this.extractBrokerInfo(formData);
    const thirdParties = this.extractThirdPartyInfo(formData);

    const contractData: ContractData = {
      contractId: this.generateContractId(),
      policyNumber: this.generatePolicyNumber(),
      applicantInfo,
      coverageDetails,
      beneficiaryInfo,
      premiumInfo,
      brokerInfo,
      thirdParties,
      termsAndConditions: this.getTermsAndConditions(),
      generatedDate: new Date(),
      effectiveDate: this.calculateEffectiveDate()
    };

    return contractData;
  }

  /**
   * Extract broker information from form data
   */
  private extractBrokerInfo(formData: FormData): BrokerInfo | undefined {
    const selectedBroker = formData['selectedBroker'];
    if (!selectedBroker) {
      return undefined;
    }

    return {
      brokerId: selectedBroker.id || '',
      brokerName: selectedBroker.companyName || 'Independent Broker',
      licenseNumber: selectedBroker.licenseNumber || '',
      companyName: selectedBroker.companyName,
      contactEmail: selectedBroker.contactInfo?.email || '',
      contactPhone: selectedBroker.contactInfo?.phone || '',
      commissionRate: 0.05 // Default 5% commission
    };
  }

  /**
   * Extract third-party information from form data
   */
  private extractThirdPartyInfo(formData: FormData): ThirdPartyInfo[] {
    const selectedThirdParties = formData['selectedThirdParties'];
    if (!selectedThirdParties || !Array.isArray(selectedThirdParties)) {
      return [];
    }

    return selectedThirdParties.map(thirdParty => ({
      partyId: thirdParty.id || '',
      partyName: thirdParty.name || '',
      partyType: thirdParty.type || '',
      role: this.getThirdPartyRole(thirdParty.type),
      contactEmail: thirdParty.contactInfo?.email || '',
      contactPhone: thirdParty.contactInfo?.phone || ''
    }));
  }

  /**
   * Get role description for third-party type
   */
  private getThirdPartyRole(type: string): string {
    const roleMap: { [key: string]: string } = {
      'medical_examiner': 'Medical Examination Services',
      'financial_advisor': 'Financial Planning Consultation',
      'legal_counsel': 'Legal Advisory Services',
      'underwriter': 'Risk Assessment and Underwriting',
      'claims_adjuster': 'Claims Processing and Investigation',
      'actuary': 'Actuarial Analysis and Risk Modeling',
      'compliance_officer': 'Regulatory Compliance Oversight',
      'customer_service': 'Customer Support Services',
      'other': 'Specialized Services'
    };
    return roleMap[type] || 'Professional Services';
  }

  /**
   * Extract applicant information from form data
   */
  private extractApplicantInfo(formData: FormData): ApplicantInfo {
    const birthDate = new Date(formData[LifeInsuranceQuestions.BIRTH_DATE]);
    const age = this.calculateAge(birthDate);

    return {
      fullName: formData[LifeInsuranceQuestions.FULL_NAME] || 'Not Provided',
      dateOfBirth: formData[LifeInsuranceQuestions.BIRTH_DATE],
      age: age,
      sex: formData[LifeInsuranceQuestions.SEX],
      height: `${formData[LifeInsuranceQuestions.HEIGHT]} cm`,
      weight: `${formData[LifeInsuranceQuestions.WEIGHT]} kg`,
      smoker: formData[LifeInsuranceQuestions.SMOKER],
      healthConditions: formData[LifeInsuranceQuestions.HEALTH_CONDITIONS]
    };
  }

  /**
   * Extract coverage details from form data
   */
  private extractCoverageDetails(formData: FormData): CoverageDetails {
    return {
      coverageAmount: formData[LifeInsuranceQuestions.COVERAGE_AMOUNT],
      termLength: formData[LifeInsuranceQuestions.TERM_LENGTH],
      policyType: 'Term Life Insurance',
      riderOptions: []
    };
  }

  /**
   * Extract beneficiary information from form data
   */
  private extractBeneficiaryInfo(formData: FormData): BeneficiaryInfo {
    return {
      primaryBeneficiary: formData[LifeInsuranceQuestions.BENEFICIARY_NAME],
      relationship: formData[LifeInsuranceQuestions.BENEFICIARY_RELATIONSHIP],
      percentage: 100
    };
  }

  /**
   * Calculate premium based on applicant and coverage details
   */
  private calculatePremium(applicant: ApplicantInfo, coverage: CoverageDetails): PremiumInfo {
    let basePremium = 50; // Base monthly premium

    // Age factor
    if (applicant.age > 40) basePremium *= 1.5;
    if (applicant.age > 50) basePremium *= 2;
    if (applicant.age > 60) basePremium *= 3;

    // Coverage amount factor
    const coverageFactor = coverage.coverageAmount / 100000;
    basePremium *= coverageFactor;

    // Smoker factor
    if (applicant.smoker) basePremium *= 2;

    // Sex factor (actuarial tables)
    if (applicant.sex === 'male') basePremium *= 1.1;

    // Health conditions factor
    if (applicant.healthConditions) basePremium *= 1.3;

    const monthlyPremium = Math.round(basePremium * 100) / 100;
    const annualPremium = Math.round(monthlyPremium * 12 * 100) / 100;

    return {
      monthlyPremium,
      annualPremium,
      paymentFrequency: 'Monthly',
      premiumClass: this.determinePremiumClass(applicant)
    };
  }

  /**
   * Determine premium class based on risk factors
   */
  private determinePremiumClass(applicant: ApplicantInfo): string {
    if (applicant.smoker || applicant.healthConditions) {
      return 'Standard Plus';
    }
    if (applicant.age > 50) {
      return 'Standard';
    }
    return 'Preferred Plus';
  }

  /**
   * Calculate age from birth date
   */
  private calculateAge(birthDate: Date): number {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  }

  /**
   * Generate unique contract ID
   */
  private generateContractId(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `SV-${timestamp}-${random}`.toUpperCase();
  }

  /**
   * Generate policy number
   */
  private generatePolicyNumber(): string {
    const year = new Date().getFullYear();
    const random = Math.random().toString().substr(2, 8);
    return `SV${year}${random}`;
  }

  /**
   * Calculate effective date (typically 30 days from application)
   */
  private calculateEffectiveDate(): Date {
    const effectiveDate = new Date();
    effectiveDate.setDate(effectiveDate.getDate() + 30);
    return effectiveDate;
  }

  /**
   * Get standard terms and conditions
   */
  private getTermsAndConditions(): string[] {
    return [
      'This policy is issued subject to the payment of the first premium.',
      'Coverage begins on the effective date shown in the policy schedule.',
      'Premiums are due monthly and must be paid within the grace period.',
      'The insured has a 30-day free look period to review the policy.',
      'Suicide exclusion applies for the first two years of coverage.',
      'Material misrepresentation may void the policy.',
      'Beneficiary designations can be changed by written notice.',
      'This policy is governed by the laws of the state of issue.',
      'Claims must be submitted with proper documentation.',
      'Premium rates are guaranteed for the initial term period.'
    ];
  }

  /**
   * Generate PDF contract using jsPDF
   */
  generatePDF(contractData: ContractData): Observable<Blob> {
    try {
      const doc = new jsPDF();

      // Set up the PDF document
      this.setupPDFDocument(doc, contractData);

      // Generate the PDF blob
      const pdfBlob = doc.output('blob');

      return of(pdfBlob).pipe(delay(500));
    } catch (error) {
      console.error('Error generating PDF:', error);
      // Fallback to text-based PDF
      const pdfContent = this.generatePDFContent(contractData);
      const blob = new Blob([pdfContent], { type: 'text/plain' });
      return of(blob).pipe(delay(500));
    }
  }

  /**
   * Setup PDF document with professional formatting
   */
  private setupPDFDocument(doc: jsPDF, contractData: ContractData): void {
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPosition = 20;

    // Header with logo and company info
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(231, 76, 60); // SureVie red color
    doc.text('SureVie', 20, yPosition);

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text('Life Insurance Contract', 20, yPosition + 8);

    // Contract details in header
    doc.setFontSize(10);
    doc.text(`Contract ID: ${contractData.contractId}`, pageWidth - 80, yPosition);
    doc.text(`Policy Number: ${contractData.policyNumber}`, pageWidth - 80, yPosition + 6);
    doc.text(`Generated: ${contractData.generatedDate.toLocaleDateString()}`, pageWidth - 80, yPosition + 12);

    yPosition += 30;

    // Title
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('LIFE INSURANCE CONTRACT', 20, yPosition);
    yPosition += 15;

    // Applicant Information Section
    yPosition = this.addSection(doc, 'APPLICANT INFORMATION', yPosition);
    yPosition = this.addKeyValue(doc, 'Full Name', contractData.applicantInfo.fullName, yPosition);
    yPosition = this.addKeyValue(doc, 'Date of Birth', contractData.applicantInfo.dateOfBirth, yPosition);
    yPosition = this.addKeyValue(doc, 'Age', `${contractData.applicantInfo.age} years`, yPosition);
    yPosition = this.addKeyValue(doc, 'Sex', contractData.applicantInfo.sex, yPosition);
    yPosition = this.addKeyValue(doc, 'Height', contractData.applicantInfo.height, yPosition);
    yPosition = this.addKeyValue(doc, 'Weight', contractData.applicantInfo.weight, yPosition);
    yPosition = this.addKeyValue(doc, 'Smoker', contractData.applicantInfo.smoker ? 'Yes' : 'No', yPosition);
    yPosition += 10;

    // Coverage Details Section
    yPosition = this.addSection(doc, 'COVERAGE DETAILS', yPosition);
    yPosition = this.addKeyValue(doc, 'Coverage Amount', `$${contractData.coverageDetails.coverageAmount.toLocaleString()}`, yPosition);
    yPosition = this.addKeyValue(doc, 'Term Length', `${contractData.coverageDetails.termLength} years`, yPosition);
    yPosition = this.addKeyValue(doc, 'Policy Type', contractData.coverageDetails.policyType, yPosition);
    yPosition += 10;

    // Beneficiary Information Section
    yPosition = this.addSection(doc, 'BENEFICIARY INFORMATION', yPosition);
    yPosition = this.addKeyValue(doc, 'Primary Beneficiary', contractData.beneficiaryInfo.primaryBeneficiary, yPosition);
    yPosition = this.addKeyValue(doc, 'Relationship', contractData.beneficiaryInfo.relationship, yPosition);
    yPosition = this.addKeyValue(doc, 'Percentage', `${contractData.beneficiaryInfo.percentage}%`, yPosition);
    yPosition += 10;

    // Premium Information Section
    yPosition = this.addSection(doc, 'PREMIUM INFORMATION', yPosition);
    yPosition = this.addKeyValue(doc, 'Monthly Premium', `$${contractData.premiumInfo.monthlyPremium}`, yPosition);
    yPosition = this.addKeyValue(doc, 'Annual Premium', `$${contractData.premiumInfo.annualPremium}`, yPosition);
    yPosition = this.addKeyValue(doc, 'Premium Class', contractData.premiumInfo.premiumClass, yPosition);
    yPosition += 10;

    // Broker Information (if available)
    if (contractData.brokerInfo) {
      yPosition = this.addSection(doc, 'BROKER INFORMATION', yPosition);
      yPosition = this.addKeyValue(doc, 'Broker Name', contractData.brokerInfo.brokerName, yPosition);
      yPosition = this.addKeyValue(doc, 'License Number', contractData.brokerInfo.licenseNumber, yPosition);
      yPosition = this.addKeyValue(doc, 'Contact Email', contractData.brokerInfo.contactEmail, yPosition);
      yPosition = this.addKeyValue(doc, 'Contact Phone', contractData.brokerInfo.contactPhone, yPosition);
      yPosition += 10;
    }

    // Third-Party Services (if available)
    if (contractData.thirdParties && contractData.thirdParties.length > 0) {
      yPosition = this.addSection(doc, 'THIRD-PARTY SERVICES', yPosition);
      contractData.thirdParties.forEach(thirdParty => {
        yPosition = this.addKeyValue(doc, thirdParty.partyType, `${thirdParty.partyName} - ${thirdParty.role}`, yPosition);
      });
      yPosition += 10;
    }

    // Check if we need a new page
    if (yPosition > pageHeight - 60) {
      doc.addPage();
      yPosition = 20;
    }

    // Terms and Conditions Section
    yPosition = this.addSection(doc, 'TERMS AND CONDITIONS', yPosition);
    contractData.termsAndConditions.forEach((term, index) => {
      const termText = `${index + 1}. ${term}`;
      const lines = doc.splitTextToSize(termText, pageWidth - 40);

      // Check if we need a new page
      if (yPosition + (lines.length * 6) > pageHeight - 20) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(lines, 20, yPosition);
      yPosition += lines.length * 6 + 3;
    });

    // Footer
    const footerY = pageHeight - 20;
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('SureVie Life Insurance - Confidential Document', 20, footerY);
    doc.text(`Effective Date: ${contractData.effectiveDate.toLocaleDateString()}`, pageWidth - 80, footerY);
  }

  /**
   * Add a section header to the PDF
   */
  private addSection(doc: jsPDF, title: string, yPosition: number): number {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(231, 76, 60); // SureVie red color
    doc.text(title, 20, yPosition);

    // Add underline
    doc.setDrawColor(231, 76, 60);
    doc.line(20, yPosition + 2, 20 + doc.getTextWidth(title), yPosition + 2);

    return yPosition + 12;
  }

  /**
   * Add a key-value pair to the PDF
   */
  private addKeyValue(doc: jsPDF, key: string, value: string, yPosition: number): number {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text(`${key}:`, 25, yPosition);

    doc.setFont('helvetica', 'normal');
    doc.text(value, 80, yPosition);

    return yPosition + 6;
  }

  /**
   * Generate PDF content (fallback text version)
   */
  private generatePDFContent(contractData: ContractData): string {
    return `
      SUREVIE LIFE INSURANCE CONTRACT

      Contract ID: ${contractData.contractId}
      Policy Number: ${contractData.policyNumber}
      Generated: ${contractData.generatedDate.toLocaleDateString()}
      Effective: ${contractData.effectiveDate.toLocaleDateString()}

      APPLICANT INFORMATION:
      Name: ${contractData.applicantInfo.fullName}
      Date of Birth: ${contractData.applicantInfo.dateOfBirth}
      Age: ${contractData.applicantInfo.age}
      Sex: ${contractData.applicantInfo.sex}
      Height: ${contractData.applicantInfo.height}
      Weight: ${contractData.applicantInfo.weight}
      Smoker: ${contractData.applicantInfo.smoker ? 'Yes' : 'No'}

      COVERAGE DETAILS:
      Coverage Amount: $${contractData.coverageDetails.coverageAmount.toLocaleString()}
      Term Length: ${contractData.coverageDetails.termLength} years
      Policy Type: ${contractData.coverageDetails.policyType}

      BENEFICIARY:
      Primary Beneficiary: ${contractData.beneficiaryInfo.primaryBeneficiary}
      Relationship: ${contractData.beneficiaryInfo.relationship}

      PREMIUM INFORMATION:
      Monthly Premium: $${contractData.premiumInfo.monthlyPremium}
      Annual Premium: $${contractData.premiumInfo.annualPremium}
      Premium Class: ${contractData.premiumInfo.premiumClass}

      TERMS AND CONDITIONS:
      ${contractData.termsAndConditions.map((term, index) => `${index + 1}. ${term}`).join('\n')}
    `;
  }
}
