import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormDataService } from '../services/form-data.service';
import { QuestionService } from '../services/question.service';
import { ContractGenerationService, ContractData } from '../services/contract-generation.service';
import { FirebaseFormService } from '../services/firebase-form.service';
import { FormData } from '../models/form.models';
import { FirebaseContract } from '../models/firebase-form.models';

@Component({
  selector: 'app-contract-preview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './contract-preview.html',
  styleUrls: ['./contract-preview.scss']
})
export class ContractPreview implements OnInit {
  contractData: ContractData | null = null;
  firebaseContract: FirebaseContract | null = null;
  formData: FormData | null = null;
  formSummary: { question: string; answer: string }[] = [];
  contractId: string | null = null;
  submissionId: string | null = null;
  isNewContract: boolean = false;
  isLoading: boolean = true;
  private loadMode: string | null = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private formDataService: FormDataService,
    private questionService: QuestionService,
    private contractGenerationService: ContractGenerationService,
    private firebaseFormService: FirebaseFormService
  ) { }

  ngOnInit() {
    console.log('🔄 CONTRACT PREVIEW COMPONENT INITIALIZED');

    // Check query parameters for Firebase contract ID
    this.route.queryParams.subscribe(params => {
      console.log('📋 Query params received:', params);
      this.contractId = params['contractId'];
      this.submissionId = params['submissionId'];
      this.isNewContract = params['newContract'] === 'true';
      this.loadMode = params['mode'];

      console.log('🆔 Contract ID:', this.contractId);
      console.log('🆔 Submission ID:', this.submissionId);
      console.log('🆕 Is new contract:', this.isNewContract);
      console.log('🔧 Mode:', this.loadMode);

      // Check navigation state first (fastest)
      const navigation = this.router.getCurrentNavigation();
      console.log('🧭 Navigation state:', navigation?.extras?.state);

      if (navigation?.extras.state && navigation.extras.state['contractData']) {
        console.log('✅ Found contract data in navigation state - using immediately');
        this.contractData = navigation.extras.state['contractData'];
        this.formData = navigation.extras.state['formData'];
        this.loadContractData();
        return;
      }

      if (this.contractId && this.loadMode !== 'instant') {
        console.log('✅ Contract ID found, loading from Firebase...');
        this.loadContractFromFirebase();
      } else if (this.loadMode === 'instant') {
        console.log('⚡ Instant mode - should have contract data in state');
        // For instant mode, we should have gotten data from navigation state above
        if (!this.contractData) {
          console.log('❌ Instant mode but no contract data, trying latest contract...');
          // Poll Firestore for a short period to allow background save to complete
          this.loadLatestUserContractWithRetry(6, 1500);
        }
      } else {
        // Final fallback: try to load the latest contract for the user
        console.log('❌ No contract ID or navigation state, trying to load latest contract...');
        this.loadLatestUserContract();
      }
    });
  }

  private loadContractFromFirebase() {
    console.log('🔍 LOADING CONTRACT FROM FIREBASE');
    console.log('🆔 Contract ID to load:', this.contractId);

    if (!this.contractId) {
      console.log('❌ No contract ID provided, redirecting to apply');
      this.router.navigate(['/apply']);
      return;
    }

    console.log('📞 Calling Firebase service to get contract...');
    this.firebaseFormService.getContractById(this.contractId).subscribe({
      next: (firebaseContract) => {
        console.log('📄 Firebase contract response:', firebaseContract);

        if (firebaseContract) {
          console.log('✅ Contract found in Firebase!');
          this.firebaseContract = firebaseContract;

          // Convert Firebase contract to ContractData format
          console.log('🔄 Converting Firebase contract to display format...');
          this.contractData = {
            contractId: firebaseContract.contractId,
            policyNumber: firebaseContract.policyNumber,
            applicantInfo: firebaseContract.applicantInfo,
            coverageDetails: firebaseContract.coverageDetails,
            beneficiaryInfo: firebaseContract.beneficiaryInfo,
            premiumInfo: firebaseContract.premiumInfo,
            termsAndConditions: firebaseContract.termsAndConditions,
            generatedDate: firebaseContract.generatedDate.toDate(),
            effectiveDate: firebaseContract.effectiveDate.toDate()
          };

          console.log('✅ Contract data converted:', this.contractData);

          // Create form summary from contract data
          this.createFormSummaryFromContract();
          console.log('✅ Contract preview ready to display');
        } else {
          console.log('❌ Contract not found in Firebase');

          if (this.isNewContract) {
            console.log('🔄 New contract not found immediately, retrying in 2 seconds...');
            // For new contracts, try again after a delay (Firebase might need time to sync)
            setTimeout(() => {
              console.log('🔄 Retrying contract load...');
              this.loadContractFromFirebase();
            }, 2000);
          } else {
            alert('Contract not found. Please try submitting the form again.');
            this.router.navigate(['/apply']);
          }
        }
      },
      error: (error) => {
        console.error('❌ Error loading contract from Firebase:', error);
        console.error('Error details:', error);
        alert('Error loading contract. Please try again.');
        this.router.navigate(['/apply']);
      }
    });
  }

  private createFormSummaryFromContract() {
    if (!this.contractData) return;

    this.formSummary = [
      { question: 'Full Name', answer: this.contractData.applicantInfo.fullName },
      { question: 'Date of Birth', answer: this.contractData.applicantInfo.dateOfBirth },
      { question: 'Sex', answer: this.contractData.applicantInfo.sex },
      { question: 'Height', answer: this.contractData.applicantInfo.height },
      { question: 'Weight', answer: this.contractData.applicantInfo.weight },
      { question: 'Smoker', answer: this.contractData.applicantInfo.smoker ? 'Yes' : 'No' },
      { question: 'Coverage Amount', answer: `$${this.contractData.coverageDetails.coverageAmount.toLocaleString()}` },
      { question: 'Term Length', answer: `${this.contractData.coverageDetails.termLength} years` },
      { question: 'Primary Beneficiary', answer: this.contractData.beneficiaryInfo.primaryBeneficiary },
      { question: 'Beneficiary Relationship', answer: this.contractData.beneficiaryInfo.relationship }
    ];
  }

  private loadLatestUserContract() {
    console.log('🔍 Loading latest user contract from Firebase...');
    this.firebaseFormService.getLatestUserContract().subscribe({
      next: (firebaseContract) => {
        if (firebaseContract) {
          console.log('✅ Latest contract found:', firebaseContract);
          this.firebaseContract = firebaseContract;

          // Convert Firebase contract to ContractData format
          this.contractData = {
            contractId: firebaseContract.contractId,
            policyNumber: firebaseContract.policyNumber,
            applicantInfo: firebaseContract.applicantInfo,
            coverageDetails: firebaseContract.coverageDetails,
            beneficiaryInfo: firebaseContract.beneficiaryInfo,
            premiumInfo: firebaseContract.premiumInfo,
            termsAndConditions: firebaseContract.termsAndConditions,
            generatedDate: firebaseContract.generatedDate.toDate(),
            effectiveDate: firebaseContract.effectiveDate.toDate()
          };

          // Create form summary from contract data
          this.createFormSummaryFromContract();
        } else {
          console.log('❌ No contracts found for user');
          if (this.loadMode === 'instant') {
            console.log('⌛ Instant mode: no contract yet. It may still be saving.');
          } else {
            alert('No contracts found. Please complete the application form first.');
            this.router.navigate(['/apply']);
          }
        }
      },
      error: (error) => {
        console.error('❌ Error loading latest contract:', error);
        alert('Error loading contract. Please try again or complete a new application.');
        this.router.navigate(['/apply']);
      }
    });
  }

  private loadLatestUserContractWithRetry(maxRetries: number, delayMs: number) {
    let attempts = 0;
    const tryLoad = () => {
      attempts++;
      console.log(`🔁 Poll attempt ${attempts}/${maxRetries} to load latest contract...`);
      this.firebaseFormService.getLatestUserContract().subscribe({
        next: (firebaseContract) => {
          if (firebaseContract) {
            console.log('✅ Contract found during polling:', firebaseContract.id);
            this.firebaseContract = firebaseContract;
            this.contractData = {
              contractId: firebaseContract.contractId,
              policyNumber: firebaseContract.policyNumber,
              applicantInfo: firebaseContract.applicantInfo,
              coverageDetails: firebaseContract.coverageDetails,
              beneficiaryInfo: firebaseContract.beneficiaryInfo,
              premiumInfo: firebaseContract.premiumInfo,
              termsAndConditions: firebaseContract.termsAndConditions,
              generatedDate: firebaseContract.generatedDate.toDate(),
              effectiveDate: firebaseContract.effectiveDate.toDate()
            };
            this.createFormSummaryFromContract();
          } else if (attempts < maxRetries) {
            setTimeout(tryLoad, delayMs);
          } else {
            alert('No contracts found yet. Please complete the application form first.');
            this.router.navigate(['/apply']);
          }
        },
        error: () => {
          if (attempts < maxRetries) {
            setTimeout(tryLoad, delayMs);
          } else {
            alert('Error loading contract. Please try again.');
            this.router.navigate(['/apply']);
          }
        }
      });
    };
    tryLoad();
  }

  private loadContractData() {
    if (this.formData) {
      this.formSummary = this.questionService.getFormSummary(this.formData);
    }
  }

  private loadSampleContract() {
    // Create a sample contract for testing
    this.contractData = {
      contractId: 'SV-SAMPLE-123456',
      policyNumber: 'SV2024SAMPLE',
      applicantInfo: {
        fullName: 'Sample User',
        dateOfBirth: '1990-01-01',
        age: 34,
        sex: 'male',
        height: '175 cm',
        weight: '70 kg',
        smoker: false,
        healthConditions: false
      },
      coverageDetails: {
        coverageAmount: 500000,
        termLength: 20,
        policyType: 'Term Life Insurance',
        riderOptions: []
      },
      beneficiaryInfo: {
        primaryBeneficiary: 'Sample Beneficiary',
        relationship: 'spouse',
        percentage: 100
      },
      premiumInfo: {
        monthlyPremium: 45.50,
        annualPremium: 546.00,
        paymentFrequency: 'Monthly',
        premiumClass: 'Preferred Plus'
      },
      termsAndConditions: [
        'This is a sample contract for demonstration purposes.',
        'Actual terms and conditions would apply in a real policy.'
      ],
      generatedDate: new Date(),
      effectiveDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    };

    this.formSummary = [
      { question: 'Full Name', answer: 'Sample User' },
      { question: 'Sex', answer: 'Male' },
      { question: 'Coverage Amount', answer: '$500,000' }
    ];

    this.isLoading = false;
  }

  goHome() {
    this.router.navigate(['/']);
  }

  downloadContract() {
    if (this.contractData) {
      this.contractGenerationService.generatePDF(this.contractData).subscribe({
        next: (pdfBlob) => {
          // Create download link
          const url = window.URL.createObjectURL(pdfBlob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `SureVie_Contract_${this.contractData?.contractId}.pdf`;
          link.click();
          window.URL.revokeObjectURL(url);
        },
        error: (error) => {
          console.error('Error generating PDF:', error);
          alert('Error generating PDF. Please try again.');
        }
      });
    } else {
      alert('No contract data available for PDF generation.');
    }
  }

  previewContract() {
    if (this.contractData) {
      this.contractGenerationService.generatePDF(this.contractData).subscribe({
        next: (pdfBlob) => {
          // Open PDF in new tab for preview
          const url = window.URL.createObjectURL(pdfBlob);
          const newWindow = window.open(url, '_blank');
          if (!newWindow) {
            alert('Please allow popups to preview the PDF.');
          }
          // Clean up the URL after a delay
          setTimeout(() => {
            window.URL.revokeObjectURL(url);
          }, 10000);
        },
        error: (error) => {
          console.error('Error generating PDF:', error);
          alert('Error generating PDF. Please try again.');
        }
      });
    } else {
      alert('No contract data available for PDF generation.');
    }
  }

  startNewApplication() {
    // Clear form data and start over
    this.formDataService.clearFormData();
    this.router.navigate(['/apply']);
  }

  getCurrentTimestamp(): string {
    return Date.now().toString().substr(-8);
  }

  getCurrentDate(): string {
    return new Date().toLocaleDateString();
  }

  private createFallbackContractData() {
    console.log('🔄 Creating fallback contract data...');

    // Create basic contract data to prevent blank page
    this.contractData = {
      contractId: 'SV-TEMP-' + Date.now(),
      policyNumber: 'SV' + new Date().getFullYear() + Math.random().toString().substr(2, 6),
      applicantInfo: {
        fullName: 'Contract Holder',
        dateOfBirth: '',
        age: 0,
        sex: '',
        height: '',
        weight: '',
        smoker: false,
        healthConditions: false
      },
      coverageDetails: {
        coverageAmount: 500000,
        termLength: 20,
        policyType: 'Term Life Insurance',
        riderOptions: []
      },
      beneficiaryInfo: {
        primaryBeneficiary: 'Beneficiary',
        relationship: '',
        percentage: 100
      },
      premiumInfo: {
        monthlyPremium: 50,
        annualPremium: 600,
        paymentFrequency: 'Monthly',
        premiumClass: 'Standard'
      },
      termsAndConditions: [
        'This is a temporary contract preview.',
        'Your actual contract details are being processed.',
        'Please contact support if this persists.'
      ],
      generatedDate: new Date(),
      effectiveDate: new Date()
    };

    console.log('✅ Fallback contract data created');
  }
}
