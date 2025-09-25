import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';
import { StrategyStats } from './strategy-builder.types';
import { FullscreenManagerService } from './fullscreen/fullscreen-manager.service';
import { CanvasChromeService } from './flow-canvas/services/canvas-chrome.service';

@Component({
  selector: 'app-strategy-footer',
  standalone: true,
  imports: [CommonModule, SharedModule],
  template: `
    <div class="builder-footer" [class.minimized]="true" data-cy="strategy-footer">
      <!-- Minimal Footer with just secondary actions -->
      <div class="footer-secondary-actions">
        <p-button
          icon="pi pi-sitemap"
          styleClass="p-button-text p-button-sm"
          [class.p-button-primary]="(chrome.outlineOpen$ | async) ?? false"
          (onClick)="toggleOutlinePanel.emit()"
          pTooltip="Outline Panel"
          tooltipPosition="top"
          data-cy="outline-toggle"
        ></p-button>

        <p-button
          icon="pi pi-history"
          styleClass="p-button-text p-button-sm"
          [class.p-button-primary]="(chrome.versionsOpen$ | async) ?? false"
          (onClick)="toggleVersionsPanel.emit()"
          pTooltip="Version History"
          tooltipPosition="top"
          data-cy="versions-toggle"
        ></p-button>

        <p-button
          icon="pi pi-cog"
          styleClass="p-button-text p-button-sm"
          [class.p-button-primary]="isSettingsPanelVisible()"
          (onClick)="toggleSettingsPanel.emit()"
          pTooltip="Strategy Settings"
          tooltipPosition="top"
          data-cy="settings-toggle"
        ></p-button>

        <div class="footer-divider"></div>

        <p-button
          icon="pi pi-question-circle"
          styleClass="p-button-text p-button-sm"
          (onClick)="showHelp.emit()"
          pTooltip="Help & Shortcuts (Ctrl+/)"
          tooltipPosition="top"
          data-cy="help-btn"
        ></p-button>
      </div>
    </div>
  `,
  styles: [`
    .builder-footer {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      height: var(--builder-footer-height, 32px);
      background: var(--theme-bg-elevated);
      border-top: 1px solid var(--theme-border-primary);
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 0 var(--space-2);
      z-index: 1000;
      box-sizing: border-box;
      backdrop-filter: blur(8px);
      background: rgba(255, 255, 255, 0.95);
    }

    .builder-footer.minimized {
      --builder-footer-height: 32px;
    }

    .footer-secondary-actions {
      display: flex;
      align-items: center;
      gap: var(--space-1);
    }

    .footer-secondary-actions .p-button {
      width: 28px;
      height: 28px;
      border-radius: var(--radius-sm);
    }

    .footer-divider {
      width: 1px;
      height: 18px;
      background: var(--theme-border-secondary);
      margin: 0 var(--space-2);
    }

    /* Dark mode support */
    :host-context([data-theme="dark"]) .builder-footer {
      background: rgba(31, 41, 55, 0.95);
      border-top-color: var(--theme-border-primary);
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .builder-footer {
        --builder-footer-height: 36px;
        padding: 0 var(--space-3);
      }

      .footer-secondary-actions {
        gap: var(--space-2);
      }

      .footer-secondary-actions .p-button {
        width: 32px;
        height: 32px;
      }
    }
  `]
})
export class StrategyFooterComponent {
  @Input() stats!: StrategyStats;

  @Output() toggleOutlinePanel = new EventEmitter<void>();
  @Output() toggleVersionsPanel = new EventEmitter<void>();
  @Output() toggleSettingsPanel = new EventEmitter<void>();
  @Output() showHelp = new EventEmitter<void>();

  private fullscreenManager = inject(FullscreenManagerService);
  public chrome = inject(CanvasChromeService);

  isSettingsPanelVisible(): boolean {
    return this.fullscreenManager.isPanelVisible('settings');
  }

  getValidationIconClass(status: string): string {
    switch (status) {
      case 'Valid':
        return 'text-green-500';
      case 'Disconnected':
      case 'Incomplete':
        return 'text-yellow-500';
      case 'Empty':
      default:
        return 'text-gray-500';
    }
  }
}
