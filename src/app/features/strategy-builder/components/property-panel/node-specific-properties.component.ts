import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { FlowNode } from '../flow-canvas/canvas/flow-types';

@Component({
  selector: 'app-node-specific-properties',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <!-- Price Data Configuration -->
    <div
      class="form-section"
      *ngIf="isPriceDataNode()"
    >
      <h4>Price Data Configuration</h4>

      <div class="form-group">
        <label for="symbol">Asset Pairing</label>
        <select id="symbol" class="form-control" [formControl]="getFormControl('symbol')!">
          <option *ngFor="let asset of getAvailableAssets()" [value]="asset">
            {{ asset }}
          </option>
        </select>
      </div>

      <div class="form-group">
        <label for="timeframe">Timeframe</label>
        <select id="timeframe" class="form-control" [formControl]="getFormControl('timeframe')!">
          <option *ngFor="let tf of getAvailableTimeframes()" [value]="tf">
            {{ getTimeframeLabel(tf) }}
          </option>
        </select>
      </div>

      <div class="form-group">
        <label for="dataSource">Data Source</label>
        <select id="dataSource" class="form-control" [formControl]="getFormControl('dataSource')!">
          <option value="live">Live Market Data</option>
          <option value="historical">Historical Data</option>
          <option value="simulated">Simulated Data</option>
        </select>
      </div>
    </div>

    <!-- Indicator Configuration -->
    <div
      class="form-section"
      *ngIf="node?.type === 'indicator'"
    >
      <h4>Indicator Configuration</h4>

      <div class="form-group">
        <label for="period">Period</label>
        <input
          id="period"
          type="number"
          class="form-control"
          [formControl]="getFormControl('period')!"
          min="1"
          max="200"
          placeholder="14"
        >
      </div>

      <div class="form-group">
        <label for="indicatorType">Indicator Type</label>
        <select id="indicatorType" class="form-control" [formControl]="getFormControl('indicatorType')!">
          <option value="sma">Simple Moving Average</option>
          <option value="ema">Exponential Moving Average</option>
          <option value="rsi">Relative Strength Index</option>
          <option value="macd">MACD</option>
          <option value="bollinger">Bollinger Bands</option>
          <option value="stochastic">Stochastic Oscillator</option>
        </select>
      </div>
    </div>

    <!-- Condition Configuration -->
    <div
      class="form-section"
      *ngIf="node?.type === 'condition'"
    >
      <h4>Condition Configuration</h4>

      <div class="form-group">
        <label for="operator">Operator</label>
        <select id="operator" class="form-control" [formControl]="getFormControl('operator')!">
          <option value="gt">Greater Than (&gt;)</option>
          <option value="gte">Greater Than or Equal (≥)</option>
          <option value="lt">Less Than (&lt;)</option>
          <option value="lte">Less Than or Equal (≤)</option>
          <option value="eq">Equal (=)</option>
          <option value="neq">Not Equal (≠)</option>
          <option value="between">Between</option>
          <option value="crosses-above">Crosses Above</option>
          <option value="crosses-below">Crosses Below</option>
        </select>
      </div>

      <div class="form-group" *ngIf="getFormControl('operator')?.value === 'between'">
        <label for="thresholdMin">Minimum Threshold</label>
        <input
          id="thresholdMin"
          type="number"
          class="form-control"
          [formControl]="getFormControl('thresholdMin')!"
          step="0.01"
          placeholder="0.00"
        >
      </div>

      <div class="form-group">
        <label for="threshold">Threshold Value</label>
        <input
          id="threshold"
          type="number"
          class="form-control"
          [formControl]="getFormControl('threshold')!"
          step="0.01"
          placeholder="0.00"
        >
      </div>

      <div class="form-group" *ngIf="getFormControl('operator')?.value === 'between'">
        <label for="thresholdMax">Maximum Threshold</label>
        <input
          id="thresholdMax"
          type="number"
          class="form-control"
          [formControl]="getFormControl('thresholdMax')!"
          step="0.01"
          placeholder="0.00"
        >
      </div>
    </div>

    <!-- Action Configuration -->
    <div
      class="form-section"
      *ngIf="node?.type === 'action'"
    >
      <h4>Action Configuration</h4>

      <div class="form-group">
        <label for="actionType">Action Type</label>
        <select id="actionType" class="form-control" [formControl]="getFormControl('actionType')!">
          <option value="buy">Buy Order</option>
          <option value="sell">Sell Order</option>
          <option value="hold">Hold Position</option>
          <option value="close">Close Position</option>
          <option value="alert">Send Alert</option>
          <option value="log">Log Event</option>
        </select>
      </div>

      <div class="form-group" *ngIf="getFormControl('actionType')?.value === 'buy' || getFormControl('actionType')?.value === 'sell'">
        <label for="quantity">Quantity</label>
        <input
          id="quantity"
          type="number"
          class="form-control"
          [formControl]="getFormControl('quantity')!"
          min="0.001"
          step="0.001"
          placeholder="1.000"
        >
      </div>

      <div class="form-group" *ngIf="getFormControl('actionType')?.value === 'alert'">
        <label for="alertMessage">Alert Message</label>
        <input
          id="alertMessage"
          type="text"
          class="form-control"
          [formControl]="getFormControl('alertMessage')!"
          placeholder="Enter alert message"
        >
      </div>
    </div>

    <!-- Utility Configuration -->
    <div
      class="form-section"
      *ngIf="node?.type === 'utility'"
    >
      <h4>Utility Configuration</h4>

      <div class="form-group">
        <label for="utilityType">Utility Type</label>
        <select id="utilityType" class="form-control" [formControl]="getFormControl('utilityType')!">
          <option value="delay">Delay Execution</option>
          <option value="filter">Filter Data</option>
          <option value="transform">Transform Data</option>
          <option value="combine">Combine Signals</option>
          <option value="split">Split Data</option>
        </select>
      </div>

      <div class="form-group" *ngIf="getFormControl('utilityType')?.value === 'delay'">
        <label for="delayMs">Delay (ms)</label>
        <input
          id="delayMs"
          type="number"
          class="form-control"
          [formControl]="getFormControl('delayMs')!"
          min="0"
          max="60000"
          placeholder="1000"
        >
      </div>
    </div>
  `,
  styles: [`
    .form-section {
      margin-bottom: var(--space-4);
    }

    .form-section h4 {
      margin: 0 0 var(--space-3) 0;
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .form-group {
      margin-bottom: var(--space-3);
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

    .form-control[type="number"] {
      -moz-appearance: textfield;
    }

    .form-control[type="number"]::-webkit-outer-spin-button,
    .form-control[type="number"]::-webkit-inner-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }
  `]
})
export class NodeSpecificPropertiesComponent {
  @Input() node!: FlowNode;
  @Input() form!: FormGroup;

  isPriceDataNode(): boolean {
    return this.node?.type === 'data' &&
           this.node?.label?.toLowerCase().includes('price') || false;
  }

  getFormControl(controlName: string): FormControl | null {
    return this.form.get(controlName) as FormControl | null;
  }

  getAvailableAssets(): string[] {
    return [
      'BTC/USD', 'ETH/USD', 'BNB/USD', 'ADA/USD', 'SOL/USD',
      'DOT/USD', 'DOGE/USD', 'AVAX/USD', 'LTC/USD', 'LINK/USD'
    ];
  }

  getAvailableTimeframes(): string[] {
    return ['1m', '5m', '15m', '30m', '1h', '4h', '1d', '1w'];
  }

  getTimeframeLabel(timeframe: string): string {
    const labels: { [key: string]: string } = {
      '1m': '1 Minute',
      '5m': '5 Minutes',
      '15m': '15 Minutes',
      '30m': '30 Minutes',
      '1h': '1 Hour',
      '4h': '4 Hours',
      '1d': '1 Day',
      '1w': '1 Week'
    };
    return labels[timeframe] || timeframe;
  }
}
