import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DraggablePanelDirective } from '../flow-canvas/directives/draggable-panel.directive';

export interface StrategySettings {
  instrument: string;
  timeframe: string;
  baseCurrency: string;
  quoteCurrency: string;
  leverage: number;
  fees: {
    makerFee: number;
    takerFee: number;
    slippage: number;
  };
  riskManagement: {
    maxDrawdown: number;
    maxPositionSize: number;
    stopLossPercentage: number;
  };
  execution: {
    orderType: 'market' | 'limit' | 'stop';
    positionSizeType: 'fixed' | 'percentage';
    positionSize: number;
  };
}

@Component({
  selector: 'app-strategy-settings-panel',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DraggablePanelDirective],
  template: `
    <div class="strategy-settings-panel" appDraggablePanel dragRootSelector=".builder-canvas-area" dragHandleSelector=".panel-header" storageKey="strategySettingsPos">
      <div class="panel-header">
        <h3>Strategy Settings</h3>
        <div class="header-actions">
          <button type="button" class="btn-icon" (click)="resetToDefaults()" title="Reset to defaults">
            <i class="pi pi-refresh"></i>
          </button>
        </div>
      </div>

      <form [formGroup]="settingsForm" (ngSubmit)="onSave()" class="panel-content">
        <!-- Trading Pair / Instrument -->
        <div class="form-section">
          <h4>Trading Instrument</h4>

          <div class="form-group">
            <label for="instrument">Trading Pair</label>
            <select id="instrument" class="form-control" formControlName="instrument">
              <option *ngFor="let pair of availablePairs" [value]="pair.value">
                {{ pair.label }}
              </option>
            </select>
            <div class="form-helper">Select the trading pair for your strategy</div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="baseCurrency">Base Currency</label>
              <input id="baseCurrency" type="text" class="form-control" formControlName="baseCurrency" readonly>
            </div>
            <div class="form-group">
              <label for="quoteCurrency">Quote Currency</label>
              <input id="quoteCurrency" type="text" class="form-control" formControlName="quoteCurrency" readonly>
            </div>
          </div>
        </div>

        <!-- Timeframe Settings -->
        <div class="form-section">
          <h4>Timeframe & Leverage</h4>

          <div class="form-row">
            <div class="form-group">
              <label for="timeframe">Chart Timeframe</label>
              <select id="timeframe" class="form-control" formControlName="timeframe">
                <option value="1m">1 Minute</option>
                <option value="5m">5 Minutes</option>
                <option value="15m">15 Minutes</option>
                <option value="30m">30 Minutes</option>
                <option value="1h">1 Hour</option>
                <option value="4h">4 Hours</option>
                <option value="1d">1 Day</option>
                <option value="1w">1 Week</option>
              </select>
            </div>
            <div class="form-group">
              <label for="leverage">Leverage</label>
              <input id="leverage" type="number" class="form-control" formControlName="leverage" min="1" max="100" step="0.1">
              <div class="form-helper">1x = no leverage</div>
            </div>
          </div>
        </div>

        <!-- Fee Structure -->
        <div class="form-section">
          <h4>Fee Structure</h4>

          <div class="form-row">
            <div class="form-group">
              <label for="makerFee">Maker Fee (%)</label>
              <input id="makerFee" type="number" class="form-control" formControlName="makerFee" min="0" max="1" step="0.001">
              <div class="form-helper">Fee for providing liquidity</div>
            </div>
            <div class="form-group">
              <label for="takerFee">Taker Fee (%)</label>
              <input id="takerFee" type="number" class="form-control" formControlName="takerFee" min="0" max="1" step="0.001">
              <div class="form-helper">Fee for taking liquidity</div>
            </div>
          </div>

          <div class="form-group">
            <label for="slippage">Expected Slippage (%)</label>
            <input id="slippage" type="number" class="form-control" formControlName="slippage" min="0" max="5" step="0.01">
            <div class="form-helper">Expected price slippage for market orders</div>
          </div>
        </div>

        <!-- Risk Management -->
        <div class="form-section">
          <h4>Risk Management</h4>

          <div class="form-row">
            <div class="form-group">
              <label for="maxDrawdown">Max Drawdown (%)</label>
              <input id="maxDrawdown" type="number" class="form-control" formControlName="maxDrawdown" min="0" max="100" step="0.1">
              <div class="form-helper">Maximum allowed drawdown before stopping</div>
            </div>
            <div class="form-group">
              <label for="maxPositionSize">Max Position Size</label>
              <input id="maxPositionSize" type="number" class="form-control" formControlName="maxPositionSize" min="0" step="0.001">
              <div class="form-helper">Maximum position size in base currency</div>
            </div>
          </div>

          <div class="form-group">
            <label for="stopLossPercentage">Default Stop Loss (%)</label>
            <input id="stopLossPercentage" type="number" class="form-control" formControlName="stopLossPercentage" min="0" max="50" step="0.1">
            <div class="form-helper">Default stop loss percentage for positions</div>
          </div>
        </div>

        <!-- Execution Settings -->
        <div class="form-section">
          <h4>Execution Settings</h4>

          <div class="form-row">
            <div class="form-group">
              <label for="orderType">Default Order Type</label>
              <select id="orderType" class="form-control" formControlName="orderType">
                <option value="market">Market Order</option>
                <option value="limit">Limit Order</option>
                <option value="stop">Stop Order</option>
              </select>
            </div>
            <div class="form-group">
              <label for="positionSizeType">Position Size Type</label>
              <select id="positionSizeType" class="form-control" formControlName="positionSizeType">
                <option value="fixed">Fixed Amount</option>
                <option value="percentage">Percentage of Balance</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label for="positionSize">Position Size</label>
            <input id="positionSize" type="number" class="form-control" formControlName="positionSize" min="0" step="0.001">
            <div class="form-helper" *ngIf="settingsForm.get('positionSizeType')?.value === 'fixed'">
              Position size in base currency
            </div>
            <div class="form-helper" *ngIf="settingsForm.get('positionSizeType')?.value === 'percentage'">
              Position size as percentage of available balance
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="form-actions">
          <button type="submit" class="btn btn-primary" [disabled]="!settingsForm.valid">
            <i class="pi pi-save"></i>
            Save Settings
          </button>
          <button type="button" class="btn btn-secondary" (click)="onCancel()">
            <i class="pi pi-times"></i>
            Cancel
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .strategy-settings-panel {
      width: 400px;
      height: 100%;
      background: var(--theme-bg-elevated);
      border-left: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      display: flex;
      flex-direction: column;
      box-shadow: var(--shadow-lg);
    }

    .panel-header {
      padding: var(--space-4);
      border-bottom: 1px solid var(--theme-border-primary);
      background: var(--theme-bg-secondary);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .panel-header h3 {
      margin: 0;
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .header-actions {
      display: flex;
      gap: var(--space-2);
    }

    .btn-icon {
      width: 32px;
      height: 32px;
      border: none;
      background: transparent;
      border-radius: var(--radius-sm);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--theme-text-secondary);
      transition: all 0.2s ease;
    }

    .btn-icon:hover {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
    }

    .panel-content {
      flex: 1;
      padding: var(--space-4);
      overflow-y: auto;
    }

    .form-section {
      margin-bottom: var(--space-6);
      padding: var(--space-4);
      background: var(--theme-bg-primary);
      border-radius: var(--radius-md);
      border: 1px solid var(--theme-border-secondary);
    }

    .form-section h4 {
      margin: 0 0 var(--space-4) 0;
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--theme-text-primary);
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    .form-section h4::before {
      content: '';
      width: 4px;
      height: 16px;
      background: var(--theme-primary);
      border-radius: var(--radius-sm);
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-3);
    }

    .form-group {
      margin-bottom: var(--space-4);
    }

    .form-group label {
      display: block;
      margin-bottom: var(--space-1-5);
      font-size: var(--font-size-sm);
      font-weight: 500;
      color: var(--theme-text-primary);
    }

    .form-control {
      width: 100%;
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-sm);
      background: var(--input-bg);
      color: var(--input-text);
      font-size: var(--font-size-sm);
      transition: border-color 0.2s ease;
    }

    .form-control:focus {
      outline: none;
      border-color: var(--input-focus-border);
      box-shadow: var(--input-focus-shadow);
    }

    .form-control[readonly] {
      background: var(--theme-bg-secondary);
      cursor: not-allowed;
    }

    .form-control[type="number"] {
      -moz-appearance: textfield;
    }

    .form-control[type="number"]::-webkit-outer-spin-button,
    .form-control[type="number"]::-webkit-inner-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }

    .form-helper {
      margin-top: var(--space-1);
      font-size: var(--font-size-xs);
      color: var(--theme-text-tertiary);
    }

    .form-actions {
      display: flex;
      gap: var(--space-2);
      margin-top: var(--space-6);
      padding-top: var(--space-4);
      border-top: 1px solid var(--theme-border-primary);
    }

    .btn {
      padding: var(--space-2) var(--space-4);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-sm);
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: var(--space-2);
      transition: all 0.2s ease;
      border: none;
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-primary {
      background: var(--theme-primary);
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: var(--theme-primary-hover);
    }

    .btn-secondary {
      background: var(--theme-bg-secondary);
      color: var(--theme-text-secondary);
      border: 1px solid var(--theme-border-secondary);
    }

    .btn-secondary:hover {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .strategy-settings-panel {
        width: 100%;
        max-width: 400px;
        height: auto;
        max-height: 80vh;
      }

      .form-row {
        grid-template-columns: 1fr;
        gap: var(--space-4);
      }
    }
  `]
})
export class StrategySettingsPanelComponent implements OnChanges {
  @Input() currentSettings?: Partial<StrategySettings>;
  @Output() settingsChanged = new EventEmitter<StrategySettings>();
  @Output() panelClosed = new EventEmitter<void>();

