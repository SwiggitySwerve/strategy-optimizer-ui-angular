import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';

import { GeneratedStrategy } from '../../../../core/services/ai-strategy.service';

@Component({
  selector: 'app-strategy-details',
  standalone: true,
  imports: [CommonModule, ButtonModule, CardModule],
  templateUrl: './strategy-details.component.html',
  styleUrls: ['./strategy-details.component.css']
})
export class StrategyDetailsComponent {
  @Input() strategy: GeneratedStrategy | null = null;

  @Output() optimize = new EventEmitter<void>();
  @Output() validate = new EventEmitter<void>();
  @Output() save = new EventEmitter<void>();

  onOptimize(): void {
    this.optimize.emit();
  }

  onValidate(): void {
    this.validate.emit();
  }

  onSave(): void {
    this.save.emit();
  }
}
