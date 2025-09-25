import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Strategy } from '../../../store/app.state';

@Component({
  selector: 'app-strategy-card-footer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card-footer">
      <div class="footer-spacer"></div>
      <div class="strategy-actions">
        <button 
          class="btn btn-sm btn-outline" 
          (click)="onDuplicate($event)" 
          title="Duplicate Strategy" 
          [attr.aria-label]="'Duplicate ' + strategy.name"
        >
          <i class="pi pi-copy"></i>
          <span class="btn-label">Duplicate</span>
        </button>
        <button 
          class="btn btn-sm btn-outline btn-danger" 
          (click)="onDelete($event)" 
          title="Delete Strategy" 
          [attr.aria-label]="'Delete ' + strategy.name"
        >
          <i class="pi pi-trash"></i>
          <span class="btn-label">Delete</span>
        </button>
        <div class="menu-wrapper">
          <button 
            class="btn btn-sm btn-secondary more-btn" 
            (click)="toggleMenu(); $event.stopPropagation()" 
            [attr.aria-expanded]="showMenu" 
            title="More Options" 
            [attr.aria-label]="'More options for ' + strategy.name"
          >
            <i class="pi pi-ellipsis-h"></i>
          </button>
          <div class="card-menu" *ngIf="showMenu" (click)="$event.stopPropagation()">
            <button class="menu-item" (click)="onOpen($event)">
              <i class="pi pi-pencil"></i><span>Open</span>
            </button>
            <button class="menu-item" (click)="onDuplicate($event)">
              <i class="pi pi-copy"></i><span>Duplicate</span>
            </button>
            <button class="menu-item danger" (click)="onDelete($event)">
              <i class="pi pi-trash"></i><span>Delete</span>
            </button>
          </div>
        </div>
      </div>
      <div class="footer-spacer"></div>
    </div>
  `,
  styles: [`
    .card-footer {
      padding: var(--space-3) var(--space-4);
      background: var(--theme-bg-elevated);
      border-top: 1px solid var(--theme-border-primary);
      display: flex;
      justify-content: center;
      align-items: center;
      margin-top: auto;
      min-height: 60px;
      flex-shrink: 0;
    }

    .footer-spacer {
      flex: 1;
    }

    .strategy-actions {
      display: flex;
      align-items: center;
      gap: var(--space-1-5);
      flex-shrink: 0;
    }

    .btn {
      padding: var(--space-1-5) var(--space-2-5);
      border: 1px solid var(--button-secondary-border);
      border-radius: var(--radius-sm);
      background: var(--button-secondary-bg);
      color: var(--button-secondary-text);
      cursor: pointer;
      font-size: var(--font-size-xs);
      transition: all var(--transition-base);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-1);
      position: relative;
      overflow: hidden;
      min-width: 36px;
      height: 32px;
      white-space: nowrap;
    }

    .btn-label {
      font-size: var(--font-size-xs);
      font-weight: var(--font-weight-medium);
      line-height: 1;
    }

    .btn:hover {
      background: var(--button-secondary-hover-bg);
      transform: translateY(-1px);
    }

    .btn:active {
      transform: translateY(0);
    }

    .btn-outline {
      background: transparent;
    }

    .btn-danger {
      color: var(--danger-600);
      border-color: var(--danger-300);
    }

    .btn-danger:hover {
      background: var(--danger-500);
      color: white;
      border-color: var(--danger-500);
    }

    .btn-sm {
      padding: var(--space-1) var(--space-2);
      min-width: 32px;
      height: 28px;
    }

    .menu-wrapper {
      position: relative;
    }

    .card-menu {
      position: absolute;
      top: 0;
      right: 0;
      bottom: 100%;
      background: var(--dropdown-bg);
      border: 1px solid var(--dropdown-border);
      border-radius: var(--radius-md);
      box-shadow: var(--dropdown-shadow);
      z-index: var(--z-dropdown);
      min-width: 140px;
      margin-bottom: var(--space-1);
      padding: var(--space-1);
    }

    .menu-item {
      width: 100%;
      padding: var(--space-2) var(--space-3);
      border: none;
      background: none;
      color: var(--theme-text-primary);
      cursor: pointer;
      font-size: var(--font-size-sm);
      text-align: left;
      display: flex;
      align-items: center;
      gap: var(--space-2);
      transition: all var(--transition-base);
      border-radius: var(--radius-sm);
    }

    .menu-item:hover {
      background: var(--dropdown-item-hover-bg);
    }

    .menu-item.danger {
      color: var(--danger-600);
    }

    .menu-item.danger:hover {
      background: var(--danger-500);
      color: white;
    }

    .menu-item i {
      font-size: 14px;
      min-width: 16px;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .card-footer {
        padding: var(--space-2) var(--space-3);
        min-height: 50px;
      }

      .btn-label {
        display: none;
      }

      .btn {
        min-width: 28px;
        height: 28px;
        padding: var(--space-1);
      }

      .strategy-actions {
        gap: var(--space-1);
      }
    }

    /* Accessibility Enhancements */
    @media (prefers-reduced-motion: reduce) {
      .btn {
        transition: none !important;
      }
    }

    /* High Contrast Mode */
    @media (prefers-contrast: high) {
      .btn {
        border-width: 2px;
      }
    }
  `]
})
export class StrategyCardFooterComponent {
  @Input() strategy!: Strategy;
  @Input() showMenu = false;

  @Output() open = new EventEmitter<Event>();
  @Output() duplicate = new EventEmitter<Event>();
  @Output() delete = new EventEmitter<Event>();
  @Output() menuToggle = new EventEmitter<boolean>();

  onOpen(event: Event): void {
    event.stopPropagation();
    this.open.emit(event);
  }

  onDuplicate(event: Event): void {
    event.stopPropagation();
    this.duplicate.emit(event);
  }

  onDelete(event: Event): void {
    event.stopPropagation();
    this.delete.emit(event);
  }

  toggleMenu(): void {
    this.menuToggle.emit(!this.showMenu);
  }
}
