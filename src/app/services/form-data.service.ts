import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { FormData, FormSubmissionResult } from '../models/form.models';

@Injectable({
  providedIn: 'root'
})
export class FormDataService {
  private readonly STORAGE_KEY = 'surevie_form_data';
  private readonly FORM_VERSION = '1.0';

  constructor() {}

  /**
   * Get saved form data from localStorage
   */
  getFormData(): FormData {
    try {
      const savedData = localStorage.getItem(this.STORAGE_KEY);
      if (savedData) {
        const parsed = JSON.parse(savedData);
        // Check if the saved data is from the current form version
        if (parsed.version === this.FORM_VERSION) {
          return parsed.data || {};
        }
      }
    } catch (error) {
      console.warn('Error loading form data from localStorage:', error);
    }
    return {};
  }

  /**
   * Save form data to localStorage
   */
  saveFormData(formData: FormData): void {
    try {
      const dataToSave = {
        version: this.FORM_VERSION,
        data: formData,
        timestamp: new Date().toISOString()
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (error) {
      console.warn('Error saving form data to localStorage:', error);
    }
  }

  /**
   * Clear saved form data
   */
  clearFormData(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.warn('Error clearing form data from localStorage:', error);
    }
  }

  /**
   * Submit form data to backend
   * In a real application, this would make an HTTP request to your API
   */
  submitForm(formData: FormData): Observable<FormSubmissionResult> {
    // Simulate API call with delay
    return of(formData).pipe(
      delay(2000), // Simulate network delay
      map((data) => {
        // Simulate form validation
        if (this.validateFormData(data)) {
          const result: FormSubmissionResult = {
            id: this.generateFormId(),
            success: true,
            message: 'Form submitted successfully',
            contractId: this.generateContractId()
          };
          
          // Clear saved data after successful submission
          this.clearFormData();
          
          return result;
        } else {
          throw new Error('Form validation failed');
        }
      })
    );
  }

  /**
   * Validate form data before submission
   */
  private validateFormData(formData: FormData): boolean {
    // Basic validation - check required fields
    const requiredFields = [
      'sex',
      'birth_date',
      'height',
      'weight',
      'smoker',
      'coverage_amount',
      'term_length',
      'beneficiary_name',
      'beneficiary_relationship'
    ];

    for (const field of requiredFields) {
      if (!formData[field] || formData[field] === '') {
        console.error(`Missing required field: ${field}`);
        return false;
      }
    }

    // Additional validation logic
    if (!this.validateAge(formData['birth_date'])) {
      console.error('Invalid age - must be at least 18 years old');
      return false;
    }

    if (!this.validateHeight(formData['height'])) {
      console.error('Invalid height');
      return false;
    }

    if (!this.validateWeight(formData['weight'])) {
      console.error('Invalid weight');
      return false;
    }

    return true;
  }

  /**
   * Validate age (must be at least 18)
   */
  private validateAge(birthDate: string): boolean {
    if (!birthDate) return false;
    
    const birth = new Date(birthDate);
    const today = new Date();
    const age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      return age - 1 >= 18;
    }
    return age >= 18;
  }

  /**
   * Validate height (between 100cm and 250cm)
   */
  private validateHeight(height: any): boolean {
    const h = Number(height);
    return !isNaN(h) && h >= 100 && h <= 250;
  }

  /**
   * Validate weight (between 30kg and 300kg)
   */
  private validateWeight(weight: any): boolean {
    const w = Number(weight);
    return !isNaN(w) && w >= 30 && w <= 300;
  }

  /**
   * Generate unique form ID
   */
  private generateFormId(): string {
    return 'form_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Generate unique contract ID
   */
  private generateContractId(): string {
    return 'contract_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Get form progress percentage
   */
  getFormProgress(formData: FormData): number {
    const totalFields = 10; // Approximate number of required fields
    const completedFields = Object.keys(formData).filter(key => {
      const value = formData[key];
      return value !== undefined && value !== null && value !== '';
    }).length;

    return Math.min((completedFields / totalFields) * 100, 100);
  }

  /**
   * Export form data for debugging or backup
   */
  exportFormData(): string {
    const formData = this.getFormData();
    return JSON.stringify(formData, null, 2);
  }

  /**
   * Import form data from JSON string
   */
  importFormData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      this.saveFormData(data);
      return true;
    } catch (error) {
      console.error('Error importing form data:', error);
      return false;
    }
  }

  /**
   * Check if form has unsaved changes
   */
  hasUnsavedChanges(): boolean {
    const formData = this.getFormData();
    return Object.keys(formData).length > 0;
  }

  /**
   * Get estimated completion time based on current progress
   */
  getEstimatedCompletionTime(formData: FormData): number {
    const progress = this.getFormProgress(formData);
    const averageTimePerQuestion = 30; // seconds
    const totalQuestions = 10;
    const remainingQuestions = Math.ceil((100 - progress) / 10);
    
    return remainingQuestions * averageTimePerQuestion;
  }

  /**
   * Save partial form data (auto-save functionality)
   */
  autoSave(formData: FormData): void {
    // Debounced auto-save to prevent excessive localStorage writes
    clearTimeout((this as any).autoSaveTimeout);
    (this as any).autoSaveTimeout = setTimeout(() => {
      this.saveFormData(formData);
    }, 1000);
  }
}
