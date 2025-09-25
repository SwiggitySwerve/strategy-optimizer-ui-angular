import { Component, Input, Output, EventEmitter, OnChanges, OnInit, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DraggablePanelDirective } from '../flow-canvas/directives/draggable-panel.directive';

import { FlowNode, FlowNodeIO } from '../flow-canvas/canvas/flow-types';
import { NodeBasicPropertiesComponent } from './node-basic-properties.component';
import { NodeSpecificPropertiesComponent } from './node-specific-properties.component';
import { NodeConnectionsComponent } from './node-connections.component';
import { StrategyValidationDiagnostic } from '../../../../shared/models/strategy';

@Component({
  selector: 'app-property-panel',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DraggablePanelDirective,
    NodeBasicPropertiesComponent,
    NodeSpecificPropertiesComponent,
    NodeConnectionsComponent
  ],
  template: `
    <div class="property-panel" *ngIf="selectedNode" appDraggablePanel dragRootSelector=".builder-canvas-area" dragHandleSelector=".panel-header" storageKey="propertyPanelPos">
      <div class="panel-header">
        <h3>{{ getNodeDisplayName(selectedNode!) }}</h3>
        <div class="node-type-badge" [style.background-color]="getNodeColor(selectedNode!)">
          {{ selectedNode!.type }}
        </div>
      </div>

      <form [formGroup]="nodeForm" (ngSubmit)="onSave()" class="panel-content">
        <!-- Validation summary -->
        <div class="validation-summary" *ngIf="hasValidationIssues">
          <div class="validation-summary__header" [class.has-error]="hasBlockingErrors">
            <i class="pi" [ngClass]="hasBlockingErrors ? 'pi-times-circle error' : 'pi-exclamation-triangle warning'"></i>
            <span>{{ validationSummaryText }}</span>
          </div>

          <ul class="validation-summary__list" *ngIf="nodeErrors.length">
            <li *ngFor="let error of nodeErrors">
              <i class="pi pi-times-circle error"></i>
              <span>{{ error.message }}</span>
            </li>
          </ul>

          <ul class="validation-summary__list validation-summary__list--warning" *ngIf="nodeWarnings.length">
            <li *ngFor="let warning of nodeWarnings">
              <i class="pi pi-exclamation-triangle warning"></i>
              <span>{{ warning.message }}</span>
            </li>
          </ul>

          <div class="validation-summary__io" *ngIf="inputDiagnostics.length">
            <h4>Inputs</h4>
            <ul>
              <li *ngFor="let entry of inputDiagnostics">
                <strong>{{ entry.io.label }}</strong>
                <ng-container *ngFor="let diag of entry.diagnostics; let i = index">
                  <i class="pi" [ngClass]="(diag.severity === 'high' || diag.severity === 'critical') ? 'pi-times-circle error' : 'pi-exclamation-triangle warning'"></i>
                  <span>{{ diag.message }}</span><span *ngIf="i < entry.diagnostics.length - 1">; </span>
                </ng-container>
              </li>
            </ul>
          </div>

          <div class="validation-summary__io" *ngIf="outputDiagnostics.length">
            <h4>Outputs</h4>
            <ul>
              <li *ngFor="let entry of outputDiagnostics">
                <strong>{{ entry.io.label }}</strong>
                <ng-container *ngFor="let diag of entry.diagnostics; let i = index">
                  <i class="pi" [ngClass]="(diag.severity === 'high' || diag.severity === 'critical') ? 'pi-times-circle error' : 'pi-exclamation-triangle warning'"></i>
                  <span>{{ diag.message }}</span><span *ngIf="i < entry.diagnostics.length - 1">; </span>
                </ng-container>
              </li>
            </ul>
          </div>
        </div>

        <!-- Basic Properties -->
        <app-node-basic-properties [form]="nodeForm"></app-node-basic-properties>

        <!-- Node-Specific Properties -->
        <app-node-specific-properties
          [node]="selectedNode!"
          [form]="nodeForm"
        ></app-node-specific-properties>






        <!-- Connections and IO Mapping -->
        <app-node-connections
          [node]="selectedNode!"
          [allNodes]="allNodes"
          (focusNode)="jumpToNode($event)"
          (focusHandle)="focusIO($event.type, $event.ioId)"
        ></app-node-connections>

        <!-- Action Buttons -->
        <div class="form-actions">
          <button type="submit" class="btn btn-primary" [disabled]="!nodeForm.valid">
            <i class="pi pi-save"></i>
            Save Changes
          </button>
          <button type="button" class="btn btn-secondary" (click)="onClosePanel()">
            <i class="pi pi-times"></i>
            Close
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .property-panel {
      width: 320px;
      height: 100%;
      background: var(--theme-bg-elevated);
      border-left: 1px solid var(--theme-border-primary);
      display: flex;
      flex-direction: column;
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

    .node-type-badge {
      padding: var(--space-1-5) var(--space-2);
      background: var(--theme-bg-accent);
      color: var(--theme-text-accent);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-xs);
      font-weight: 500;
      text-transform: capitalize;
    }

    .panel-content {
      flex: 1;
      padding: var(--space-4);
      overflow-y: auto;
    }

    .form-actions {
      display: flex;
      gap: var(--space-2);
      margin-top: var(--space-4);
    }

    .btn {
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-sm);
      background: var(--theme-bg-primary);
      color: var(--theme-text-primary);
      cursor: pointer;
      font-size: var(--font-size-sm);
      font-weight: 500;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    .btn:hover {
      background: var(--theme-bg-tertiary);
      border-color: var(--theme-border-hover);
    }

    .btn-primary {
      background: var(--theme-primary);
      border-color: var(--theme-primary);
      color: white;
    }

    .btn-primary:hover {
      background: var(--theme-primary-hover);
      border-color: var(--theme-primary-hover);
    }

    .btn-secondary {
      background: var(--theme-bg-secondary);
      border-color: var(--theme-border-secondary);
      color: var(--theme-text-secondary);
    }

    .btn-secondary:hover {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .btn i {
      font-size: 14px;
    }

    .validation-summary {
      border: 1px solid var(--theme-border-secondary);
      background: var(--theme-bg-secondary);
      border-radius: var(--radius-sm);
      padding: var(--space-3);
      margin-bottom: var(--space-4);
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .validation-summary__header {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .validation-summary__header.has-error {
      color: var(--theme-danger, #ef4444);
    }

    .validation-summary__header .pi {
      font-size: 1rem;
    }

    .validation-summary__list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .validation-summary__list li {
      display: flex;
      gap: var(--space-2);
      align-items: flex-start;
      color: var(--theme-text-primary);
    }

    .validation-summary__list--warning li {
      color: var(--theme-text-secondary);
    }

    .validation-summary__list .pi.error,
    .validation-summary__io .pi.error {
      color: var(--theme-danger, #ef4444);
    }

    .validation-summary__list .pi.warning,
    .validation-summary__io .pi.warning {
      color: var(--warning-500, #f59e0b);
    }

    .validation-summary__io h4 {
      margin: 0;
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--theme-text-secondary);
    }

    .validation-summary__io ul {
      list-style: none;
      margin: var(--space-1-5) 0 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-1-5);
    }

    .validation-summary__io li {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1-5);
      color: var(--theme-text-secondary);
    }
  `]
})
export class PropertyPanelComponent implements OnInit, OnChanges {
  @Input() selectedNode: FlowNode | null = null;
  @Input() allNodes: FlowNode[] = [];

