import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormDataService } from '../services/form-data.service';
import { QuestionService } from '../services/question.service';
import { ContractGenerationService } from '../services/contract-generation.service';
import { FirebaseFormService } from '../services/firebase-form.service';
import { Question, FormData } from '../models/form.models';
import { MultipleChoiceQuestionComponent } from './question-components/multiple-choice-question.component';
import { TextInputQuestionComponent } from './question-components/text-input-question.component';
import { YesNoQuestionComponent } from './question-components/yes-no-question.component';
import { BrokerSelectionComponent } from '../components/broker-selection/broker-selection.component';
import { ThirdPartyManagementComponent } from '../components/third-party-management/third-party-management.component';
import { BrokerProfile, ThirdPartyEntity } from '../models/third-party.models';

@Component({
  selector: 'app-dynamic-form',
  standalone: true,
  imports: [
    CommonModule,
    MultipleChoiceQuestionComponent,
    TextInputQuestionComponent,
    YesNoQuestionComponent,
    BrokerSelectionComponent,
    ThirdPartyManagementComponent
  ],
  templateUrl: './dynamic-form.html',
  styleUrls: ['./dynamic-form.scss']
})
export class DynamicForm implements OnInit, OnDestroy {
  currentQuestionIndex = 0;
  questions: Question[] = [];
  formData: FormData = {}; // This will store all answers throughout the session
  currentAnswer: any = null; // This stores the current question's answer
  isLoading = true;
  canGoNext = false;
  canGoPrevious = false;

  // Third-party selection state
  currentPhase: 'questions' | 'broker-selection' | 'third-party-selection' | 'complete' = 'questions';
  selectedBroker: BrokerProfile | null = null;
  selectedThirdParties: ThirdPartyEntity[] = [];
  showBrokerSelection = false;
  showThirdPartySelection = false;

  constructor(
    private router: Router,
    private formDataService: FormDataService,
    private questionService: QuestionService,
    private contractGenerationService: ContractGenerationService,
    private firebaseFormService: FirebaseFormService
  ) { }

  ngOnInit() {
    this.loadQuestions();
    // Don't load previous form data - start fresh each time
    this.formData = {};
  }

  ngOnDestroy() {
    // Don't save form data when leaving - let it reset
  }

  private loadQuestions() {
    this.questionService.getQuestions().subscribe({
      next: (questions) => {
        this.questions = questions;
        this.isLoading = false;
        this.updateNavigationState();
      },
      error: (error) => {
        console.error('Error loading questions:', error);
        this.isLoading = false;
      }
    });
  }

  // Form data methods removed - questions start fresh each time

  get currentQuestion(): Question | null {
    return this.questions[this.currentQuestionIndex] || null;
  }

  get progressPercentage(): number {
    if (this.questions.length === 0) return 0;

    const totalSteps = this.questions.length + 2; // Questions + Broker Selection + Third-Party Selection
    let currentStep = 0;

    if (this.currentPhase === 'questions') {
      currentStep = this.currentQuestionIndex + 1;
    } else if (this.currentPhase === 'broker-selection') {
      currentStep = this.questions.length + 1;
    } else if (this.currentPhase === 'third-party-selection') {
      currentStep = this.questions.length + 2;
    } else if (this.currentPhase === 'complete') {
      currentStep = totalSteps;
    }

    return (currentStep / totalSteps) * 100;
  }

  onAnswerChange(answer: any) {
    if (this.currentQuestion) {
      this.currentAnswer = answer;
      // Store the answer in formData for final submission
      this.formData[this.currentQuestion.id] = answer;
      this.validateCurrentAnswer();
    }
  }

  private validateCurrentAnswer(): void {
    if (!this.currentQuestion) {
      this.canGoNext = false;
      return;
    }

    const answer = this.currentAnswer;

    if (this.currentQuestion.required) {
      this.canGoNext = answer !== undefined && answer !== null && answer !== '';
    } else {
      this.canGoNext = true;
    }

    // Additional validation based on question type
    if (this.canGoNext && this.currentQuestion.validation) {
      this.canGoNext = this.questionService.validateAnswer(this.currentQuestion, answer);
    }
  }

  private updateNavigationState() {
    this.canGoPrevious = this.currentQuestionIndex > 0;
    this.validateCurrentAnswer();
  }