  settingsForm!: FormGroup;

  availablePairs = [
    { value: 'BTC/USDT', label: 'BTC/USDT - Bitcoin/Tether' },
    { value: 'ETH/USDT', label: 'ETH/USDT - Ethereum/Tether' },
    { value: 'BNB/USDT', label: 'BNB/USDT - Binance Coin/Tether' },
    { value: 'ADA/USDT', label: 'ADA/USDT - Cardano/Tether' },
    { value: 'SOL/USDT', label: 'SOL/USDT - Solana/Tether' },
    { value: 'DOT/USDT', label: 'DOT/USDT - Polkadot/Tether' },
    { value: 'DOGE/USDT', label: 'DOGE/USDT - Dogecoin/Tether' },
    { value: 'AVAX/USDT', label: 'AVAX/USDT - Avalanche/Tether' },
    { value: 'LTC/USDT', label: 'LTC/USDT - Litecoin/Tether' },
    { value: 'LINK/USDT', label: 'LINK/USDT - Chainlink/Tether' }
  ];

  private defaultSettings: StrategySettings = {
    instrument: 'BTC/USDT',
    timeframe: '1h',
    baseCurrency: 'BTC',
    quoteCurrency: 'USDT',
    leverage: 1,
    fees: {
      makerFee: 0.001, // 0.1%
      takerFee: 0.001, // 0.1%
      slippage: 0.001 // 0.1%
    },
    riskManagement: {
      maxDrawdown: 10, // 10%
      maxPositionSize: 1, // 1 BTC
      stopLossPercentage: 2 // 2%
    },
    execution: {
      orderType: 'market',
      positionSizeType: 'percentage',
      positionSize: 10 // 10%
    }
  };

