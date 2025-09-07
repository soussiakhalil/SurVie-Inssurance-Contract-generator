export interface Question {
  id: string;
  type: QuestionType;
  title: string;
  subtitle?: string;
  placeholder?: string;
  helpText?: string;
  required: boolean;
  options?: QuestionOption[];
  validation?: ValidationRule;
  conditionalLogic?: ConditionalLogic;
}

export interface QuestionOption {
  value: any;
  label: string;
  description?: string;
}

export interface ValidationRule {
  type: ValidationType;
  value?: any;
  message?: string;
}

export interface ConditionalLogic {
  dependsOn: string; // Question ID
  showWhen: any; // Value that triggers showing this question
  hideWhen?: any; // Value that triggers hiding this question
}

export type QuestionType =
  | 'multiple-choice'
  | 'text'
  | 'number'
  | 'date'
  | 'yes-no'
  | 'email'
  | 'phone'
  | 'select'
  | 'checkbox';

export type ValidationType =
  | 'required'
  | 'email'
  | 'phone'
  | 'min'
  | 'max'
  | 'minLength'
  | 'maxLength'
  | 'pattern'
  | 'custom';

export interface FormData {
  [questionId: string]: any;
}

export interface FormSubmissionResult {
  id: string;
  success: boolean;
  message?: string;
  contractId?: string;
}

// Life Insurance specific question IDs
export enum LifeInsuranceQuestions {
  FULL_NAME = 'full_name',
  SEX = 'sex',
  BIRTH_DATE = 'birth_date',
  HEIGHT = 'height',
  WEIGHT = 'weight',
  SMOKER = 'smoker',
  COVERAGE_AMOUNT = 'coverage_amount',
  TERM_LENGTH = 'term_length',
  BENEFICIARY_NAME = 'beneficiary_name',
  BENEFICIARY_RELATIONSHIP = 'beneficiary_relationship',
  HEALTH_CONDITIONS = 'health_conditions',
  MEDICATIONS = 'medications',
  OCCUPATION = 'occupation',
  INCOME = 'income',
  EXISTING_INSURANCE = 'existing_insurance',
  CONTACT_INFO = 'contact_info'
}

// Pre-defined question templates for life insurance
export const LIFE_INSURANCE_QUESTIONS: Question[] = [
  {
    id: LifeInsuranceQuestions.FULL_NAME,
    type: 'text',
    title: 'What is your full name?',
    subtitle: 'Please enter your legal first and last name as it appears on your ID.',
    placeholder: 'e.g., John Smith',
    required: true
  },
  {
    id: LifeInsuranceQuestions.SEX,
    type: 'multiple-choice',
    title: 'What is your sex?',
    subtitle: 'Select the sex you were assigned at birth, even if it\'s not how you identify today.',
    required: true,
    options: [
      { value: 'male', label: 'Male' },
      { value: 'female', label: 'Female' }
    ]
  },
  {
    id: LifeInsuranceQuestions.BIRTH_DATE,
    type: 'date',
    title: 'What is your date of birth?',
    subtitle: 'We use this to calculate your age for pricing.',
    required: true,
    validation: {
      type: 'custom',
      message: 'You must be at least 18 years old to apply.'
    }
  },
  {
    id: LifeInsuranceQuestions.HEIGHT,
    type: 'number',
    title: 'What is your height?',
    subtitle: 'Please enter your height in centimeters.',
    placeholder: 'e.g., 175',
    required: true,
    validation: {
      type: 'min',
      value: 100,
      message: 'Please enter a valid height.'
    }
  },
  {
    id: LifeInsuranceQuestions.WEIGHT,
    type: 'number',
    title: 'What is your weight?',
    subtitle: 'Please enter your current weight in kilograms.',
    placeholder: 'e.g., 70',
    required: true,
    validation: {
      type: 'min',
      value: 30,
      message: 'Please enter a valid weight.'
    }
  },
  {
    id: LifeInsuranceQuestions.SMOKER,
    type: 'yes-no',
    title: 'Do you smoke or use tobacco products?',
    subtitle: 'This includes cigarettes, cigars, pipes, chewing tobacco, or nicotine replacement products.',
    required: true,
    helpText: 'Being honest about tobacco use is important for your coverage.'
  },
  {
    id: LifeInsuranceQuestions.COVERAGE_AMOUNT,
    type: 'multiple-choice',
    title: 'How much life insurance coverage do you need?',
    subtitle: 'Consider your debts, income replacement, and future expenses.',
    required: true,
    options: [
      { value: 100000, label: '$100,000' },
      { value: 250000, label: '$250,000' },
      { value: 500000, label: '$500,000' },
      { value: 750000, label: '$750,000' },
      { value: 1000000, label: '$1,000,000' },
      { value: 1500000, label: '$1,500,000' },
      { value: 2000000, label: '$2,000,000' },
      { value: 'custom', label: 'Other amount' }
    ]
  },
  {
    id: LifeInsuranceQuestions.TERM_LENGTH,
    type: 'multiple-choice',
    title: 'How long do you need coverage?',
    subtitle: 'Term length affects your premium. Longer terms lock in your rate.',
    required: true,
    options: [
      { value: 10, label: '10 years' },
      { value: 15, label: '15 years' },
      { value: 20, label: '20 years' },
      { value: 25, label: '25 years' },
      { value: 30, label: '30 years' }
    ]
  },
  {
    id: LifeInsuranceQuestions.BENEFICIARY_NAME,
    type: 'text',
    title: 'Who is your primary beneficiary?',
    subtitle: 'This person will receive the death benefit if something happens to you.',
    placeholder: 'Full name',
    required: true
  },
  {
    id: LifeInsuranceQuestions.BENEFICIARY_RELATIONSHIP,
    type: 'multiple-choice',
    title: 'What is your relationship to your beneficiary?',
    required: true,
    options: [
      { value: 'spouse', label: 'Spouse' },
      { value: 'child', label: 'Child' },
      { value: 'parent', label: 'Parent' },
      { value: 'sibling', label: 'Sibling' },
      { value: 'other_family', label: 'Other family member' },
      { value: 'friend', label: 'Friend' },
      { value: 'trust', label: 'Trust' },
      { value: 'other', label: 'Other' }
    ]
  },
  {
    id: LifeInsuranceQuestions.HEALTH_CONDITIONS,
    type: 'yes-no',
    title: 'Do you have any chronic health conditions?',
    subtitle: 'This includes diabetes, heart disease, cancer, or other ongoing medical conditions.',
    required: true,
    helpText: 'We may ask for more details about any conditions you mention.'
  }
];
