import { CommonModule } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, OnChanges, Output, SimpleChanges, ViewChild, ElementRef, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { OverlayModule } from '@angular/cdk/overlay';

import { FlowNode } from '../flow-canvas/canvas/flow-types';
import { NodeBasicPropertiesComponent } from './node-basic-properties.component';
import { NodeSpecificPropertiesComponent } from './node-specific-properties.component';
import { NodeConnectionsComponent } from './node-connections.component';
import { NodeInspectorPlacement } from './node-inspector-chrome.service';
import { NodeInspectorRect } from '../../../../flow-canvas/components/flow-canvas-host.component';

@Component({
  selector: 'app-node-inspector-overlay',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    OverlayModule,
    NodeBasicPropertiesComponent,
    NodeSpecificPropertiesComponent,
    NodeConnectionsComponent
  ],
  template: `
    <ng-container *ngIf="selectedNode as node">
      <div
        *ngIf="placement === 'floating' && anchorRect"
        class="inspector-overlay-anchor"
        cdkOverlayOrigin
        #origin="cdkOverlayOrigin"
        data-cy="node-inspector-anchor"
        [style.top.px]="anchorRect.top"
        [style.left.px]="anchorRect.left"
        [style.width.px]="anchorRect.width"
        [style.height.px]="anchorRect.height"
      ></div>

      <ng-template #panelContent>
        <div
          class="inspector-panel"
          [class.floating]="placement === 'floating'"
          [class.docked]="placement !== 'floating'"
          [style.width.px]="panelWidth"
          [style.maxHeight.px]="panelMaxHeight"
          data-cy="node-inspector"
        >
          <div class="inspector-header">
            <div class="inspector-title">
              <h3>{{ getNodeDisplayName(node) }}</h3>
              <span class="node-type-badge" [style.background-color]="getNodeColor(node)">
                {{ node.type }}
              </span>
            </div>
            <div class="inspector-actions">
              <button type="button" class="placement-btn" [class.active]="placement === 'floating'" (click)="setPlacement('floating')">
                Float
              </button>
              <button type="button" class="placement-btn" [class.active]="placement === 'docked-left'" (click)="setPlacement('docked-left')">
                Dock Left
              </button>
              <button type="button" class="placement-btn" [class.active]="placement === 'docked-right'" (click)="setPlacement('docked-right')">
                Dock Right
              </button>
              <button type="button" class="close-btn" (click)="onCloseRequested()" aria-label="Close inspector">
                ×
              </button>
            </div>
          </div>

          <form *ngIf="nodeForm" class="inspector-body" [formGroup]="nodeForm" (ngSubmit)="onSave()">
            <app-node-basic-properties [form]="nodeForm"></app-node-basic-properties>
            <app-node-specific-properties [node]="node" [form]="nodeForm"></app-node-specific-properties>
            <app-node-connections [node]="node" [allNodes]="allNodes"></app-node-connections>

            <div class="form-actions">
              <button type="submit" class="btn btn-primary" [disabled]="!nodeForm.valid">
                <i class="pi pi-save"></i>
                Save Changes
              </button>
              <button type="button" class="btn btn-secondary" (click)="onCloseRequested()">
                <i class="pi pi-times"></i>
                Close
              </button>
            </div>
          </form>
        </div>
      </ng-template>

      <ng-template
        *ngIf="placement === 'floating' && anchorRect"
        cdkConnectedOverlay
        [cdkConnectedOverlayOrigin]="origin"
        [cdkConnectedOverlayOpen]="true"
        [cdkConnectedOverlayPositions]="overlayPositions"
        [cdkConnectedOverlayWidth]="panelWidth"
        [cdkConnectedOverlayPush]="true"
        [cdkConnectedOverlayLockPosition]="true"
      >
        <ng-container *ngTemplateOutlet="panelContent"></ng-container>
      </ng-template>

      <div *ngIf="placement !== 'floating'" class="inspector-docked" [class.left]="placement === 'docked-left'" [class.right]="placement === 'docked-right'">
        <ng-container *ngTemplateOutlet="panelContent"></ng-container>
      </div>
    </ng-container>
  `,
  styles: [
    `
      :host {
        position: absolute;
        inset: 0;
        pointer-events: none;
        display: block;
      }

      .inspector-overlay-anchor {
        position: fixed;
        pointer-events: none;
        z-index: 1000;
      }

      .inspector-docked {
        position: absolute;
        top: 16px;
        bottom: 16px;
        width: min(420px, 32vw);
        display: flex;
        pointer-events: none;
        z-index: 20;
      }

      .inspector-docked.left {
        left: 16px;
      }

      .inspector-docked.right {
        right: 16px;
        justify-content: flex-end;
      }

      .inspector-panel {
        background: var(--theme-bg-elevated);
        border: 1px solid var(--theme-border-primary);
        border-radius: 14px;
        box-shadow: 0 24px 48px rgba(15, 23, 42, 0.3);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        pointer-events: auto;
      }

      .inspector-panel.docked {
        height: 100%;
      }

      .inspector-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: var(--space-2);
        padding: var(--space-4);
        background: var(--theme-bg-secondary);
        border-bottom: 1px solid var(--theme-border-primary);
      }

      .inspector-title h3 {
        margin: 0;
        font-size: var(--font-size-lg);
        font-weight: 600;
        color: var(--theme-text-primary);
      }

      .inspector-title {
        display: flex;
        flex-direction: column;
        gap: var(--space-1);
      }

      .node-type-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: var(--space-1) var(--space-2);
        border-radius: var(--radius-sm);
        font-size: var(--font-size-xs);
        font-weight: 600;
        color: var(--theme-text-inverse, #fff);
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }

      .inspector-actions {
        display: flex;
        gap: var(--space-1);
      }

      .placement-btn,
      .close-btn {
        border: 1px solid var(--theme-border-secondary);
        background: var(--theme-bg-primary);
        color: var(--theme-text-secondary);
        border-radius: var(--radius-sm);
        padding: var(--space-1) var(--space-2);
        font-size: var(--font-size-xs);
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .placement-btn.active {
        background: var(--theme-primary);
        border-color: var(--theme-primary);
        color: #fff;
      }

      .placement-btn:hover,
      .close-btn:hover {
        color: var(--theme-text-primary);
        border-color: var(--theme-border-hover);
      }

      .close-btn {
        font-size: var(--font-size-sm);
        line-height: 1;
      }

      .inspector-body {
        flex: 1;
        overflow-y: auto;
        padding: var(--space-4);
        display: flex;
        flex-direction: column;
        gap: var(--space-4);
      }

      .form-actions {
        display: flex;
        gap: var(--space-2);
        margin-top: auto;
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
        display: inline-flex;
        align-items: center;
        gap: var(--space-2);
      }

      .btn-primary {
        background: var(--theme-primary);
        border-color: var(--theme-primary);
        color: #fff;
      }

      .btn-primary:hover {
        background: var(--theme-primary-hover);
        border-color: var(--theme-primary-hover);
      }

      .btn-secondary {
        background: var(--theme-bg-secondary);
        border-color: var(--theme-border-secondary);
      }

      .btn-secondary:hover {
        background: var(--theme-bg-tertiary);
      }

      .btn:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      .btn i {
        font-size: 14px;
      }

      @media (max-width: 768px) {
        .inspector-docked {
          left: 0;
          right: 0;
          width: auto;
        }
      }
    `
  ]
})
export class NodeInspectorOverlayComponent implements OnChanges {
  @Input() selectedNode: FlowNode | null = null;
  @Input() allNodes: FlowNode[] = [];
  @Input() anchorRect: NodeInspectorRect | null = null;
  @Input() placement: NodeInspectorPlacement = 'floating';

