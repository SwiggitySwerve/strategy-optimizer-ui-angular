import { CommonModule } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface SelectionPosition {
  x: number;
  y: number;
}

@Component({
  selector: 'app-selection-action-bar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div
      class="selection-action-bar"
      *ngIf="visible"
      [class.multiple]="selectionCount > 1"
      [style.left.px]="position?.x"
      [style.top.px]="position?.y"
      data-cy="selection-action-bar"
    >
      <div class="action-bar-header">
        <ng-container *ngIf="selectionCount === 1; else multiSelection">
          <input
            #renameInput
            type="text"
            class="rename-input"
            [(ngModel)]="renameValue"
            (keydown.enter)="submitRename()"
            (blur)="submitRename()"
            placeholder="Rename node"
            data-cy="selection-rename-input"
          />
          <span class="hint" *ngIf="selectionCount === 1">Press Enter to save</span>
        </ng-container>
        <ng-template #multiSelection>
          <span class="selection-count">{{ selectionCount }} nodes selected</span>
        </ng-template>
      </div>
      <div class="action-buttons">
        <button type="button" class="action-btn" (click)="duplicate.emit()" data-cy="selection-duplicate-btn">
          <i class="pi pi-copy"></i>
          <span class="label">Duplicate</span>
          <span class="shortcut">Ctrl + D</span>
        </button>
        <button type="button" class="action-btn danger" (click)="delete.emit()" data-cy="selection-delete-btn">
          <i class="pi pi-trash"></i>
          <span class="label">Delete</span>
          <span class="shortcut">Del</span>
        </button>
        <button type="button" class="action-btn" (click)="autoAlign.emit()" data-cy="selection-align-btn">
          <i class="pi pi-arrows-alt"></i>
          <span class="label">Auto align</span>
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .selection-action-bar {
        position: absolute;
        transform: translate(-50%, -100%) translateY(-16px);
        display: flex;
        flex-direction: column;
        gap: 12px;
        min-width: 220px;
        padding: 14px 16px;
        border-radius: 16px;
        background: color-mix(in srgb, var(--theme-bg-elevated) 96%, transparent);
        border: 1px solid rgba(148, 163, 184, 0.35);
        box-shadow: 0 18px 48px rgba(15, 23, 42, 0.25);
        z-index: 25;
        pointer-events: auto;
      }

      :host-context([data-theme='dark']) .selection-action-bar {
        background: color-mix(in srgb, var(--theme-bg-elevated) 92%, transparent);
        border-color: rgba(148, 163, 184, 0.45);
        box-shadow: 0 20px 52px rgba(0, 0, 0, 0.4);
      }

      .selection-action-bar.multiple {
        min-width: 200px;
      }

      .action-bar-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }

      .rename-input {
        flex: 1;
        padding: 6px 10px;
        border-radius: 8px;
        border: 1px solid rgba(148, 163, 184, 0.4);
        background: rgba(255, 255, 255, 0.85);
        color: var(--theme-text-primary);
        font-size: 0.95rem;
      }

      :host-context([data-theme='dark']) .rename-input {
        background: rgba(15, 23, 42, 0.75);
        color: var(--theme-text-primary);
        border-color: rgba(148, 163, 184, 0.55);
      }

      .rename-input:focus {
        outline: 2px solid rgba(59, 130, 246, 0.35);
      }

      .selection-count {
        font-size: 0.95rem;
        font-weight: 600;
        color: var(--theme-text-secondary);
      }

      .hint {
        font-size: 0.72rem;
        font-weight: 600;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--theme-text-tertiary);
      }

      .action-buttons {
        display: flex;
        align-items: stretch;
        gap: 8px;
      }

      .action-btn {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        border: none;
        border-radius: 12px;
        padding: 10px 12px;
        background: rgba(59, 130, 246, 0.12);
        color: var(--theme-text-primary);
        cursor: pointer;
        transition: transform 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;
        font-size: 0.85rem;
      }

      .action-btn i {
        font-size: 1rem;
      }

      .action-btn:hover {
        transform: translateY(-1px);
        box-shadow: 0 10px 24px rgba(37, 99, 235, 0.2);
        background: rgba(59, 130, 246, 0.18);
      }

      .action-btn.danger {
        background: rgba(239, 68, 68, 0.12);
        color: var(--danger-600);
      }

      .action-btn.danger:hover {
        box-shadow: 0 10px 24px rgba(239, 68, 68, 0.25);
        background: rgba(239, 68, 68, 0.16);
      }

      .label {
        font-weight: 600;
      }

      .shortcut {
        font-size: 0.7rem;
        font-weight: 600;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        color: var(--theme-text-tertiary);
      }

      @media (max-width: 640px) {
        .selection-action-bar {
          min-width: 180px;
          transform: translate(-50%, -100%) translateY(-8px);
        }

        .action-buttons {
          flex-direction: column;
        }

        .action-btn {
          flex-direction: row;
          justify-content: space-between;
        }
      }
    `
  ]
})
export class SelectionActionBarComponent implements OnChanges {
  @Input() visible = false;
  @Input() position: SelectionPosition | null = null;
  @Input() selectionCount = 0;
  @Input() label = '';

  @Output() rename = new EventEmitter<string>();
  @Output() duplicate = new EventEmitter<void>();
  @Output() delete = new EventEmitter<void>();
  @Output() autoAlign = new EventEmitter<void>();

  @ViewChild('renameInput') private renameInput?: ElementRef<HTMLInputElement>;

  renameValue = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectionCount']) {
      if (this.selectionCount === 1) {
        this.renameValue = this.label;
        setTimeout(() => this.renameInput?.nativeElement.select(), 0);
      } else {
        this.renameValue = '';
      }
    }

    if (changes['label'] && this.selectionCount === 1) {
      this.renameValue = this.label;
    }
  }

  submitRename(): void {
    if (this.selectionCount !== 1) {
      return;
    }

    const trimmed = (this.renameValue ?? '').trim();
    if (!trimmed || trimmed === this.label) {
      return;
    }

    this.rename.emit(trimmed);
  }
}
