import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';

import { OptimizationResult } from '../../../../core/services/ai-strategy.service';

@Component({
  selector: 'app-optimization-results-dialog',
  standalone: true,
  imports: [CommonModule, DialogModule],
  templateUrl: './optimization-results-dialog.component.html',
  styleUrls: ['./optimization-results-dialog.component.css']
})
export class OptimizationResultsDialogComponent {
  @Input() visible = false;
  @Input() result: OptimizationResult | null = null;

  @Output() visibleChange = new EventEmitter<boolean>();

  handleVisibleChange(nextVisible: boolean): void {
    this.visible = nextVisible;
    this.visibleChange.emit(nextVisible);
  }
}
