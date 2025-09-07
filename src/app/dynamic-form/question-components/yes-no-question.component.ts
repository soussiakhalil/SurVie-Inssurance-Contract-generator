import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Question } from '../../models/form.models';

@Component({
  selector: 'app-yes-no-question',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="yes-no-container">
      <div 
        class="option-button yes-option"
        [class.selected]="value === true"
        (click)="selectOption(true)"
        [attr.aria-pressed]="value === true"
        role="button"
        tabindex="0"
        (keydown.enter)="selectOption(true)"
        (keydown.space)="selectOption(true)"
      >
        <div class="option-content">
          <div class="option-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <span class="option-text">Yes</span>
        </div>
        <div class="option-indicator" *ngIf="value === true">
          <div class="indicator-dot"></div>
        </div>
      </div>
      
      <div 
        class="option-button no-option"
        [class.selected]="value === false"
        (click)="selectOption(false)"
        [attr.aria-pressed]="value === false"
        role="button"
        tabindex="0"
        (keydown.enter)="selectOption(false)"
        (keydown.space)="selectOption(false)"
      >
        <div class="option-content">
          <div class="option-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <span class="option-text">No</span>
        </div>
        <div class="option-indicator" *ngIf="value === false">
          <div class="indicator-dot"></div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./yes-no-question.component.scss']
})
export class YesNoQuestionComponent {
  @Input() question!: Question;
  @Input() value: boolean | null = null;
  @Output() valueChange = new EventEmitter<boolean>();

  selectOption(option: boolean) {
    this.value = option;
    this.valueChange.emit(option);
  }
}
