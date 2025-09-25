import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { NodeTemplate } from '../templates/node-templates';

// Using shared NodeTemplate from templates module

export interface NodePaletteConfig {
  showCloseButton?: boolean;
  maxHeight?: number;
  width?: number;
  mode?: 'drawer' | 'floating';
  position?: 'left' | 'right';
  isOpen?: boolean;
  showSearch?: boolean;
  searchPlaceholder?: string;
}

@Component({
  selector: 'app-node-palette',
  standalone: true,
  imports: [CommonModule, ButtonModule, FormsModule],
  template: `
    <div
      *ngIf="config.mode !== 'drawer' || config.isOpen"
      class="node-palette"
      [attr.role]="config.mode === 'drawer' ? 'dialog' : null"
      aria-label="Node palette"
      [class.drawer]="config.mode === 'drawer'"
      [class.drawer-left]="config.position !== 'right'"
      [class.drawer-right]="config.position === 'right'"
      [style.width.px]="config.width || 280"
      [style.max-height.px]="config.maxHeight || 400"
    >
      <div class="palette-header">
        <h4>Trading Components</h4>
        <div class="header-actions">
          <input
            *ngIf="config.showSearch"
            type="text"
            [(ngModel)]="searchQuery"
            class="search-input"
            [attr.placeholder]="config.searchPlaceholder || 'Search components'"
            aria-label="Search components"
          />
          <p-button 
            *ngIf="config.showCloseButton"
            icon="pi pi-times" 
            styleClass="p-button-text p-button-sm" 
            pTooltip="Close Palette"
            (onClick)="closePalette.emit()">
          </p-button>
        </div>
      </div>

      <div class="palette-categories">
        <div class="palette-category" *ngFor="let category of ['data', 'analysis', 'logic', 'action', 'utility']">
          <div class="category-header">
            <i [class]="getCategoryIcon(category)"></i>
            <span>{{ getCategoryLabel(category) }}</span>
          </div>
          <div class="category-items">
            <div
              class="palette-item"
              *ngFor="let template of getTemplatesByCategory(category)"
              (click)="nodeTemplateSelected.emit(template)"
              (keydown.enter)="nodeTemplateSelected.emit(template)"
              (keydown.space)="$event.preventDefault(); nodeTemplateSelected.emit(template)"
              tabindex="0"
              role="button"
              [title]="template.description"
            >
              <i [class]="template.icon"></i>
              <div class="item-content">
                <span class="item-title">{{ template.label }}</span>
                <span class="item-description">{{ template.description }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .node-palette {
      position: absolute;
      background: var(--neutral-50);
      border: 1px solid var(--neutral-200);
      border-radius: 8px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      overflow: hidden;
    }

    .drawer {
      top: 0;
      bottom: 0;
      border-radius: 0 8px 8px 0;
    }

    .drawer-left { left: 0; }
    .drawer-right { right: 0; border-radius: 8px 0 0 8px; }

    .palette-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      border-bottom: 1px solid var(--neutral-200);
      background: var(--neutral-100);
    }

    .palette-header h4 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      color: var(--neutral-700);
    }

    .header-actions { display: flex; gap: 8px; align-items: center; }
    .search-input {
      height: 28px;
      padding: 0 8px;
      font-size: 12px;
      border: 1px solid var(--neutral-200);
      border-radius: 4px;
      outline: none;
    }

    .palette-categories {
      max-height: 320px;
      overflow-y: auto;
    }

    .palette-category {
      margin-bottom: 8px;
    }

    .palette-category:last-child {
      margin-bottom: 0;
    }

    .category-header {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 16px;
      font-size: 12px;
      font-weight: 600;
      color: var(--neutral-500);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .category-header i {
      font-size: 14px;
    }

    .category-items {
      padding: 0 8px 8px 8px;
    }

    .palette-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s;
      border: 1px solid transparent;
    }

    .palette-item:hover {
      background-color: var(--neutral-100);
      border-color: var(--neutral-200);
      transform: translateX(2px);
    }

    .palette-item:focus {
      outline: none;
      background-color: #eff6ff;
      border-color: #3b82f6;
    }

    .palette-item i {
      font-size: 16px;
      color: var(--neutral-500);
      min-width: 20px;
    }

    .item-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .item-title {
      font-size: 13px;
      font-weight: 500;
      color: var(--neutral-700);
    }

    .item-description {
      font-size: 11px;
      color: var(--neutral-500);
      line-height: 1.3;
    }

    /* Dark mode */
    :host-context([data-theme="dark"]) .node-palette {
      background: var(--neutral-100);
      border-color: var(--neutral-300);
    }

    :host-context([data-theme="dark"]) .palette-header {
      background: var(--neutral-200);
      border-bottom-color: var(--neutral-300);
    }

    :host-context([data-theme="dark"]) .category-header {
      color: var(--neutral-500);
    }

    :host-context([data-theme="dark"]) .item-title {
      color: var(--neutral-900);
    }

    :host-context([data-theme="dark"]) .item-description {
      color: var(--neutral-500);
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .node-palette {
        width: 240px !important;
        max-height: 300px !important;
      }
    }
  `]
})
export class NodePaletteComponent {
  @Input() nodeTemplates: NodeTemplate[] = [];
  @Input() config: NodePaletteConfig = {
    showCloseButton: true,
    maxHeight: 400,
    width: 280,
    mode: 'drawer',
    position: 'left',
    isOpen: true,
    showSearch: true,
    searchPlaceholder: 'Search components'
  };

  @Output() nodeTemplateSelected = new EventEmitter<NodeTemplate>();
  @Output() closePalette = new EventEmitter<void>();

  searchQuery = '';

  getTemplatesByCategory(category: string): NodeTemplate[] {
    const inCategory = this.nodeTemplates.filter(t => t.category === category);
    if (!this.searchQuery) return inCategory;
    const q = this.searchQuery.toLowerCase();
    return inCategory.filter(t =>
      t.label.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q)
    );
  }

  getCategoryIcon(category: string): string {
    switch (category) {
      case 'data': return 'pi pi-database';
      case 'analysis': return 'pi pi-chart-line';
      case 'logic': return 'pi pi-sitemap';
      case 'action': return 'pi pi-play';
      case 'utility': return 'pi pi-cog';
      default: return 'pi pi-circle';
    }
  }

  getCategoryLabel(category: string): string {
    switch (category) {
      case 'data': return 'Data Sources';
      case 'analysis': return 'Technical Analysis';
      case 'logic': return 'Logic & Conditions';
      case 'action': return 'Trading Actions';
      case 'utility': return 'Utilities';
      default: return category;
    }
  }
}
