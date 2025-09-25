import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../../shared/shared.module';
import { ResponsiveLayoutService } from '../../services/responsive-layout.service';

export interface MobilePanelConfig {
  id: string;
  title: string;
  icon: string;
  priority: number;
  isActive: boolean;
  hasContent: boolean;
}

@Component({
  selector: 'app-mobile-panel-manager',
  standalone: true,
  imports: [CommonModule, SharedModule],
  template: `
    <div class="mobile-panel-manager" *ngIf="responsiveLayout.isMobile && panels.length > 0">
      <!-- Panel Tabs -->
      <div class="panel-tabs">
        <button
          *ngFor="let panel of visiblePanels"
          class="panel-tab"
          [class.active]="panel.id === activePanelId"
          (click)="selectPanel(panel.id)"
        >
          <i [class]="panel.icon"></i>
          <span class="tab-label">{{ panel.title }}</span>
        </button>
      </div>

      <!-- Active Panel Content -->
      <div class="panel-content" *ngIf="activePanelId">
        <div class="panel-header">
          <h3>{{ getActivePanel()?.title }}</h3>
          <button class="close-btn" (click)="closePanel()">
            <i class="pi pi-times"></i>
          </button>
        </div>
        
        <!-- Panel content area -->
        <div class="panel-body">
          <ng-content></ng-content>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .mobile-panel-manager {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: var(--theme-bg-elevated);
      border-top: 1px solid var(--theme-border-primary);
      z-index: 200;
      max-height: 60vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.15);
    }

    .panel-tabs {
      display: flex;
      background: var(--theme-bg-secondary);
      border-bottom: 1px solid var(--theme-border-secondary);
      overflow-x: auto;
      scrollbar-width: none;
    }

    .panel-tabs::-webkit-scrollbar {
      display: none;
    }

    .panel-tab {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-3) var(--space-4);
      background: none;
      border: none;
      cursor: pointer;
      white-space: nowrap;
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
      transition: all 0.2s;
      min-width: 120px;
      justify-content: center;
    }

    .panel-tab:hover {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
    }

    .panel-tab.active {
      background: var(--theme-bg-elevated);
      color: var(--theme-accent-primary);
      border-bottom: 2px solid var(--theme-accent-primary);
    }

    .tab-label {
      font-weight: 500;
    }

    .panel-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--space-3) var(--space-4);
      background: var(--theme-bg-secondary);
      border-bottom: 1px solid var(--theme-border-secondary);
    }

    .panel-header h3 {
      margin: 0;
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .close-btn {
      width: 32px;
      height: 32px;
      background: none;
      border: none;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: var(--theme-text-secondary);
      transition: all 0.2s;
    }

    .close-btn:hover {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
    }

    .panel-body {
      flex: 1;
      overflow-y: auto;
      padding: var(--space-4);
    }

    /* Dark mode support */
    :host-context([data-theme="dark"]) .mobile-panel-manager {
      background: var(--theme-bg-elevated);
      border-top-color: var(--theme-border-primary);
    }

    /* Slide in animation */
    .mobile-panel-manager {
      animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    @keyframes slideUp {
      from {
        transform: translateY(100%);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    /* Ultra mobile (< 480px) optimizations */
    @media (max-width: 480px) {
      .panel-tab {
        min-width: 100px;
        padding: var(--space-2) var(--space-3);
        font-size: 12px;
      }

      .tab-label {
        display: none;
      }

      .panel-header {
        padding: var(--space-2) var(--space-3);
      }

      .panel-body {
        padding: var(--space-3);
      }
    }
  `]
})
export class MobilePanelManagerComponent {
  @Input() panels: MobilePanelConfig[] = [];
  @Input() activePanelId: string | null = null;

  @Output() panelSelected = new EventEmitter<string>();
  @Output() panelClosed = new EventEmitter<void>();

  public responsiveLayout = inject(ResponsiveLayoutService);

  get visiblePanels(): MobilePanelConfig[] {
    // Sort by priority and show only panels with content
    return this.panels
      .filter(panel => panel.hasContent)
      .sort((a, b) => a.priority - b.priority)
      .slice(0, this.responsiveLayout.layoutConfig.maxPanels);
  }

  selectPanel(panelId: string): void {
    if (this.activePanelId === panelId) {
      // Close if already active
      this.closePanel();
    } else {
      this.panelSelected.emit(panelId);
    }
  }

  closePanel(): void {
    this.panelClosed.emit();
  }

  getActivePanel(): MobilePanelConfig | undefined {
    return this.panels.find(panel => panel.id === this.activePanelId);
  }
}