  goToNext() {
    console.log('🔄 GO TO NEXT called');
    console.log('📊 Current phase:', this.currentPhase);
    console.log('📊 Current question index:', this.currentQuestionIndex);
    console.log('📊 Total questions:', this.questions.length);
    console.log('✅ Can go next:', this.canGoNext);

    if (this.currentPhase === 'questions') {
      if (this.canGoNext && this.currentQuestionIndex < this.questions.length - 1) {
        console.log('➡️ Moving to next question');
        this.currentQuestionIndex++;
        this.clearCurrentAnswerDisplay();
        this.updateNavigationState();
      } else if (this.currentQuestionIndex === this.questions.length - 1) {
        console.log('🏁 Last question reached - moving to broker selection');
        // Last question - move to broker selection phase
        this.currentPhase = 'broker-selection';
        this.showBrokerSelection = true;
        this.canGoNext = false; // Will be enabled when broker is selected or skipped
        this.canGoPrevious = true;
      }
    } else if (this.currentPhase === 'broker-selection') {
      console.log('🏢 Moving from broker selection to third-party selection');
      this.currentPhase = 'third-party-selection';
      this.showBrokerSelection = false;
      this.showThirdPartySelection = true;
      this.canGoNext = false; // Will be enabled when third parties are selected or skipped
    } else if (this.currentPhase === 'third-party-selection') {
      console.log('🏁 Moving to final submission');
      this.currentPhase = 'complete';
      this.submitForm();
    }
  }

  goToPrevious() {
    if (this.currentPhase === 'broker-selection') {
      // Go back to last question
      this.currentPhase = 'questions';
      this.showBrokerSelection = false;
      this.currentQuestionIndex = this.questions.length - 1;
      this.clearCurrentAnswerDisplay();
      this.updateNavigationState();
    } else if (this.currentPhase === 'third-party-selection') {
      // Go back to broker selection
      this.currentPhase = 'broker-selection';
      this.showThirdPartySelection = false;
      this.showBrokerSelection = true;
      this.canGoNext = true; // Can proceed from broker selection
    } else if (this.canGoPrevious && this.currentPhase === 'questions') {
      this.currentQuestionIndex--;
      this.clearCurrentAnswerDisplay();
      this.updateNavigationState();
    }
  }

  goToQuestion(index: number) {
    if (index >= 0 && index < this.questions.length) {
      this.currentQuestionIndex = index;
      this.clearCurrentAnswerDisplay();
      this.updateNavigationState();
    }
  }

  private clearCurrentAnswerDisplay() {
    // Clear only the current answer display, keep formData intact for submission
    this.currentAnswer = null;
  }

  // Broker selection handlers
  onBrokerSelected(broker: BrokerProfile | null) {
    console.log('🏢 Broker selected:', broker);
    this.selectedBroker = broker;
    this.canGoNext = true;
  }

  onBrokerSelectionSkipped() {
    console.log('🏢 Broker selection skipped');
    this.selectedBroker = null;
    this.canGoNext = true;
  }

  // Third-party selection handlers
  onThirdPartiesSelected(thirdParties: ThirdPartyEntity[]) {
    console.log('🔧 Third parties selected:', thirdParties);
    this.selectedThirdParties = thirdParties;
    this.canGoNext = true;
  }

  onThirdPartySelectionSkipped() {
    console.log('🔧 Third-party selection skipped');
    this.selectedThirdParties = [];
    this.canGoNext = true;
  }

