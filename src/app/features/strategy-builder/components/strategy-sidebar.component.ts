import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';
import { NodeTemplate } from './flow-canvas/templates/node-templates';

@Component({
  selector: 'app-strategy-sidebar',
  standalone: true,
  imports: [CommonModule, SharedModule],
  template: `
    <!-- Collapsed State -->
    <div class="sidebar-collapsed" *ngIf="collapsed" data-cy="strategy-sidebar">
      <div class="collapsed-header">
        <p-button
          icon="pi pi-chevron-right"
          styleClass="p-button-text p-button-sm"
          (onClick)="toggleSidebar.emit()"
          aria-label="Expand sidebar"
          pTooltip="Expand Components"
          tooltipPosition="right"
          data-cy="sidebar-toggle"
        ></p-button>
      </div>
      <div class="collapsed-categories">
        <div 
          class="collapsed-category"
          *ngFor="let category of categories"
          [attr.aria-label]="getCategoryLabel(category)"
          pTooltip="{{ getCategoryLabel(category) }}"
          tooltipPosition="right"
          (click)="quickExpandCategory(category)"
          (keydown.enter)="quickExpandCategory(category)"
          (keydown.space)="quickExpandCategory(category)"
          tabindex="0"
          role="button"
        >
          <i [class]="getCategoryIcon(category)"></i>
        </div>
      </div>
    </div>

    <!-- Expanded State -->
    <div class="sidebar-expanded" *ngIf="!collapsed" data-cy="strategy-sidebar">
      <div class="sidebar-header">
        <div class="sidebar-header-top">
          <h3>Components</h3>
          <p-button
            icon="pi pi-chevron-left"
            styleClass="p-button-text p-button-sm"
            (onClick)="toggleSidebar.emit()"
            aria-label="Collapse sidebar"
            data-cy="sidebar-toggle"
          ></p-button>
        </div>
        <div class="sidebar-search-container">
          <input
            type="text"
            class="sidebar-search"
            [(ngModel)]="searchQuery"
            (ngModelChange)="searchQueryChange.emit($event)"
            placeholder="Search components"
            aria-label="Search components"
          />
        </div>
      </div>

      <div class="sidebar-content">
        <div class="component-categories">
          <div class="category-section" *ngFor="let category of categories">
            <div class="category-header"
                 (click)="toggleCategory(category)"
                 (keydown.enter)="toggleCategory(category)"
                 (keydown.space)="toggleCategory(category)"
                 tabindex="0"
                 role="button"
                 [attr.aria-label]="'Toggle ' + getCategoryLabel(category) + ' category'">
              <i [class]="getCategoryIcon(category)"></i>
              <span>{{ getCategoryLabel(category) }}</span>
              <i class="pi pi-chevron-down" [class.rotated]="isCategoryExpanded(category)"></i>
            </div>

            <div class="category-items" *ngIf="isCategoryExpanded(category)">
              <div
                class="component-item"
                *ngFor="let template of getTemplatesByCategory(category)"
                (click)="onTemplateSelected(template)"
                (dblclick)="onTemplateDoubleClicked(template)"
                (keydown.enter)="onTemplateSelected(template)"
                (keydown.space)="onTemplateSelected(template)"
                tabindex="0"
                role="button"
                [attr.aria-label]="'Select ' + template.label + ' component'"
              >
                <i [class]="template.icon"></i>
                <div class="item-info">
                  <div class="item-name">{{ template.label }}</div>
                  <div class="item-description">{{ template.description }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* Collapsed state styles */
    .sidebar-collapsed {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: var(--space-2) 0;
    }

    .collapsed-header {
      padding: var(--space-2);
      border-bottom: 1px solid var(--theme-border-primary);
      width: 100%;
      display: flex;
      justify-content: center;
    }

    .collapsed-categories {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      padding: var(--space-3) 0;
      width: 100%;
    }

    .collapsed-category {
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto;
      cursor: pointer;
      border-radius: var(--radius-sm);
      transition: all 0.2s;
      color: var(--theme-text-secondary);
    }

    .collapsed-category:hover {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
      transform: scale(1.1);
    }

    .collapsed-category i {
      font-size: 16px;
    }

    /* Expanded state styles */
    .sidebar-expanded {
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    .sidebar-header {
      padding: var(--space-3);
      border-bottom: 1px solid var(--theme-border-primary);
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .sidebar-header-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .sidebar-header h3 {
      margin: 0;
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .sidebar-search-container {
      width: 100%;
    }

    .sidebar-search {
      width: 100%;
      height: 32px;
      padding: 0 var(--space-2);
      font-size: var(--font-size-xs);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-sm);
      outline: none;
      background: var(--input-bg);
      color: var(--input-text);
    }

    .sidebar-search:focus {
      border-color: var(--input-focus-border);
      box-shadow: var(--input-focus-shadow);
    }

    .sidebar-content {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      overflow-x: hidden;
      padding: 0;
    }

    .component-categories {
      padding: var(--space-1) 0;
    }

    .category-section {
      margin-bottom: 2px;
    }

    .category-header {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-4);
      cursor: pointer;
      transition: background-color 0.2s;
      border-bottom: 1px solid var(--theme-border-secondary);
    }

    .category-header:hover {
      background: var(--theme-bg-tertiary);
    }

    .category-header span {
      color: var(--theme-text-primary);
    }

    .category-header i {
      font-size: 14px;
      color: var(--theme-text-secondary);
      min-width: 18px;
    }

    .category-header .pi-chevron-down {
      margin-left: auto;
      transition: transform 0.2s;
    }

    .category-header .pi-chevron-down.rotated {
      transform: rotate(180deg);
    }

    .category-items {
      background: var(--theme-bg-primary);
    }

    .component-item {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-4);
      cursor: pointer;
      transition: all 0.2s;
      border-bottom: 1px solid var(--theme-border-secondary);
    }

    .component-item:hover {
      background: var(--theme-bg-tertiary);
      transform: translateX(4px);
    }

    .component-item i {
      font-size: 14px;
      color: var(--theme-text-secondary);
      min-width: 18px;
    }

    .item-info {
      flex: 1;
    }

    .item-name {
      font-size: 13px;
      font-weight: 500;
      color: var(--theme-text-primary);
      margin-bottom: 1px;
    }

    .item-description {
      font-size: 11px;
      color: var(--theme-text-tertiary);
      line-height: 1.2;
    }
  `]
})
export class StrategySidebarComponent {
  @Input() collapsed = false;
  @Input() searchQuery = '';
  @Input() expandedCategories: { [key: string]: boolean } = {};
  @Input() nodeTemplates: NodeTemplate[] = [];

