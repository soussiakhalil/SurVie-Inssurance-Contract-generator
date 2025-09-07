import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Question, QuestionOption } from '../../models/form.models';

@Component({
  selector: 'app-multiple-choice-question',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="multiple-choice-container">
      <div 
        *ngFor="let option of question.options" 
        class="option-button"
        [class.selected]="value === option.value"
        (click)="selectOption(option)"
        [attr.aria-pressed]="value === option.value"
        role="button"
        tabindex="0"
        (keydown.enter)="selectOption(option)"
        (keydown.space)="selectOption(option)"
      >
        <div class="option-content">
          <span class="option-text">{{ option.label }}</span>
          <span *ngIf="option.description" class="option-description">
            {{ option.description }}
          </span>
        </div>
        <div class="option-indicator" *ngIf="value === option.value">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" fill="currentColor"/>
          </svg>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./multiple-choice-question.component.scss']
})
export class MultipleChoiceQuestionComponent {
  @Input() question!: Question;
  @Input() value: any = null;
  @Output() valueChange = new EventEmitter<any>();

  selectOption(option: QuestionOption) {
    this.value = option.value;
    this.valueChange.emit(option.value);
  }
}
