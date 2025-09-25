import { Injectable, Renderer2, RendererFactory2, Inject, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { BehaviorSubject, Observable } from 'rxjs';

export interface LayoutConfig {
  id: string;
  type: 'grid' | 'flexbox' | 'masonry' | 'responsive';
  config: GridConfig | FlexboxConfig | MasonryConfig | ResponsiveConfig;
  breakpoints?: BreakpointConfig[];
}

export interface GridConfig {
  columns: number | string;
  rows?: number | string;
  gap: string;
  areas?: string[][];
  autoFlow?: 'row' | 'column' | 'dense';
  justifyItems?: 'start' | 'end' | 'center' | 'stretch';
  alignItems?: 'start' | 'end' | 'center' | 'stretch';
  justifyContent?: 'start' | 'end' | 'center' | 'stretch' | 'space-around' | 'space-between' | 'space-evenly';
  alignContent?: 'start' | 'end' | 'center' | 'stretch' | 'space-around' | 'space-between' | 'space-evenly';
}

export interface FlexboxConfig {
  direction: 'row' | 'row-reverse' | 'column' | 'column-reverse';
  wrap: 'nowrap' | 'wrap' | 'wrap-reverse';
  justify: 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly';
  align: 'stretch' | 'flex-start' | 'flex-end' | 'center' | 'baseline';
  alignContent: 'stretch' | 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around';
  gap?: string;
}

export interface MasonryConfig {
  columns: number;
  gap: string;
  itemWidth: string;
  responsive: boolean;
}

export interface ResponsiveConfig {
  breakpoints: BreakpointConfig[];
  defaultLayout: 'grid' | 'flexbox';
}

export interface BreakpointConfig {
  name: string;
  minWidth: string;
  maxWidth?: string;
  layout: Partial<GridConfig | FlexboxConfig>;
}

export interface LayoutItem {
  id: string;
  element: HTMLElement;
  config: LayoutItemConfig;
}

export interface LayoutItemConfig {
  gridArea?: string;
  gridColumn?: string;
  gridRow?: string;
  flex?: string;
  order?: number;
  alignSelf?: string;
  justifySelf?: string;
  responsive?: Record<string, Partial<LayoutItemConfig>>;
}

@Injectable({
  providedIn: 'root'
})
export class AdvancedLayoutService {
  private renderer: Renderer2;
  private layouts = new Map<string, LayoutConfig>();
  private layoutItems = new Map<string, LayoutItem[]>();
  private currentBreakpoint = new BehaviorSubject<string>('default');
  private layoutChange = new BehaviorSubject<string>('');

  private rendererFactory = inject(RendererFactory2);
  private document = inject(DOCUMENT);

  constructor() {
    this.renderer = this.rendererFactory.createRenderer(null, null);
    this.initializeResponsiveListener();
  }

  /**
   * Initialize responsive breakpoint listener
   */
  private initializeResponsiveListener(): void {
    const mediaQueries = [
      { name: 'mobile', query: '(max-width: 767px)' },
      { name: 'tablet', query: '(min-width: 768px) and (max-width: 1023px)' },
      { name: 'desktop', query: '(min-width: 1024px) and (max-width: 1439px)' },
      { name: 'large', query: '(min-width: 1440px)' }
    ];

    mediaQueries.forEach(({ name, query }) => {
      const mediaQuery = window.matchMedia(query);
      mediaQuery.addEventListener('change', (e) => {
        if (e.matches) {
          this.currentBreakpoint.next(name);
          this.updateLayoutsForBreakpoint(name);
        }
      });
    });
  }

  /**
   * Create a new layout configuration
   */
  createLayout(layoutConfig: LayoutConfig): string {
    this.layouts.set(layoutConfig.id, layoutConfig);
    this.layoutItems.set(layoutConfig.id, []);
    return layoutConfig.id;
  }

  /**
   * Add item to layout
   */
  addLayoutItem(layoutId: string, item: LayoutItem): void {
    const items = this.layoutItems.get(layoutId) || [];
    items.push(item);
    this.layoutItems.set(layoutId, items);
    this.applyLayoutItem(layoutId, item);
  }

  /**
   * Remove item from layout
   */
  removeLayoutItem(layoutId: string, itemId: string): boolean {
    const items = this.layoutItems.get(layoutId) || [];
    const index = items.findIndex(item => item.id === itemId);
    if (index >= 0) {
      items.splice(index, 1);
      this.layoutItems.set(layoutId, items);
      return true;
    }
    return false;
  }

  /**
   * Apply layout configuration to container
   */
  applyLayout(container: HTMLElement, layoutId: string): void {
    const layout = this.layouts.get(layoutId);
    if (!layout) return;

    this.renderer.addClass(container, `layout-${layout.type}`);
    this.renderer.setAttribute(container, 'data-layout-id', layoutId);

    switch (layout.type) {
      case 'grid':
        this.applyGridLayout(container, layout.config as GridConfig);
        break;
      case 'flexbox':
        this.applyFlexboxLayout(container, layout.config as FlexboxConfig);
        break;
      case 'masonry':
        this.applyMasonryLayout(container, layout.config as MasonryConfig);
        break;
      case 'responsive':
        this.applyResponsiveLayout(container, layout.config as ResponsiveConfig);
        break;
    }
  }

  /**
   * Apply CSS Grid layout
   */
  private applyGridLayout(container: HTMLElement, config: GridConfig): void {
    const styles: Record<string, string> = {
      'display': 'grid',
      'grid-template-columns': typeof config.columns === 'number' 
        ? `repeat(${config.columns}, 1fr)` 
        : config.columns,
      'grid-gap': config.gap,
      'justify-items': config.justifyItems || 'stretch',
      'align-items': config.alignItems || 'stretch',
      'justify-content': config.justifyContent || 'start',
      'align-content': config.alignContent || 'start'
    };

    if (config.rows) {
      styles['grid-template-rows'] = typeof config.rows === 'number' 
        ? `repeat(${config.rows}, 1fr)` 
        : config.rows;
    }

    if (config.autoFlow) {
      styles['grid-auto-flow'] = config.autoFlow;
    }

    if (config.areas && config.areas.length > 0) {
      const areasString = config.areas.map(row => `"${row.join(' ')}"`).join(' ');
      styles['grid-template-areas'] = areasString;
    }

    this.applyStyles(container, styles);
  }

  /**
   * Apply Flexbox layout
   */
  private applyFlexboxLayout(container: HTMLElement, config: FlexboxConfig): void {
    const styles: Record<string, string> = {
      'display': 'flex',
      'flex-direction': config.direction,
      'flex-wrap': config.wrap,
      'justify-content': config.justify,
      'align-items': config.align,
      'align-content': config.alignContent
    };

    if (config.gap) {
      styles['gap'] = config.gap;
    }

    this.applyStyles(container, styles);
  }

  /**
   * Apply Masonry layout
   */
  private applyMasonryLayout(container: HTMLElement, config: MasonryConfig): void {
    const styles = {
      'display': 'grid',
      'grid-template-columns': `repeat(${config.columns}, 1fr)`,
      'grid-gap': config.gap,
      'grid-auto-rows': 'masonry',
      'grid-masonry-flow': 'next'
    };

    this.applyStyles(container, styles);

    // Apply masonry item styles
    const items = this.layoutItems.get(container.getAttribute('data-layout-id') || '') || [];
    items.forEach(item => {
      this.renderer.setStyle(item.element, 'width', config.itemWidth);
      if (config.responsive) {
        this.makeItemResponsive(item.element, item.config);
      }
    });
  }

  /**
   * Apply responsive layout
   */
  private applyResponsiveLayout(container: HTMLElement, config: ResponsiveConfig): void {
    // Apply default layout
    if (config.defaultLayout === 'grid') {
      this.applyGridLayout(container, config.breakpoints[0]?.layout as GridConfig || { columns: 1, gap: '1rem' });
    } else {
      this.applyFlexboxLayout(container, config.breakpoints[0]?.layout as FlexboxConfig || { direction: 'row', wrap: 'wrap', justify: 'flex-start', align: 'stretch', alignContent: 'stretch' });
    }

    // Add responsive breakpoints
    config.breakpoints.forEach(breakpoint => {
      const mediaQuery = `@media (min-width: ${breakpoint.minWidth})${breakpoint.maxWidth ? ` and (max-width: ${breakpoint.maxWidth})` : ''}`;
      this.addResponsiveStyles(container, mediaQuery, breakpoint.layout);
    });
  }

  /**
   * Apply layout item configuration
   */
  private applyLayoutItem(layoutId: string, item: LayoutItem): void {
    const layout = this.layouts.get(layoutId);
    if (!layout) return;

    const styles: Record<string, string> = {};

    if (layout.type === 'grid') {
      if (item.config.gridArea) {
        styles['grid-area'] = item.config.gridArea;
      }
      if (item.config.gridColumn) {
        styles['grid-column'] = item.config.gridColumn;
      }
      if (item.config.gridRow) {
        styles['grid-row'] = item.config.gridRow;
      }
      if (item.config.justifySelf) {
        styles['justify-self'] = item.config.justifySelf;
      }
      if (item.config.alignSelf) {
        styles['align-self'] = item.config.alignSelf;
      }
    } else if (layout.type === 'flexbox') {
      if (item.config.flex) {
        styles['flex'] = item.config.flex;
      }
      if (item.config.order !== undefined) {
        styles['order'] = item.config.order.toString();
      }
      if (item.config.alignSelf) {
        styles['align-self'] = item.config.alignSelf;
      }
    }

    if (item.config.order !== undefined) {
      styles['order'] = item.config.order.toString();
    }

    this.applyStyles(item.element, styles);

    // Apply responsive styles if configured
    if (item.config.responsive) {
      this.makeItemResponsive(item.element, item.config);
    }
  }

  /**
   * Make item responsive
   */
  private makeItemResponsive(element: HTMLElement, config: LayoutItemConfig): void {
    if (!config.responsive) return;

    Object.entries(config.responsive).forEach(([breakpoint, responsiveConfig]) => {
      const mediaQuery = this.getMediaQuery(breakpoint);
      if (mediaQuery) {
        this.addResponsiveStyles(element, mediaQuery, responsiveConfig);
      }
    });
  }

  /**
   * Get media query string for breakpoint
   */
  private getMediaQuery(breakpoint: string): string | null {
    const breakpoints: Record<string, string> = {
      'mobile': '(max-width: 767px)',
      'tablet': '(min-width: 768px) and (max-width: 1023px)',
      'desktop': '(min-width: 1024px) and (max-width: 1439px)',
      'large': '(min-width: 1440px)'
    };

    return breakpoints[breakpoint] || null;
  }

  /**
   * Add responsive styles
   */
  private addResponsiveStyles(element: HTMLElement, mediaQuery: string, styles: Record<string, any>): void {
    const styleId = `responsive-${element.getAttribute('data-layout-id') || 'item'}-${Date.now()}`;
    const css = `
      @media ${mediaQuery} {
        [data-layout-id="${element.getAttribute('data-layout-id') || 'item'}"] {
          ${Object.entries(styles).map(([prop, value]) => `${prop}: ${value};`).join('\n          ')}
        }
      }
    `;

    const styleElement = this.renderer.createElement('style');
    this.renderer.setAttribute(styleElement, 'id', styleId);
    this.renderer.setAttribute(styleElement, 'data-responsive', 'true');
    
    const cssText = this.document.createTextNode(css);
    this.renderer.appendChild(styleElement, cssText);
    this.renderer.appendChild(this.document.head, styleElement);
  }

  /**
   * Apply styles to element
   */
  private applyStyles(element: HTMLElement, styles: Record<string, string>): void {
    Object.entries(styles).forEach(([property, value]) => {
      this.renderer.setStyle(element, property, value);
    });
  }

  /**
   * Update layouts for current breakpoint
   */
  private updateLayoutsForBreakpoint(breakpoint: string): void {
    this.layouts.forEach((layout, layoutId) => {
      if (layout.breakpoints) {
        const breakpointConfig = layout.breakpoints.find(bp => bp.name === breakpoint);
        if (breakpointConfig) {
          const container = this.document.querySelector(`[data-layout-id="${layoutId}"]`) as HTMLElement;
          if (container) {
            this.applyLayout(container, layoutId);
          }
        }
      }
    });
  }

  /**
   * Get current breakpoint
   */
  getCurrentBreakpoint(): Observable<string> {
    return this.currentBreakpoint.asObservable();
  }

  /**
   * Get layout change events
   */
  getLayoutChange(): Observable<string> {
    return this.layoutChange.asObservable();
  }

  /**
   * Destroy layout
   */
  destroyLayout(layoutId: string): boolean {
    const success = this.layouts.delete(layoutId) && this.layoutItems.delete(layoutId);
    
    // Remove responsive styles
    const responsiveStyles = this.document.querySelectorAll(`style[data-responsive="true"]`);
    responsiveStyles.forEach(style => {
      if (style.textContent?.includes(layoutId)) {
        this.renderer.removeChild(this.document.head, style);
      }
    });

    return success;
  }

  /**
   * Cleanup on destroy
   */
  destroy(): void {
    this.layouts.clear();
    this.layoutItems.clear();
    this.currentBreakpoint.complete();
    this.layoutChange.complete();
  }
}