  @Output() nodeUpdated = new EventEmitter<FlowNode>();
  @Output() close = new EventEmitter<void>();
  @Output() placementChange = new EventEmitter<NodeInspectorPlacement>();

  @ViewChild('origin') origin!: ElementRef;

  nodeForm: FormGroup | null = null;
  panelWidth = 360;
  panelMaxHeight = 520;

  overlayPositions = [
    { originX: 'end' as const, originY: 'center' as const, overlayX: 'start' as const, overlayY: 'center' as const, offsetX: 16 },
    { originX: 'end' as const, originY: 'top' as const, overlayX: 'start' as const, overlayY: 'top' as const, offsetX: 16 },
    { originX: 'end' as const, originY: 'bottom' as const, overlayX: 'start' as const, overlayY: 'bottom' as const, offsetX: 16 },
    { originX: 'start' as const, originY: 'center' as const, overlayX: 'end' as const, overlayY: 'center' as const, offsetX: -16 },
    { originX: 'start' as const, originY: 'top' as const, overlayX: 'end' as const, overlayY: 'top' as const, offsetX: -16 },
    { originX: 'start' as const, originY: 'bottom' as const, overlayX: 'end' as const, overlayY: 'bottom' as const, offsetX: -16 }
  ];

  private readonly fb = inject(FormBuilder);

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedNode']) {
      if (this.selectedNode) {
        this.initializeForm();
      } else {
        this.nodeForm = null;
      }
    }

    if (changes['anchorRect']) {
      this.updatePanelMeasurements();
    }
  }

  @HostListener('document:keydown.escape', ['$event'])
  handleEscape(event: KeyboardEvent): void {
    if (!this.selectedNode) {
      return;
    }

    event.preventDefault();
    this.onCloseRequested();
  }

  setPlacement(placement: NodeInspectorPlacement): void {
    if (this.placement === placement) {
      return;
    }
    this.placementChange.emit(placement);
  }

  onSave(): void {
    if (!this.nodeForm || !this.nodeForm.valid || !this.selectedNode) {
      return;
    }

    const value = this.nodeForm.value;
    const updated: FlowNode = {
      ...this.selectedNode,
      ...value
    };

    this.nodeUpdated.emit(updated);
  }

  onCloseRequested(): void {
    this.close.emit();
  }

  getNodeDisplayName(node: FlowNode): string {
    return node.label || this.getNodeTypeLabel(node.type);
  }

  getNodeColor(node: FlowNode): string {
    switch (node.type) {
      case 'data':
        return '#10b981';
      case 'indicator':
        return '#3b82f6';
      case 'condition':
        return '#f59e0b';
      case 'action':
        return '#ef4444';
      case 'utility':
        return '#8b5cf6';
      default:
        return '#6b7280';
    }
  }

  private initializeForm(): void {
    if (!this.selectedNode) {
      return;
    }

    this.nodeForm = this.fb.group({
      label: [this.selectedNode.label || '', Validators.required],
      description: [this.selectedNode.description || ''],
      locked: [this.selectedNode.locked || false],
      hidden: [this.selectedNode.hidden || false],
      customColor: [this.selectedNode.customColor || ''],
      notes: [this.selectedNode.notes || '']
    });

    this.addNodeSpecificControls();
    this.updatePanelMeasurements();
  }

  private addNodeSpecificControls(): void {
    if (!this.nodeForm || !this.selectedNode) {
      return;
    }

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
      case 'utility':
        this.nodeForm.addControl('utilityType', this.fb.control('delay'));
        break;
    }
  }

  private updatePanelMeasurements(): void {
    const rect = this.anchorRect;
    if (!rect) {
      this.panelWidth = 360;
      this.panelMaxHeight = 520;
      return;
    }

    const width = Math.max(rect.width, 320);
    this.panelWidth = Math.min(Math.max(width, 320), 520);
    this.panelMaxHeight = Math.max(rect.height + 160, 420);
  }

  private getNodeTypeLabel(type: string): string {
    switch (type) {
      case 'data':
        return 'Data Source';
      case 'indicator':
        return 'Indicator';
      case 'condition':
        return 'Condition';
      case 'action':
        return 'Action';
      case 'utility':
        return 'Utility';
      default:
        return type;
    }
  }
}
