import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button
      class="theme-toggle"
      (click)="toggleTheme()"
      [attr.aria-label]="isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'"
      type="button"
    >
      <div class="toggle-track" [class.dark]="isDarkMode">
        <div class="toggle-thumb" [class.dark]="isDarkMode">
          <i class="theme-icon" [class]="isDarkMode ? 'pi pi-moon' : 'pi pi-sun'"></i>
        </div>
      </div>
      <span class="toggle-label" *ngIf="showLabel">
        {{ isDarkMode ? 'Dark' : 'Light' }}
      </span>
    </button>
  `,
  styles: [`
    .theme-toggle {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      border: none;
      background: none;
      border-radius: 20px;
      cursor: pointer;
      transition: all 0.3s ease;
      font-size: 14px;
      color: var(--text-color);
    }

    .theme-toggle:hover {
      background: var(--surface-hover);
    }

    .toggle-track {
      position: relative;
      width: 44px;
      height: 24px;
      background: var(--surface-border);
      border-radius: 12px;
      transition: background 0.3s ease;
    }

    .toggle-track.dark {
      background: var(--primary-color);
    }

    .toggle-thumb {
      position: absolute;
      top: 2px;
      left: 2px;
      width: 20px;
      height: 20px;
      background: white;
      border-radius: 50%;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .toggle-thumb.dark {
      left: 22px;
      transform: scale(0.9);
    }

    .theme-icon {
      font-size: 12px;
      color: var(--primary-color);
      transition: color 0.3s ease;
    }

    .toggle-thumb.dark .theme-icon {
      color: var(--primary-color);
    }

    .toggle-label {
      font-size: 12px;
      font-weight: 500;
      min-width: 32px;
      text-align: center;
    }

    /* Mobile responsive */
    @media (max-width: 768px) {
      .toggle-label {
        display: none;
      }

      .theme-toggle {
        padding: 4px 8px;
      }

      .toggle-track {
        width: 36px;
        height: 20px;
      }

      .toggle-thumb {
        width: 16px;
        height: 16px;
      }

      .toggle-thumb.dark {
        left: 18px;
      }

      .theme-icon {
        font-size: 10px;
      }
    }
  `]
})
export class ThemeToggleComponent implements OnInit {
  @Input() showLabel = false;
  isDarkMode = false;

  constructor(private themeService: ThemeService) {}

  ngOnInit(): void {
    // Subscribe to theme changes
    this.themeService.isDarkMode$.subscribe((isDark: boolean) => {
      this.isDarkMode = isDark;
    });
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}