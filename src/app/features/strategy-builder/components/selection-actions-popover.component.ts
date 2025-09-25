import { CommonModule } from '@angular/common';
import { Component, Input, inject } from '@angular/core';
import { BehaviorSubject, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';

import { FlowCanvasHostComponent } from '../../../flow-canvas/components/flow-canvas-host.component';
import { FlowCanvasLayoutService } from '../../../flow-canvas/services/layout.service';
import { FlowCanvasPropertyService } from '../../../flow-canvas/services/property.service';
import { ViewportControlService } from '../../../flow-canvas/services/viewport-control.service';
import { SharedModule } from '../../../shared/shared.module';

interface SelectionActionsViewModel {
  visible: boolean;
  selectionCount: number;
  anchorTop: number;
  anchorLeft: number;
  placement: 'above' | 'below';
  showAlign: boolean;
  showDistribute: boolean;
  showGroup: boolean;
  showRename: boolean;
  showSnapControls: boolean;
  snapToGrid: boolean;
  selectionLabel: string;
}

@Component({
  selector: 'app-selection-actions-popover',
  standalone: true,
  imports: [CommonModule, SharedModule],
  template: `
    <ng-container *ngIf="vm$ | async as vm">
      <div
        class="selection-actions-popover"
        *ngIf="vm.visible"
        [class.below]="vm.placement === 'below'"
        [style.left.px]="vm.anchorLeft"
        [style.top.px]="vm.anchorTop"
      >
        <div class="popover-header">
          <i class="pi pi-object-group"></i>
          <span>{{ vm.selectionLabel }}</span>
        </div>

        <div class="popover-body">
          <div class="action-row" *ngIf="vm.showAlign">
            <button
              type="button"
              class="action-button"
              (click)="alignLeft()"
              pTooltip="Align Left"
              tooltipPosition="top"
            >
              <i class="pi pi-align-left"></i>
            </button>
            <button
              type="button"
              class="action-button"
              (click)="alignTop()"
              pTooltip="Align Top"
              tooltipPosition="top"
            >
              <i class="pi pi-align-top"></i>
            </button>
            <button
              *ngIf="vm.showDistribute"
              type="button"
              class="action-button"
              (click)="distributeSelection()"
              pTooltip="Distribute Horizontally"
              tooltipPosition="top"
            >
              <i class="pi pi-arrows-h"></i>
            </button>
          </div>

          <div class="action-row" *ngIf="vm.showRename || vm.showGroup">
            <button
              *ngIf="vm.showRename"
              type="button"
              class="action-button"
              (click)="renameSelection()"
              pTooltip="Rename Selected Node"
              tooltipPosition="top"
            >
              <i class="pi pi-pencil"></i>
            </button>
            <button
              *ngIf="vm.showGroup"
              type="button"
              class="action-button"
              (click)="groupSelection()"
              pTooltip="Group Selection"
              tooltipPosition="top"
            >
              <i class="pi pi-object-group"></i>
            </button>
          </div>

          <div class="action-row" *ngIf="vm.showSnapControls">
            <button
              type="button"
              class="action-button"
              [class.active]="vm.snapToGrid"
              (click)="toggleSnapGrid()"
              pTooltip="Toggle Grid Snap"
              tooltipPosition="top"
            >
              <i class="pi pi-table"></i>
            </button>
            <button
              type="button"
              class="action-button"
              (click)="snapSelectionToGrid()"
              pTooltip="Snap Selection to Grid"
              tooltipPosition="top"
            >
              <i class="pi pi-th-large"></i>
            </button>
          </div>
        </div>
      </div>
    </ng-container>
  `,
  styles: [
    `
      :host {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }

      .selection-actions-popover {
        position: absolute;
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 14px 16px;
        min-width: 220px;
        background: var(--theme-bg-elevated, #ffffff);
        border-radius: 14px;
        border: 1px solid rgba(148, 163, 184, 0.24);
        box-shadow: 0 18px 38px rgba(15, 23, 42, 0.22);
        transform: translate(-50%, calc(-100% - 16px));
        transition: opacity 120ms ease, transform 120ms ease;
        pointer-events: auto;
        z-index: 25;
      }

      .selection-actions-popover::after {
        content: '';
        position: absolute;
        left: 50%;
        bottom: -12px;
        transform: translateX(-50%) rotate(45deg);
        width: 18px;
        height: 18px;
        background: inherit;
        border-left: 1px solid rgba(148, 163, 184, 0.24);
        border-bottom: 1px solid rgba(148, 163, 184, 0.24);
      }

      .selection-actions-popover.below {
        transform: translate(-50%, 20px);
      }

      .selection-actions-popover.below::after {
        top: -12px;
        bottom: auto;
        transform: translateX(-50%) rotate(45deg);
        border-left: none;
        border-bottom: none;
        border-right: 1px solid rgba(148, 163, 184, 0.24);
        border-top: 1px solid rgba(148, 163, 184, 0.24);
      }

      .popover-header {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: rgba(15, 23, 42, 0.65);
      }

      .popover-body {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .action-row {
        display: flex;
        gap: 8px;
      }

      .action-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        border-radius: 10px;
        border: 1px solid rgba(148, 163, 184, 0.32);
        background: rgba(248, 250, 252, 0.9);
        color: var(--theme-text-primary, #0f172a);
        cursor: pointer;
        transition: all 120ms ease;
      }

      .action-button:hover,
      .action-button.active {
        border-color: rgba(37, 99, 235, 0.55);
        color: rgba(37, 99, 235, 0.95);
        box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.18);
        background: rgba(37, 99, 235, 0.1);
      }

      .action-button i {
        font-size: 16px;
      }
    `
  ]
})
export class SelectionActionsPopoverComponent {
  private readonly propertyService = inject(FlowCanvasPropertyService);
  private readonly layoutService = inject(FlowCanvasLayoutService);
  private readonly viewport = inject(ViewportControlService);

  private readonly hostRef$ = new BehaviorSubject<FlowCanvasHostComponent | null>(null);

  @Input()
  set host(host: FlowCanvasHostComponent | null) {
    this.hostRef$.next(host);
  }

  readonly vm$ = combineLatest({
    selectionCount: this.propertyService.selectionCount$,
    layout: this.layoutService.state$,
    host: this.hostRef$,
    nodes: this.propertyService.selectedNodes$,
    viewport: this.viewport.state$
  }).pipe(
    map(({ selectionCount, layout, host }) => {
      const bounds = host?.getSelectionBounds() ?? null;
      const visible = Boolean(bounds) && selectionCount > 0;

      if (!bounds || selectionCount === 0) {
        return {
          visible: false,
          selectionCount,
          anchorTop: 0,
          anchorLeft: 0,
          placement: 'above',
          showAlign: false,
          showDistribute: false,
          showGroup: false,
          showRename: false,
          showSnapControls: false,
          snapToGrid: layout.snapToGrid,
          selectionLabel: 'No selection'
        } satisfies SelectionActionsViewModel;
      }

      const centerX = bounds.left + bounds.width / 2;
      const shouldFlip = bounds.top < 96;
      const anchorTop = shouldFlip ? bounds.bottom : bounds.top;

      const selectionLabel =
        selectionCount === 1 ? '1 node selected' : `${selectionCount} nodes selected`;

      return {
        visible,
        selectionCount,
        anchorTop,
        anchorLeft: centerX,
        placement: shouldFlip ? 'below' : 'above',
        showAlign: selectionCount >= 2,
        showDistribute: selectionCount >= 3,
        showGroup: selectionCount >= 2,
        showRename: selectionCount >= 1,
        showSnapControls: selectionCount > 0,
        snapToGrid: layout.snapToGrid,
        selectionLabel
      } satisfies SelectionActionsViewModel;
    })
  );

  alignLeft(): void {
    if (this.propertyService.getSelectionSnapshot().nodeIds.length < 2) {
      return;
    }
    this.layoutService.alignSelection('left');
  }

  alignTop(): void {
    if (this.propertyService.getSelectionSnapshot().nodeIds.length < 2) {
      return;
    }
    this.layoutService.alignSelection('top');
  }

  distributeSelection(): void {
    if (this.propertyService.getSelectionSnapshot().nodeIds.length < 3) {
      return;
    }
    this.layoutService.distributeSelection('horizontal');
  }

  renameSelection(): void {
    if (!this.propertyService.getSelectionSnapshot().nodeIds.length) {
      return;
    }
    this.propertyService.promptRenameSelectedNode();
  }

  groupSelection(): void {
    if (this.propertyService.getSelectionSnapshot().nodeIds.length < 2) {
      return;
    }
    const label = window.prompt('Group name', 'New Group') ?? undefined;
    this.layoutService.groupSelection(label);
  }

  toggleSnapGrid(): void {
    this.layoutService.toggleSnapToGrid();
  }

  snapSelectionToGrid(): void {
    if (!this.propertyService.getSelectionSnapshot().nodeIds.length) {
      return;
    }
    this.layoutService.snapSelectionToGrid();
  }
}
