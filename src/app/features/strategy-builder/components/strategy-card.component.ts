import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Strategy } from '../../../store/app.state';
import { StrategyCardAnalysisService, StrategyAnalysis } from '../services/strategy-card-analysis.service';
import { StrategyCardHeaderComponent } from './strategy-card-header.component';
import { StrategyCardBodyComponent } from './strategy-card-body.component';
import { StrategyCardFooterComponent } from './strategy-card-footer.component';

@Component({
  selector: 'app-strategy-card',
  standalone: true,
  imports: [
    CommonModule,
    StrategyCardHeaderComponent,
    StrategyCardBodyComponent,
    StrategyCardFooterComponent
  ],
  template: `
    <div
      class="strategy-card"
      [class.empty-strategy]="analysis.isEmpty"
      [class.incomplete-strategy]="analysis.isIncomplete"
      (click)="onCardClick()"
      (keyup.enter)="onCardClick()"
      (keyup.space)="onCardClick()"
      tabindex="0"
      role="button"
      [attr.aria-label]="'Open strategy: ' + strategy.name"
      data-cy="strategy-card"
    >
      <!-- Header -->
      <app-strategy-card-header
        [strategy]="strategy"
        [analysis]="analysis">
      </app-strategy-card-header>

      <!-- Body -->
      <app-strategy-card-body
        [strategy]="strategy"
        [analysis]="analysis">
      </app-strategy-card-body>

      <!-- Footer -->
      <app-strategy-card-footer
        [strategy]="strategy"
        [showMenu]="showMenu"
        (open)="onCardClick()"
        (duplicate)="onDuplicate($event)"
        (delete)="onDelete($event)"
        (menuToggle)="onMenuToggle($event)">
      </app-strategy-card-footer>
    </div>
  `,
  styles: [`
    .strategy-card {
      position: relative;
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: var(--radius-lg);
      cursor: pointer;
      transition: all var(--transition-base);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: var(--card-shadow);
      height: 300px;
      width: 100%;
      max-width: none;
    }

    .strategy-card:hover {
      border-color: var(--theme-border-focus);
      box-shadow: var(--card-hover-shadow);
      transform: translateY(-2px);
    }

    .strategy-card:focus {
      outline: 2px solid var(--theme-border-focus);
      outline-offset: 2px;
    }

    .strategy-card.empty-strategy {
      border: 1px solid var(--neutral-300);
      background: var(--neutral-50);
    }

    .strategy-card.incomplete-strategy {
      border-left: 3px solid var(--warning-400);
    }

    /* Dark Theme */
    [data-theme="dark"] .strategy-card.empty-strategy {
      border: 1px solid var(--neutral-700);
      background: var(--neutral-800);
    }

    [data-theme="dark"] .strategy-card.incomplete-strategy {
      border-left-color: var(--warning-500);
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .strategy-card {
        height: 280px;
      }
    }

    /* Accessibility Enhancements */
    @media (prefers-reduced-motion: reduce) {
      .strategy-card {
        transition: none !important;
      }
    }

    /* High Contrast Mode */
    @media (prefers-contrast: high) {
      .strategy-card {
        border-width: 2px;
      }
    }
  `]
})
export class StrategyCardComponent {
  @Input() strategy!: Strategy;
  @Input() showMenu = false;

  @Output() cardClick = new EventEmitter<Strategy>();
  @Output() duplicate = new EventEmitter<{ event: Event; strategy: Strategy }>();
  @Output() delete = new EventEmitter<{ event: Event; strategy: Strategy }>();
  @Output() menuToggle = new EventEmitter<boolean>();

  private analysisService = inject(StrategyCardAnalysisService);

  get analysis(): StrategyAnalysis {
    return this.analysisService.analyzeStrategy(this.strategy);
  }

  onCardClick(): void {
    console.log('🎯 Strategy card clicked!');
    console.log('📍 Strategy object:', this.strategy);
    console.log('🆔 Strategy ID:', this.strategy?.id);
    console.log('🏷️ Strategy name:', this.strategy?.name);
    console.log('📤 Emitting cardClick event with strategy ID:', this.strategy?.id);
    this.cardClick.emit(this.strategy);
    console.log('✅ Card click event emitted');
  }

  onDuplicate(event: Event): void {
    event.stopPropagation();
    this.duplicate.emit({ event, strategy: this.strategy });
  }

  onDelete(event: Event): void {
    event.stopPropagation();
    this.delete.emit({ event, strategy: this.strategy });
  }

  onMenuToggle(show: boolean): void {
    this.menuToggle.emit(show);
  }
}
