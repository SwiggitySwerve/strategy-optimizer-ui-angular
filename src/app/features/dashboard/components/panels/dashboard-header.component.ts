import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DatePipe } from '@angular/common';
import { ThemeService } from '../../../../core/services/theme.service';

export interface DashboardHeaderData {
  title: string;
  subtitle?: string;
  lastUpdateTime?: Date;
  isLiveData?: boolean;
  isLoading?: boolean;
}

@Component({
  selector: 'app-dashboard-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-header">
      <div class="header-content">
        <div class="header-text">
          <h1>{{ headerData?.title || 'Dashboard' }}</h1>
          <p *ngIf="headerData?.subtitle">{{ headerData!.subtitle }}</p>
        </div>
        <div class="header-actions">
          <div class="action-buttons">
            <button 
              class="theme-toggle-btn"
              (click)="onToggleTheme()"
              [attr.aria-label]="(isDarkMode$ | async) ? 'Switch to light mode' : 'Switch to dark mode'"
              title="{{ (isDarkMode$ | async) ? 'Switch to light mode' : 'Switch to dark mode' }}">
              <i class="pi" [class.pi-sun]="!(isDarkMode$ | async)" [class.pi-moon]="isDarkMode$ | async"></i>
            </button>
            <button 
              class="refresh-btn"
              (click)="onRefresh()"
              [disabled]="headerData?.isLoading"
              aria-label="Refresh dashboard">
              <i class="pi pi-refresh" [class.pi-spin]="headerData?.isLoading"></i>
            </button>
            <button 
              class="settings-btn"
              (click)="onSettings()"
              aria-label="Open settings">
              <i class="pi pi-cog"></i>
            </button>
          </div>
          <div class="status-indicators" *ngIf="headerData">
            <span class="status-dot" [class.live]="headerData!.isLiveData"></span>
            <span class="status-text">
              {{ headerData!.isLiveData ? 'Live' : 'Static' }}
            </span>
          </div>
          <small *ngIf="headerData?.lastUpdateTime">
            Last updated: {{ headerData!.lastUpdateTime | date:'short' }}
          </small>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 24px;
      border-radius: 12px;
      margin-bottom: 24px;
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .header-text h1 {
      margin: 0 0 8px 0;
      font-size: 28px;
      font-weight: 600;
    }

    .header-text p {
      margin: 0;
      opacity: 0.9;
      font-size: 16px;
    }

    .header-actions {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
    }

    .action-buttons {
      display: flex;
      gap: 8px;
      margin-bottom: 8px;
    }

    .theme-toggle-btn,
    .refresh-btn,
    .settings-btn {
      background: rgba(255, 255, 255, 0.2);
      border: 1px solid rgba(255, 255, 255, 0.3);
      color: white;
      padding: 8px 12px;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 36px;
      height: 36px;
    }

    .theme-toggle-btn:hover,
    .refresh-btn:hover,
    .settings-btn:hover {
      background: rgba(255, 255, 255, 0.3);
      border-color: rgba(255, 255, 255, 0.5);
      transform: translateY(-1px);
    }

    .theme-toggle-btn:disabled,
    .refresh-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
    }

    .pi-spin {
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .status-indicators {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #ff6b6b;
    }

    .status-dot.live {
      background: #51cf66;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0% { opacity: 1; }
      50% { opacity: 0.5; }
      100% { opacity: 1; }
    }

    .status-text {
      font-weight: 500;
    }

    small {
      font-size: 12px;
      opacity: 0.8;
    }

    /* Dark mode support */
    :host-context([data-theme="dark"]) .dashboard-header {
      background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
    }

    :host-context([data-theme="dark"]) .theme-toggle-btn,
    :host-context([data-theme="dark"]) .refresh-btn,
    :host-context([data-theme="dark"]) .settings-btn {
      background: rgba(255, 255, 255, 0.1);
      border-color: rgba(255, 255, 255, 0.2);
    }

    :host-context([data-theme="dark"]) .theme-toggle-btn:hover,
    :host-context([data-theme="dark"]) .refresh-btn:hover,
    :host-context([data-theme="dark"]) .settings-btn:hover {
      background: rgba(255, 255, 255, 0.2);
      border-color: rgba(255, 255, 255, 0.3);
    }

    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
      }

      .header-actions {
        align-items: flex-start;
      }

      .action-buttons {
        flex-wrap: wrap;
      }
    }
  `]
})
export class DashboardHeaderComponent {
  @Input() headerData?: DashboardHeaderData;
  @Output() refresh = new EventEmitter<void>();
  @Output() settings = new EventEmitter<void>();
  @Output() toggleTheme = new EventEmitter<void>();

  private themeService = inject(ThemeService);
  isDarkMode$ = this.themeService.isDarkMode$;

  onRefresh(): void {
    this.refresh.emit();
  }

  onSettings(): void {
    this.settings.emit();
  }

  onToggleTheme(): void {
    this.toggleTheme.emit();
  }
}
