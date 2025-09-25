import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';

export interface StrategyStats {
  nodeCount: number;
  connectionCount: number;
  validationStatus: string;
  validationStatusClass: string;
}

export interface FooterActions {
  onClearCanvas: () => void;
  onValidateStrategy: () => void;
}

@Component({
  selector: 'app-strategy-builder-footer',
  standalone: true,
  imports: [CommonModule, SharedModule],
  template: `
    <div class="builder-footer">
      <div class="summary-stats">
        <div class="stat-item">
          <i class="pi pi-sitemap"></i>
          <span class="stat-value">{{ stats.nodeCount }}</span>
          <span class="stat-label">Nodes</span>
        </div>

        <div class="stat-item">
          <i class="pi pi-link"></i>
          <span class="stat-value">{{ stats.connectionCount }}</span>
          <span class="stat-label">Connections</span>
        </div>

        <div class="stat-item">
          <i class="pi pi-check-circle" [class]="stats.validationStatusClass"></i>
          <span class="stat-value">{{ stats.validationStatus }}</span>
          <span class="stat-label">Validation</span>
        </div>
      </div>

      <div class="footer-actions">
        <p-button
          label="Clear Canvas"
          icon="pi pi-trash"
          styleClass="p-button-danger p-button-sm"
          (onClick)="onClearCanvas()"
        ></p-button>

        <p-button
          label="Validate Strategy"
          icon="pi pi-search"
          styleClass="p-button-info p-button-sm"
          (onClick)="onValidateStrategy()"
        ></p-button>
      </div>
    </div>
  `,
  styleUrls: ['./strategy-builder-footer.component.css']
})
export class StrategyBuilderFooterComponent {
  @Input() stats!: StrategyStats;
  @Output() clearCanvas = new EventEmitter<void>();
  @Output() validateStrategy = new EventEmitter<void>();

  onClearCanvas(): void {
    this.clearCanvas.emit();
  }

  onValidateStrategy(): void {
    this.validateStrategy.emit();
  }
}
