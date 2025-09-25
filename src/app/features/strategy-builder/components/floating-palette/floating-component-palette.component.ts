import { Component, Input, Output, EventEmitter, ViewChild, ElementRef, HostListener, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../../../../shared/shared.module';
import { NodeTemplate } from '../flow-canvas/templates/node-templates';

@Component({
  selector: 'app-floating-component-palette',
  standalone: true,
  imports: [CommonModule, FormsModule, SharedModule],
  template: `
    <ng-template #paletteContent>
      <div
        class="floating-palette"
        [class.positioned]="displayMode === 'modal' && position"
        [class.inline]="displayMode === 'inline'"
        data-cy="palette-content"
      >
        <!-- Search Header -->
        <div class="palette-header">
          <div class="search-container">
            <input
              #searchInput
              type="text"
              class="palette-search"
              [(ngModel)]="searchQuery"
              (ngModelChange)="onSearch($event)"
              placeholder="Search components..."
              (keydown.escape)="onHide()"
              (keydown.enter)="selectFirstResult()"
              data-cy="palette-search"
            />
            <i class="pi pi-search search-icon"></i>
          </div>
          <button class="close-btn" (click)="onHide()" data-cy="palette-close">
            <i class="pi pi-times"></i>
          </button>
        </div>

        <!-- Quick Categories -->
        <div class="quick-categories" *ngIf="!searchQuery">
          <button
            *ngFor="let category of categories"
            class="category-btn"
            [class.active]="selectedCategory === category"
            (click)="selectCategory(category)"
            data-cy="category-btn"
            [attr.data-category]="category"
          >
            <i [class]="getCategoryIcon(category)"></i>
            <span>{{ getCategoryLabel(category) }}</span>
          </button>
        </div>

        <!-- Component List -->
        <div class="components-list">
          <div class="list-header" *ngIf="filteredTemplates.length > 0">
            <span>{{ getListTitle() }}</span>
            <span class="count">{{ filteredTemplates.length }} items</span>
          </div>

          <div class="component-grid">
            <div
              *ngFor="let template of filteredTemplates; let i = index"
              class="component-card"
              [class.highlighted]="i === highlightedIndex"
              (click)="selectComponent(template)"
              (dblclick)="addComponent(template)"
              (keydown.enter)="addComponent(template)"
              (keydown.space)="selectComponent(template)"
              tabindex="0"
              role="button"
              [attr.aria-label]="'Add ' + template.label + ' component'"
              data-cy="component-card"
            >
              <div class="card-icon">
                <i [class]="template.icon"></i>
              </div>
              <div class="card-content">
                <h4 class="card-title">{{ template.label }}</h4>
                <p class="card-description">{{ template.description }}</p>
                <div class="card-category">
                  {{ getCategoryLabel(template.category) }}
                </div>
              </div>
              <div class="card-actions">
                <button
                  class="action-btn add-btn"
                  (click)="addComponent(template); $event.stopPropagation()"
                  title="Add to canvas"
                >
                  <i class="pi pi-plus"></i>
                </button>
              </div>
            </div>
          </div>

          <!-- Empty State -->
          <div class="empty-state" *ngIf="filteredTemplates.length === 0">
            <i class="pi pi-search"></i>
            <p>No components found</p>
            <small>Try adjusting your search or category filter</small>
          </div>
        </div>

        <!-- Usage Hint -->
        <div class="usage-hint">
          <small>
            <kbd>↑↓</kbd> navigate • <kbd>Enter</kbd> select • <kbd>Esc</kbd> close • Double-click to add
          </small>
        </div>
      </div>
    </ng-template>

    <ng-container [ngSwitch]="displayMode">
      <ng-container *ngSwitchCase="'modal'">
        <div
          class="floating-palette-overlay"
          *ngIf="isVisible"
          (click)="onOverlayClick($event)"
          (keydown.escape)="onHide()"
          tabindex="0"
          role="dialog"
          aria-modal="true"
          aria-label="Component palette"
          data-cy="floating-palette"
        >
          <ng-container *ngTemplateOutlet="paletteContent"></ng-container>
        </div>
      </ng-container>

      <ng-container *ngSwitchCase="'inline'">
        <div class="floating-palette-inline" [class.hidden]="!isVisible" data-cy="palette-inline">
          <ng-container *ngTemplateOutlet="paletteContent"></ng-container>
        </div>
      </ng-container>
    </ng-container>
  `,
  styles: [`
    .floating-palette-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.3);
      backdrop-filter: blur(2px);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: fadeIn 0.2s ease-out;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .floating-palette {
      width: 600px;
      max-width: 90vw;
      max-height: 80vh;
      background: var(--theme-bg-elevated);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-2xl);
      border: 1px solid var(--theme-border-primary);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .floating-palette.inline {
      width: 100%;
      max-width: none;
      max-height: none;
      border-radius: 0;
      border: none;
      border-right: 1px solid var(--theme-border-primary);
      box-shadow: none;
      animation: none;
    }

    .floating-palette-inline {
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    .floating-palette-inline.hidden {
      display: none;
    }

    @keyframes slideIn {
      from {
        opacity: 0;
        transform: scale(0.95) translateY(-20px);
      }
      to {
        opacity: 1;
        transform: scale(1) translateY(0);
      }
    }

    .palette-header {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-4);
      border-bottom: 1px solid var(--theme-border-secondary);
      background: var(--theme-bg-secondary);
    }

    .search-container {
      flex: 1;
      position: relative;
    }

    .palette-search {
      width: 100%;
      height: 40px;
      padding: 0 var(--space-3) 0 40px;
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      background: var(--theme-bg-primary);
      color: var(--theme-text-primary);
      font-size: var(--font-size-sm);
      outline: none;
      transition: all 0.2s;
    }

    .palette-search:focus {
      border-color: var(--theme-accent-primary);
      box-shadow: 0 0 0 2px var(--theme-accent-primary-alpha);
    }

    .search-icon {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--theme-text-secondary);
      font-size: 14px;
    }

    .close-btn {
      width: 32px;
      height: 32px;
      background: none;
      border: none;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: var(--theme-text-secondary);
      transition: all 0.2s;
    }

    .close-btn:hover {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
    }

    .quick-categories {
      display: flex;
      gap: var(--space-2);
      padding: var(--space-3) var(--space-4);
      border-bottom: 1px solid var(--theme-border-secondary);
      overflow-x: auto;
    }

    .category-btn {
      display: flex;
      align-items: center;
      gap: var(--space-1-5);
      padding: var(--space-2) var(--space-3);
      background: none;
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
      font-size: var(--font-size-xs);
      font-weight: 500;
      color: var(--theme-text-secondary);
    }

    .category-btn:hover {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
    }

    .category-btn.active {
      background: var(--theme-accent-primary);
      border-color: var(--theme-accent-primary);
      color: white;
    }

    .components-list {
      flex: 1;
      overflow-y: auto;
      padding: var(--space-3);
    }

    .list-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-3);
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .count {
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
      font-weight: 400;
    }

    .component-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: var(--space-3);
    }

    .component-card {
      display: flex;
      align-items: flex-start;
      gap: var(--space-3);
      padding: var(--space-3);
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: all 0.2s;
    }

    .component-card:hover {
      border-color: var(--theme-accent-primary);
      background: var(--theme-bg-secondary);
      transform: translateY(-1px);
      box-shadow: var(--shadow-md);
    }

    .component-card.highlighted {
      border-color: var(--theme-accent-primary);
      background: var(--theme-accent-primary-alpha);
    }

    .card-icon {
      width: 40px;
      height: 40px;
      background: var(--theme-bg-tertiary);
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--theme-accent-primary);
      font-size: 18px;
    }

    .card-content {
      flex: 1;
      min-width: 0;
    }

    .card-title {
      margin: 0 0 4px 0;
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .card-description {
      margin: 0 0 8px 0;
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
      line-height: 1.4;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .card-category {
      font-size: 10px;
      color: var(--theme-text-tertiary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      font-weight: 600;
    }

    .card-actions {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }

    .action-btn {
      width: 28px;
      height: 28px;
      background: none;
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s;
      font-size: 12px;
    }

    .action-btn:hover {
      background: var(--theme-accent-primary);
      border-color: var(--theme-accent-primary);
      color: white;
    }

    .empty-state {
      text-align: center;
      padding: var(--space-6) var(--space-3);
      color: var(--theme-text-secondary);
    }

    .empty-state i {
      font-size: 32px;
      margin-bottom: var(--space-3);
      opacity: 0.5;
    }

    .empty-state p {
      margin: 0 0 var(--space-1) 0;
      font-weight: 500;
    }

    .empty-state small {
      opacity: 0.7;
    }

    .usage-hint {
      padding: var(--space-2) var(--space-4);
      background: var(--theme-bg-secondary);
      border-top: 1px solid var(--theme-border-secondary);
      font-size: 11px;
      color: var(--theme-text-tertiary);
      text-align: center;
    }

    .usage-hint kbd {
      background: var(--theme-bg-tertiary);
      padding: 2px 4px;
      border-radius: 2px;
      font-size: 10px;
      font-weight: 600;
      margin: 0 1px;
    }

    /* Mobile responsiveness */
    @media (max-width: 768px) {
      .floating-palette {
        width: 95vw;
        max-height: 90vh;
      }

      .component-grid {
        grid-template-columns: 1fr;
      }

      .quick-categories {
        padding: var(--space-2);
      }

      .category-btn {
        padding: var(--space-1-5) var(--space-2);
        font-size: 11px;
      }
    }
  `]
})
export class FloatingComponentPaletteComponent implements AfterViewInit {
  @Input() nodeTemplates: NodeTemplate[] = [];
  @Input() isVisible = false;
  @Input() position: { x: number; y: number } | null = null;
  @Input() displayMode: 'modal' | 'inline' = 'modal';

  @Output() hideEvent = new EventEmitter<void>();
  @Output() templateSelected = new EventEmitter<NodeTemplate>();
  @Output() templateAdded = new EventEmitter<NodeTemplate>();

  @ViewChild('searchInput') searchInput?: ElementRef<HTMLInputElement>;

  searchQuery = '';
  selectedCategory = '';
  highlightedIndex = 0;

  categories = ['data', 'analysis', 'logic', 'action', 'utility'];

  get filteredTemplates(): NodeTemplate[] {
    let templates = this.nodeTemplates;

    // Filter by category if selected
    if (this.selectedCategory) {
      templates = templates.filter(t => t.category === this.selectedCategory);
    }

    // Filter by search query
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      templates = templates.filter(t => 
        t.label.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.category.toLowerCase().includes(query)
      );
    }

    return templates;
  }

  ngAfterViewInit(): void {
    // Focus search input when visible
    if (this.isVisible && this.searchInput) {
      setTimeout(() => {
        this.searchInput?.nativeElement.focus();
      }, 100);
    }
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (!this.isVisible) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.highlightedIndex = Math.min(
          this.highlightedIndex + 1, 
          this.filteredTemplates.length - 1
        );
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.highlightedIndex = Math.max(this.highlightedIndex - 1, 0);
        break;
      case 'Enter':
        event.preventDefault();
        this.selectFirstResult();
        break;
      case 'Escape':
        event.preventDefault();
        this.onHide();
        break;
    }
  }

  onOverlayClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.onHide();
    }
  }

  onSearch(query: string): void {
    this.searchQuery = query;
    this.highlightedIndex = 0;
    this.selectedCategory = ''; // Clear category filter when searching
  }

  selectCategory(category: string): void {
    this.selectedCategory = this.selectedCategory === category ? '' : category;
    this.highlightedIndex = 0;
    this.searchQuery = ''; // Clear search when selecting category
  }

  selectComponent(template: NodeTemplate): void {
    this.templateSelected.emit(template);
  }

  addComponent(template: NodeTemplate): void {
    this.templateAdded.emit(template);
    this.onHide();
  }

  selectFirstResult(): void {
    if (this.filteredTemplates.length > 0) {
      const template = this.filteredTemplates[this.highlightedIndex];
      this.addComponent(template);
    }
  }

  onHide(): void {
    this.hideEvent.emit();
    this.resetState();
  }

  private resetState(): void {
    this.searchQuery = '';
    this.selectedCategory = '';
    this.highlightedIndex = 0;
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

  getListTitle(): string {
    if (this.searchQuery) {
      return `Search results for "${this.searchQuery}"`;
    }
    if (this.selectedCategory) {
      return this.getCategoryLabel(this.selectedCategory);
    }
    return 'All Components';
  }
}