  @Output() toggleSidebar = new EventEmitter<void>();
  @Output() searchQueryChange = new EventEmitter<string>();
  @Output() categoryToggle = new EventEmitter<string>();
  @Output() templateSelected = new EventEmitter<NodeTemplate>();
  @Output() templateDoubleClicked = new EventEmitter<NodeTemplate>();

  categories = ['data', 'analysis', 'logic', 'action', 'utility'];

  toggleCategory(category: string): void {
    this.categoryToggle.emit(category);
  }

  isCategoryExpanded(category: string): boolean {
    return this.expandedCategories[category] || false;
  }

  getTemplatesByCategory(category: string): NodeTemplate[] {
    const list = this.nodeTemplates.filter(t => t.category === category);
    if (!this.searchQuery) return list;
    const q = this.searchQuery.toLowerCase();
    return list.filter(t => t.label.toLowerCase().includes(q) || t.description.toLowerCase().includes(q));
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

  onTemplateSelected(template: NodeTemplate): void {
    this.templateSelected.emit(template);
  }

  onTemplateDoubleClicked(template: NodeTemplate): void {
    this.templateDoubleClicked.emit(template);
  }

  quickExpandCategory(category: string): void {
    // Temporarily expand sidebar to show this category
    this.toggleSidebar.emit();
    // Expand the category
    setTimeout(() => {
      this.categoryToggle.emit(category);
    }, 100);
  }
}
