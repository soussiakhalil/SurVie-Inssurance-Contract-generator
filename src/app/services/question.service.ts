import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Question, FormData, ValidationRule, LIFE_INSURANCE_QUESTIONS, LifeInsuranceQuestions } from '../models/form.models';

@Injectable({
  providedIn: 'root'
})
export class QuestionService {
  private questions: Question[] = LIFE_INSURANCE_QUESTIONS;

  constructor() {}

  /**
   * Get all questions for the life insurance form
   */
  getQuestions(): Observable<Question[]> {
    // In a real application, this might fetch from an API
    return of(this.questions);
  }

  /**
   * Get a specific question by ID
   */
  getQuestionById(id: string): Question | null {
    return this.questions.find(q => q.id === id) || null;
  }

  /**
   * Validate a single answer against question rules
   */
  validateAnswer(question: Question, answer: any): boolean {
    if (!question.validation) {
      return true;
    }

    const validation = question.validation;

    switch (validation.type) {
      case 'required':
        return answer !== undefined && answer !== null && answer !== '';

      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(answer);

      case 'phone':
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        return phoneRegex.test(answer.replace(/\s/g, ''));

      case 'min':
        return Number(answer) >= validation.value;

      case 'max':
        return Number(answer) <= validation.value;

      case 'minLength':
        return String(answer).length >= validation.value;

      case 'maxLength':
        return String(answer).length <= validation.value;

      case 'pattern':
        const regex = new RegExp(validation.value);
        return regex.test(answer);

      case 'custom':
        return this.customValidation(question.id, answer);

      default:
        return true;
    }
  }

  /**
   * Custom validation logic for specific questions
   */
  private customValidation(questionId: string, answer: any): boolean {
    switch (questionId) {
      case LifeInsuranceQuestions.BIRTH_DATE:
        // Check if person is at least 18 years old
        const birthDate = new Date(answer);
        const today = new Date();
        const age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          return age - 1 >= 18;
        }
        return age >= 18;

      case LifeInsuranceQuestions.HEIGHT:
        // Height should be between 100cm and 250cm
        const height = Number(answer);
        return height >= 100 && height <= 250;

      case LifeInsuranceQuestions.WEIGHT:
        // Weight should be between 30kg and 300kg
        const weight = Number(answer);
        return weight >= 30 && weight <= 300;

      default:
        return true;
    }
  }

  /**
   * Validate the entire form
   */
  validateForm(questions: Question[], formData: FormData): boolean {
    for (const question of questions) {
      if (question.required) {
        const answer = formData[question.id];
        if (!this.validateAnswer(question, answer)) {
          return false;
        }
      }
    }
    return true;
  }

  /**
   * Get validation error message for a question
   */
  getValidationError(question: Question, answer: any): string | null {
    if (this.validateAnswer(question, answer)) {
      return null;
    }

    if (question.validation?.message) {
      return question.validation.message;
    }

    // Default error messages
    switch (question.validation?.type) {
      case 'required':
        return 'This field is required.';
      case 'email':
        return 'Please enter a valid email address.';
      case 'phone':
        return 'Please enter a valid phone number.';
      case 'min':
        return `Value must be at least ${question.validation.value}.`;
      case 'max':
        return `Value must be no more than ${question.validation.value}.`;
      case 'minLength':
        return `Must be at least ${question.validation.value} characters.`;
      case 'maxLength':
        return `Must be no more than ${question.validation.value} characters.`;
      default:
        return 'Please enter a valid value.';
    }
  }

  /**
   * Check if a question should be shown based on conditional logic
   */
  shouldShowQuestion(question: Question, formData: FormData): boolean {
    if (!question.conditionalLogic) {
      return true;
    }

    const dependentAnswer = formData[question.conditionalLogic.dependsOn];
    
    if (question.conditionalLogic.showWhen !== undefined) {
      return dependentAnswer === question.conditionalLogic.showWhen;
    }
    
    if (question.conditionalLogic.hideWhen !== undefined) {
      return dependentAnswer !== question.conditionalLogic.hideWhen;
    }

    return true;
  }

  /**
   * Get the next question index based on current answers and conditional logic
   */
  getNextQuestionIndex(currentIndex: number, formData: FormData): number {
    const questions = this.questions;
    let nextIndex = currentIndex + 1;

    while (nextIndex < questions.length) {
      if (this.shouldShowQuestion(questions[nextIndex], formData)) {
        return nextIndex;
      }
      nextIndex++;
    }

    return questions.length; // End of form
  }

  /**
   * Get the previous question index based on conditional logic
   */
  getPreviousQuestionIndex(currentIndex: number, formData: FormData): number {
    let prevIndex = currentIndex - 1;

    while (prevIndex >= 0) {
      if (this.shouldShowQuestion(this.questions[prevIndex], formData)) {
        return prevIndex;
      }
      prevIndex--;
    }

    return -1; // Beginning of form
  }

  /**
   * Calculate form completion percentage
   */
  getCompletionPercentage(formData: FormData): number {
    const requiredQuestions = this.questions.filter(q => q.required);
    const answeredRequired = requiredQuestions.filter(q => {
      const answer = formData[q.id];
      return answer !== undefined && answer !== null && answer !== '';
    });

    return (answeredRequired.length / requiredQuestions.length) * 100;
  }

  /**
   * Get form summary for review
   */
  getFormSummary(formData: FormData): { question: string; answer: string }[] {
    return this.questions
      .filter(q => formData[q.id] !== undefined)
      .map(q => ({
        question: q.title,
        answer: this.formatAnswer(q, formData[q.id])
      }));
  }

  /**
   * Format answer for display
   */
  private formatAnswer(question: Question, answer: any): string {
    if (question.type === 'multiple-choice' && question.options) {
      const option = question.options.find(opt => opt.value === answer);
      return option ? option.label : String(answer);
    }

    if (question.type === 'yes-no') {
      return answer ? 'Yes' : 'No';
    }

    if (question.type === 'date') {
      return new Date(answer).toLocaleDateString();
    }

    if (question.id === LifeInsuranceQuestions.COVERAGE_AMOUNT && typeof answer === 'number') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0
      }).format(answer);
    }

    return String(answer);
  }
}
