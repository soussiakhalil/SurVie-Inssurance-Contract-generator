import { Component, Input, Output, EventEmitter, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Question } from '../../models/form.models';

@Component({
  selector: 'app-text-input-question',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="text-input-container">
      <div class="input-wrapper">
        <input 
          #textInput
          [type]="getInputType()"
          class="text-input"
          [placeholder]="question.placeholder || 'Enter your answer'"
          [value]="value || ''"
          (input)="onInputChange($event)"
          (blur)="onInputBlur()"
          (focus)="onInputFocus()"
          [class.has-error]="hasError"
          [class.has-value]="hasValue"
          autocomplete="off"
        />
        <div class="input-border"></div>
      </div>
      
      <div *ngIf="showCharacterCount" class="character-count">
        {{ getCurrentLength() }} / {{ getMaxLength() }}
      </div>
    </div>
  `,
  styleUrls: ['./text-input-question.component.scss']
})
export class TextInputQuestionComponent implements AfterViewInit {
  @Input() question!: Question;
  @Input() value: any = null;
  @Input() hasError: boolean = false;
  @Output() valueChange = new EventEmitter<any>();
  @Output() inputFocus = new EventEmitter<void>();
  @Output() inputBlur = new EventEmitter<void>();

  @ViewChild('textInput') textInput!: ElementRef<HTMLInputElement>;

  ngAfterViewInit() {
    // Auto-focus the input when the component loads
    setTimeout(() => {
      if (this.textInput) {
        this.textInput.nativeElement.focus();
      }
    }, 100);
  }

  get hasValue(): boolean {
    return this.value && this.value.toString().length > 0;
  }

  get showCharacterCount(): boolean {
    return this.question.validation?.type === 'maxLength' && this.question.validation.value;
  }

  getInputType(): string {
    switch (this.question.type) {
      case 'email':
        return 'email';
      case 'phone':
        return 'tel';
      case 'number':
        return 'number';
      case 'date':
        return 'date';
      default:
        return 'text';
    }
  }

  getCurrentLength(): number {
    return this.value ? this.value.toString().length : 0;
  }

  getMaxLength(): number {
    return this.question.validation?.type === 'maxLength' ? this.question.validation.value : 0;
  }

  onInputChange(event: Event) {
    const target = event.target as HTMLInputElement;
    let newValue = target.value;

    // Handle different input types
    if (this.question.type === 'number') {
      newValue = target.value ? parseFloat(target.value).toString() : '';
    }

    this.value = newValue;
    this.valueChange.emit(newValue);
  }

  onInputFocus() {
    this.inputFocus.emit();
  }

  onInputBlur() {
    this.inputBlur.emit();
  }

  focus() {
    if (this.textInput) {
      this.textInput.nativeElement.focus();
    }
  }
}
