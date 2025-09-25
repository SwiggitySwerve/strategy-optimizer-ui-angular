import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DropdownModule } from 'primeng/dropdown';
import { ProgressBarModule } from 'primeng/progressbar';
import { Subject, takeUntil } from 'rxjs';

import { StrategyTemplate } from '../../../../core/services/ai-strategy.service';
import {
  LabeledOption,
  MarketVolatility,
  StrategyComplexity,
  StrategyGenerationMethod,
  StrategyGenerationRequest,
  StrategyRiskLevel,
  StrategyTrend
} from './ai-strategy-builder.types';

interface StrategyGenerationFormValue {
  method: StrategyGenerationMethod;
  templateId: string | null;
  complexity: StrategyComplexity;
  riskLevel: StrategyRiskLevel;
  volatility: MarketVolatility;
  trend: StrategyTrend;
}

interface StrategyGenerationFormControls {
  method: FormControl<StrategyGenerationMethod>;
  templateId: FormControl<string | null>;
  complexity: FormControl<StrategyComplexity>;
  riskLevel: FormControl<StrategyRiskLevel>;
  volatility: FormControl<MarketVolatility>;
  trend: FormControl<StrategyTrend>;
}

@Component({
  selector: 'app-strategy-generation-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    CardModule,
    DropdownModule,
    ProgressBarModule
  ],
  templateUrl: './strategy-generation-form.component.html',
  styleUrls: ['./strategy-generation-form.component.css']
})
export class StrategyGenerationFormComponent implements OnDestroy {
  @Input() templates: StrategyTemplate[] = [];
  @Input() isGenerating = false;
  @Input() generationProgress = 0;
  @Input() generationStatus = '';

  @Output() generate = new EventEmitter<StrategyGenerationRequest>();
  @Output() clear = new EventEmitter<void>();

  readonly generationMethods: LabeledOption<StrategyGenerationMethod>[] = [
    { label: 'Template Based', value: 'template' },
    { label: 'Genetic Algorithm', value: 'genetic' },
    { label: 'Machine Learning', value: 'ml' },
    { label: 'From Scratch', value: 'scratch' }
  ];

  readonly complexityOptions: LabeledOption<StrategyComplexity>[] = [
    { label: 'Simple', value: 'simple' },
    { label: 'Medium', value: 'medium' },
    { label: 'Complex', value: 'complex' }
  ];

  readonly riskLevelOptions: LabeledOption<StrategyRiskLevel>[] = [
    { label: 'Low Risk', value: 'low' },
    { label: 'Medium Risk', value: 'medium' },
    { label: 'High Risk', value: 'high' }
  ];

  readonly volatilityOptions: LabeledOption<MarketVolatility>[] = [
    { label: 'Low Volatility', value: 'low' },
    { label: 'Medium Volatility', value: 'medium' },
    { label: 'High Volatility', value: 'high' }
  ];

  readonly trendOptions: LabeledOption<StrategyTrend>[] = [
    { label: 'Bull Market', value: 'bull' },
    { label: 'Bear Market', value: 'bear' },
    { label: 'Sideways Market', value: 'sideways' }
  ];

  readonly form: FormGroup<StrategyGenerationFormControls>;

  private readonly destroy$ = new Subject<void>();
  private readonly defaultValue: StrategyGenerationFormValue = {
    method: 'template',
    templateId: null,
    complexity: 'medium',
    riskLevel: 'medium',
    volatility: 'medium',
    trend: 'bull'
  };

  constructor() {
    this.form = new FormGroup<StrategyGenerationFormControls>({
      method: new FormControl<StrategyGenerationMethod>(this.defaultValue.method, {
        nonNullable: true,
        validators: [Validators.required]
      }),
      templateId: new FormControl<string | null>(this.defaultValue.templateId),
      complexity: new FormControl<StrategyComplexity>(this.defaultValue.complexity, {
        nonNullable: true,
        validators: [Validators.required]
      }),
      riskLevel: new FormControl<StrategyRiskLevel>(this.defaultValue.riskLevel, {
        nonNullable: true,
        validators: [Validators.required]
      }),
      volatility: new FormControl<MarketVolatility>(this.defaultValue.volatility, {
        nonNullable: true,
        validators: [Validators.required]
      }),
      trend: new FormControl<StrategyTrend>(this.defaultValue.trend, {
        nonNullable: true,
        validators: [Validators.required]
      })
    });

    this.form.controls.method.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(method => this.updateTemplateValidator(method));

    this.updateTemplateValidator(this.form.controls.method.value);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const request: StrategyGenerationRequest = {
      method: value.method,
      templateId: value.method === 'template' ? value.templateId ?? undefined : undefined,
      complexity: value.complexity,
      riskLevel: value.riskLevel,
      volatility: value.volatility,
      trend: value.trend
    };

    this.generate.emit(request);
  }

  onClear(): void {
    this.form.reset(this.defaultValue);
    this.updateTemplateValidator(this.form.controls.method.value);
    this.clear.emit();
  }

  get shouldShowTemplateSelect(): boolean {
    return this.form.controls.method.value === 'template';
  }

  private updateTemplateValidator(method: StrategyGenerationMethod): void {
    const templateControl = this.form.controls.templateId;

    if (method === 'template') {
      templateControl.addValidators(Validators.required);
    } else {
      templateControl.removeValidators(Validators.required);
      templateControl.setValue(null, { emitEvent: false });
    }

    templateControl.updateValueAndValidity({ emitEvent: false });
  }
}
