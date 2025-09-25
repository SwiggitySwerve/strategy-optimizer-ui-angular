import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';

import { GeneratedStrategy } from '../../../../core/services/ai-strategy.service';

@Component({
  selector: 'app-generated-strategies-list',
  standalone: true,
  imports: [CommonModule, CardModule],
  templateUrl: './generated-strategies-list.component.html',
  styleUrls: ['./generated-strategies-list.component.css']
})
export class GeneratedStrategiesListComponent {
  @Input() strategies: GeneratedStrategy[] = [];
  @Input() selectedStrategy: GeneratedStrategy | null = null;

  @Output() strategySelected = new EventEmitter<GeneratedStrategy>();

  onSelect(strategy: GeneratedStrategy): void {
    this.strategySelected.emit(strategy);
  }

  onStrategyKeyDown(event: KeyboardEvent, strategy: GeneratedStrategy): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.onSelect(strategy);
    }
  }

  trackByStrategyId(_index: number, strategy: GeneratedStrategy): string {
    return strategy.id;
  }
}