  @Output() nodeUpdated = new EventEmitter<FlowNode>();
  @Output() closePanel = new EventEmitter<void>();

  nodeForm!: FormGroup;
  private fb = inject(FormBuilder);

  get hasValidationIssues(): boolean {
    return this.collectAllDiagnostics().length > 0;
  }

  get hasBlockingErrors(): boolean {
    return this.collectAllDiagnostics().some(diag => diag.severity === 'high' || diag.severity === 'critical');
  }

  get nodeErrors(): StrategyValidationDiagnostic[] {
    return (this.selectedNode?.validationIssues ?? []).filter(diag => diag.severity === 'high' || diag.severity === 'critical');
  }

  get nodeWarnings(): StrategyValidationDiagnostic[] {
    return (this.selectedNode?.validationIssues ?? []).filter(diag => diag.severity === 'medium' || diag.severity === 'low');
  }

  get inputDiagnostics(): Array<{ io: FlowNodeIO; diagnostics: StrategyValidationDiagnostic[] }> {
    if (!this.selectedNode?.inputs) {
      return [];
    }
    return this.selectedNode.inputs
      .map(io => ({ io, diagnostics: io.diagnostics ?? [] }))
      .filter(entry => entry.diagnostics.length > 0);
  }

  get outputDiagnostics(): Array<{ io: FlowNodeIO; diagnostics: StrategyValidationDiagnostic[] }> {
    if (!this.selectedNode?.outputs) {
      return [];
    }
    return this.selectedNode.outputs
      .map(io => ({ io, diagnostics: io.diagnostics ?? [] }))
      .filter(entry => entry.diagnostics.length > 0);
  }