  private fb = inject(FormBuilder);

  constructor() {
    this.initializeForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['currentSettings'] && this.currentSettings) {
      this.updateFormWithSettings(this.currentSettings);
    }
  }

  private initializeForm(): void {
    this.settingsForm = this.fb.group({
      instrument: [this.defaultSettings.instrument, Validators.required],
      timeframe: [this.defaultSettings.timeframe, Validators.required],
      baseCurrency: [this.defaultSettings.baseCurrency],
      quoteCurrency: [this.defaultSettings.quoteCurrency],
      leverage: [this.defaultSettings.leverage, [Validators.required, Validators.min(1), Validators.max(100)]],
      makerFee: [this.defaultSettings.fees.makerFee, [Validators.required, Validators.min(0), Validators.max(1)]],
      takerFee: [this.defaultSettings.fees.takerFee, [Validators.required, Validators.min(0), Validators.max(1)]],
      slippage: [this.defaultSettings.fees.slippage, [Validators.required, Validators.min(0), Validators.max(5)]],
      maxDrawdown: [this.defaultSettings.riskManagement.maxDrawdown, [Validators.required, Validators.min(0), Validators.max(100)]],
      maxPositionSize: [this.defaultSettings.riskManagement.maxPositionSize, [Validators.required, Validators.min(0)]],
      stopLossPercentage: [this.defaultSettings.riskManagement.stopLossPercentage, [Validators.required, Validators.min(0), Validators.max(50)]],
      orderType: [this.defaultSettings.execution.orderType, Validators.required],
      positionSizeType: [this.defaultSettings.execution.positionSizeType, Validators.required],
      positionSize: [this.defaultSettings.execution.positionSize, [Validators.required, Validators.min(0)]]
    });

    // Update currencies when instrument changes
    this.settingsForm.get('instrument')?.valueChanges.subscribe(instrument => {
      this.updateCurrenciesFromInstrument(instrument);
    });
  }

  private updateFormWithSettings(settings: Partial<StrategySettings>): void {
    const mergedSettings = { ...this.defaultSettings, ...settings };

    this.settingsForm.patchValue({
      instrument: mergedSettings.instrument,
      timeframe: mergedSettings.timeframe,
      baseCurrency: mergedSettings.baseCurrency,
      quoteCurrency: mergedSettings.quoteCurrency,
      leverage: mergedSettings.leverage,
      makerFee: mergedSettings.fees.makerFee,
      takerFee: mergedSettings.fees.takerFee,
      slippage: mergedSettings.fees.slippage,
      maxDrawdown: mergedSettings.riskManagement.maxDrawdown,
      maxPositionSize: mergedSettings.riskManagement.maxPositionSize,
      stopLossPercentage: mergedSettings.riskManagement.stopLossPercentage,
      orderType: mergedSettings.execution.orderType,
      positionSizeType: mergedSettings.execution.positionSizeType,
      positionSize: mergedSettings.execution.positionSize
    });
  }

  private updateCurrenciesFromInstrument(instrument: string): void {
    const [base, quote] = instrument.split('/');
    this.settingsForm.patchValue({
      baseCurrency: base,
      quoteCurrency: quote
    });
  }

  onSave(): void {
    if (!this.settingsForm.valid) return;

    const formValue = this.settingsForm.value;
    const settings: StrategySettings = {
      instrument: formValue.instrument,
      timeframe: formValue.timeframe,
      baseCurrency: formValue.baseCurrency,
      quoteCurrency: formValue.quoteCurrency,
      leverage: formValue.leverage,
      fees: {
        makerFee: formValue.makerFee,
        takerFee: formValue.takerFee,
        slippage: formValue.slippage
      },
      riskManagement: {
        maxDrawdown: formValue.maxDrawdown,
        maxPositionSize: formValue.maxPositionSize,
        stopLossPercentage: formValue.stopLossPercentage
      },
      execution: {
        orderType: formValue.orderType,
        positionSizeType: formValue.positionSizeType,
        positionSize: formValue.positionSize
      }
    };

    this.settingsChanged.emit(settings);
  }

  onCancel(): void {
    this.panelClosed.emit();
  }

  resetToDefaults(): void {
    this.updateFormWithSettings(this.defaultSettings);
  }
}
