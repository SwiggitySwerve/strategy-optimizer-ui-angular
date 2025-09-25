import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';

import { DEFAULT_STRATEGY_TEMPLATES } from './strategy-templates.fixture';
import { StrategyCategory, StrategyTemplate } from './ai-strategy.types';

@Injectable({
  providedIn: 'root'
})
export class AiStrategyTemplateService {
  private readonly strategyTemplates$ = new BehaviorSubject<StrategyTemplate[]>(DEFAULT_STRATEGY_TEMPLATES);

  getStrategyTemplates(): Observable<StrategyTemplate[]> {
    return this.strategyTemplates$.asObservable();
  }

  getStrategyTemplatesByCategory(category: StrategyCategory): Observable<StrategyTemplate[]> {
    return this.strategyTemplates$.pipe(
      map(templates => templates.filter(template => template.category === category))
    );
  }

  getStrategyTemplateById(id: string): Observable<StrategyTemplate | null> {
    return this.strategyTemplates$.pipe(
      map(templates => templates.find(template => template.id === id) ?? null)
    );
  }

  findTemplateById(id: string): StrategyTemplate | null {
    return this.strategyTemplates$.value.find(template => template.id === id) ?? null;
  }
}