  private submitForm() {
    console.log('🚀 SUBMIT FORM CALLED');
    console.log('📋 Form data:', this.formData);
    console.log('📝 Current answer:', this.currentAnswer);
    console.log('❓ Current question:', this.currentQuestion);

    // Make sure the current answer is saved to formData
    if (this.currentQuestion && this.currentAnswer !== null) {
      this.formData[this.currentQuestion.id] = this.currentAnswer;
      console.log('✅ Added current answer to form data');
    }

    // Add broker and third-party information to form data
    if (this.selectedBroker) {
      this.formData['selectedBroker'] = this.selectedBroker;
      console.log('🏢 Added broker to form data:', this.selectedBroker.id);
    }

    if (this.selectedThirdParties.length > 0) {
      this.formData['selectedThirdParties'] = this.selectedThirdParties;
      console.log('🔧 Added third parties to form data:', this.selectedThirdParties.length);
    }

    console.log('📊 Final form data for submission:', this.formData);
    console.log('🔢 Form data keys count:', Object.keys(this.formData).length);

    // Check if user is authenticated
    console.log('🔐 Checking authentication...');
    this.firebaseFormService.isAuthenticated().subscribe({
      next: (isAuth) => {
        console.log('🔐 Authentication result:', isAuth);
        if (!isAuth) {
          console.log('❌ User not authenticated');
          // For testing purposes, let's continue without authentication
          console.log('⚠️ TESTING MODE: Proceeding without authentication');
          // alert('Please log in to submit your application.');
          // this.router.navigate(['/auth/login']);
          // return;
        }

        console.log('✅ Proceeding with form validation...');
        // Validate all required fields
        const isFormValid = this.questionService.validateForm(this.questions, this.formData);
        console.log('📋 Form validation result:', isFormValid);
        console.log('📋 Questions count:', this.questions.length);
        console.log('📋 Required questions:', this.questions.filter(q => q.required).map(q => q.id));

        if (isFormValid) {
          console.log('✅ Form is valid, processing submission...');

          // IMMEDIATE NAVIGATION - Generate contract locally first, then save to Firebase in background
          console.log('🚀 Generating contract immediately for instant display...');
          this.contractGenerationService.generateContract(this.formData).subscribe({
            next: (contractData) => {
              console.log('✅ Contract generated locally, navigating immediately...');

              // Navigate immediately with the contract data
              this.router.navigate(['/contract-preview'], {
                state: {
                  contractData: contractData,
                  formData: this.formData
                },
                queryParams: {
                  newContract: 'true',
                  mode: 'instant'
                }
              });

              // Save to Firebase in the background (don't wait for it)
              if (isAuth) {
                console.log('💾 Saving to Firebase in background...');
                this.saveToFirebaseInBackground(contractData);
              }
            },
            error: (error) => {
              console.error('❌ Error generating contract:', error);
              alert('Error generating contract. Please try again.');
            }
          });
        } else {
          console.log('❌ Form validation failed');
          console.log('📋 Form data keys:', Object.keys(this.formData));
          console.log('📋 Missing data for required questions');
          alert('Please complete all required fields before submitting.');
        }
      },
      error: (error) => {
        console.error('❌ Error checking authentication:', error);
        console.log('⚠️ TESTING MODE: Proceeding without authentication due to error');
        // For testing, continue anyway
        this.processFormSubmissionWithoutFirebase();
      }
    });
  }



  goBack() {
    // Navigate back to home page
    this.router.navigate(['/']);
  }

  getCurrentAnswer(): any {
    // Return the current answer for display (will be null for fresh questions)
    return this.currentAnswer;
  }

  private saveToFirebaseInBackground(contractData: any) {
    console.log('🔄 SAVING TO FIREBASE IN BACKGROUND...');

    // Step 1: Submit form data to Firebase
    this.firebaseFormService.submitFormToFirebase(this.formData).subscribe({
      next: (formSubmissionId) => {
        console.log('✅ Background: Form submitted to Firebase with ID:', formSubmissionId);

        // Step 2: Save contract to Firebase
        this.firebaseFormService.saveContractToFirebase(contractData, formSubmissionId).subscribe({
          next: (contractFirebaseId) => {
            console.log('✅ Background: Contract saved to Firebase with ID:', contractFirebaseId);

            // Step 3: Update form submission status
            this.firebaseFormService.updateFormSubmissionStatus(formSubmissionId, 'processed').subscribe({
              next: () => {
                console.log('✅ Background: Form submission status updated');
              },
              error: (error) => {
                console.error('⚠️ Background: Could not update form submission status:', error);
              }
            });
          },
          error: (error) => {
            console.error('❌ Background: Error saving contract to Firebase:', error);
          }
        });
      },
      error: (error) => {
        console.error('❌ Background: Error submitting form to Firebase:', error);
      }
    });
  }

  private processFormSubmissionWithoutFirebase() {
    console.log('🔄 PROCESSING FORM SUBMISSION WITHOUT FIREBASE (TESTING MODE)...');

    // Generate contract directly without Firebase
    console.log('📄 Generating contract locally...');
    this.contractGenerationService.generateContract(this.formData).subscribe({
      next: (contractData) => {
        console.log('✅ Contract generated locally:', contractData);

        // Navigate to contract preview with contract data in state
        console.log('🧭 Navigating to Contract Preview with local data...');

        // Navigate immediately with contract data
        this.router.navigate(['/contract-preview'], {
          state: {
            contractData: contractData,
            formData: this.formData
          },
          queryParams: {
            mode: 'local',
            newContract: 'true'
          }
        });
        console.log('✅ Navigation initiated to Contract Preview (local mode)');
      },
      error: (error) => {
        console.error('❌ Error generating contract locally:', error);
        alert('Error generating contract. Please try again.');
      }
    });
  }
}
