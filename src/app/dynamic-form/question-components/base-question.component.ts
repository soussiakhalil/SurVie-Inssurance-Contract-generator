import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Question } from '../../models/form.models';

@Component({
  selector: 'app-base-question',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="question-wrapper">
      <div class="question-header">
        <h1 class="question-title">{{ question.title }}</h1>
        <p *ngIf="question.subtitle" class="question-subtitle">
          {{ question.subtitle }}
        </p>
      </div>
      
      <div class="question-content">
        <ng-content></ng-content>
      </div>
      
      <div *ngIf="question.helpText" class="question-help">
        <p>{{ question.helpText }}</p>
      </div>
      
      <div *ngIf="errorMessage" class="question-error">
        <p>{{ errorMessage }}</p>
      </div>
    </div>
  `,
  styleUrls: ['./base-question.component.scss']
})
export class BaseQuestionComponent implements OnInit {
  @Input() question!: Question;
  @Input() value: any = null;
  @Input() errorMessage: string | null = null;
  @Output() valueChange = new EventEmitter<any>();
  @Output() validationChange = new EventEmitter<boolean>();

  ngOnInit() {
    this.validateValue();
  }

  protected onValueChange(newValue: any) {
    this.value = newValue;
    this.valueChange.emit(newValue);
    this.validateValue();
  }

  private validateValue() {
    // Basic validation logic - can be overridden in child components
    const isValid = this.isValueValid();
    this.validationChange.emit(isValid);
  }

  protected isValueValid(): boolean {
    if (this.question.required) {
      return this.value !== null && this.value !== undefined && this.value !== '';
    }
    return true;
  }
}
