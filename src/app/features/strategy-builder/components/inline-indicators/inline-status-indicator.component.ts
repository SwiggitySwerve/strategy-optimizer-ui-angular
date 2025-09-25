import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../../shared/shared.module';

export interface InlineStatus {
  type: 'validation' | 'save' | 'error' | 'success' | 'warning';
  message: string;
  details?: string;
  timestamp?: Date;
  actionLabel?: string;
  actionIcon?: string;
}

@Component({
  selector: 'app-inline-status-indicator',
  standalone: true,
  imports: [CommonModule, SharedModule],
  templateUrl: './inline-status-indicator.component.html',
  styleUrls: ['./inline-status-indicator.component.css']
})
export class InlineStatusIndicatorComponent {
  @Input() status: InlineStatus | null = null;
  @Input() expanded = false;

  @Output() action = new EventEmitter<InlineStatus>();
  @Output() dismiss = new EventEmitter<InlineStatus>();
  @Output() indicatorClick = new EventEmitter<InlineStatus>();

  getStatusClass(): string {
    return this.status ? `status-${this.status.type}` : '';
  }

  getStatusIcon(): string {
    if (!this.status) return '';
    
    switch (this.status.type) {
      case 'validation':
        return 'pi pi-exclamation-triangle';
      case 'save':
        return 'pi pi-save';
      case 'success':
        return 'pi pi-check';
      case 'error':
        return 'pi pi-times-circle';
      case 'warning':
        return 'pi pi-exclamation-triangle';
      default:
        return 'pi pi-info-circle';
    }
  }

  onIndicatorClick(): void {
    if (this.status) {
      this.indicatorClick.emit(this.status);
    }
  }

  onActionClick(event: Event): void {
    event.stopPropagation();
    if (this.status) {
      this.action.emit(this.status);
    }
  }

  onDismiss(event: Event): void {
    event.stopPropagation();
    if (this.status) {
      this.dismiss.emit(this.status);
    }
  }
}