  get validationSummaryText(): string {
    const diagnostics = this.collectAllDiagnostics();
    const errorCount = diagnostics.filter(diag => diag.severity === 'high' || diag.severity === 'critical').length;
    const warningCount = diagnostics.filter(diag => diag.severity === 'medium' || diag.severity === 'low').length;

    const parts: string[] = [];
    if (errorCount > 0) {
      parts.push(`${errorCount} error${errorCount === 1 ? '' : 's'}`);
    }
    if (warningCount > 0) {
      parts.push(`${warningCount} warning${warningCount === 1 ? '' : 's'}`);
    }
    return parts.length ? parts.join(' • ') : 'Validation notices';
  }

  ngOnInit(): void {
    this.initializeForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedNode'] && this.selectedNode) {
      this.initializeForm();
    }
  }

  private initializeForm(): void {
    if (!this.selectedNode) return;

    this.nodeForm = this.fb.group({
      label: [this.selectedNode.label || '', Validators.required],
      description: [this.selectedNode.description || ''],
      locked: [this.selectedNode.locked || false],
      hidden: [this.selectedNode.hidden || false],
      customColor: [this.selectedNode.customColor || ''],
      notes: [this.selectedNode.notes || '']
    });

    // Add node-specific form controls
    this.addNodeSpecificControls();
  }

  private addNodeSpecificControls(): void {
    if (!this.nodeForm || !this.selectedNode) return;

    // Add controls based on node type
    switch (this.selectedNode.type) {
      case 'data':
        if (this.selectedNode.label?.toLowerCase().includes('price')) {
          this.nodeForm.addControl('symbol', this.fb.control('BTC/USD'));
          this.nodeForm.addControl('timeframe', this.fb.control('1h'));
          this.nodeForm.addControl('dataSource', this.fb.control('live'));
        }
        break;
      case 'indicator':
        this.nodeForm.addControl('period', this.fb.control(14));
        this.nodeForm.addControl('indicatorType', this.fb.control('sma'));
        break;
      case 'condition':
        this.nodeForm.addControl('operator', this.fb.control('gt'));
        this.nodeForm.addControl('threshold', this.fb.control(0));
        break;
      case 'action':
        this.nodeForm.addControl('actionType', this.fb.control('buy'));
        break;
    }
  }

  onSave(): void {
    if (!this.nodeForm.valid || !this.selectedNode) return;

    const formValue = this.nodeForm.value;
    const updatedNode: FlowNode = {
      ...this.selectedNode,
      ...formValue
    };

    this.nodeUpdated.emit(updatedNode);
  }

  onClosePanel(): void {
    this.closePanel.emit();
  }

  jumpToNode(nodeId: string): void {
    // Implementation for jumping to connected node
    console.log('Jump to node:', nodeId);
  }

  focusIO(type: 'input' | 'output', ioId: string): void {
    // Implementation for focusing IO handle
    console.log('Focus IO:', type, ioId);
  }

  getNodeDisplayName(node: FlowNode): string {
    return node.label || this.getNodeTypeLabel(node.type);
  }

  getNodeColor(node: FlowNode): string {
    switch (node.type) {
      case 'data': return '#10b981';
      case 'indicator': return '#3b82f6';
      case 'condition': return '#f59e0b';
      case 'action': return '#ef4444';
      case 'utility': return '#8b5cf6';
      default: return '#6b7280';
    }
  }

  private getNodeTypeLabel(type: string): string {
    switch (type) {
      case 'data': return 'Data Source';
      case 'indicator': return 'Technical Indicator';
      case 'condition': return 'Condition';
      case 'action': return 'Trading Action';
      case 'utility': return 'Utility';
      default: return type;
    }
  }

  private collectAllDiagnostics(): StrategyValidationDiagnostic[] {
    if (!this.selectedNode) {
      return [];
    }

    const diagnostics: StrategyValidationDiagnostic[] = [
      ...(this.selectedNode.validationIssues ?? [])
    ];

    this.selectedNode.inputs?.forEach(io => {
      diagnostics.push(...(io.diagnostics ?? []));
    });

    this.selectedNode.outputs?.forEach(io => {
      diagnostics.push(...(io.diagnostics ?? []));
    });

    return diagnostics;
  }
}
