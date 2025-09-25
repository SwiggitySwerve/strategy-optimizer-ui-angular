import { Injectable, Renderer2, RendererFactory2, Inject, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { BehaviorSubject, Observable } from 'rxjs';

export interface DynamicStyle {
  id: string;
  css: string;
  selector?: string;
  media?: string;
  priority?: number;
}

export interface ThemeVariant {
  name: string;
  variables: Record<string, string>;
  overrides?: Record<string, any>;
}

@Injectable({
  providedIn: 'root'
})
export class CssInJsService {
  private renderer: Renderer2;
  private dynamicStyles = new Map<string, HTMLStyleElement>();
  private styleCounter = 0;
  private themeVariants = new BehaviorSubject<ThemeVariant[]>([]);
  private currentVariant = new BehaviorSubject<string>('default');

  private rendererFactory = inject(RendererFactory2);
  private document = inject(DOCUMENT);

  constructor() {
    this.renderer = this.rendererFactory.createRenderer(null, null);
    this.initializeDefaultVariants();
  }

  /**
   * Initialize default theme variants
   */
  private initializeDefaultVariants(): void {
    const defaultVariants: ThemeVariant[] = [
      {
        name: 'default',
        variables: {
          '--accent-color': '#3b82f6',
          '--accent-hover': '#2563eb',
          '--accent-active': '#1d4ed8'
        }
      },
      {
        name: 'trading',
        variables: {
          '--accent-color': '#10b981',
          '--accent-hover': '#059669',
          '--accent-active': '#047857',
          '--profit-color': '#22c55e',
          '--loss-color': '#ef4444'
        }
      },
      {
        name: 'analytics',
        variables: {
          '--accent-color': '#8b5cf6',
          '--accent-hover': '#7c3aed',
          '--accent-active': '#6d28d9',
          '--chart-primary': '#6366f1',
          '--chart-secondary': '#a855f7'
        }
      }
    ];

    this.themeVariants.next(defaultVariants);
  }

  /**
   * Add dynamic CSS styles to the document
   */
  addDynamicStyle(style: DynamicStyle): string {
    const styleId = style.id || `dynamic-style-${++this.styleCounter}`;
    
    // Remove existing style if it exists
    if (this.dynamicStyles.has(styleId)) {
      this.removeDynamicStyle(styleId);
    }

    // Create new style element
    const styleElement = this.renderer.createElement('style');
    this.renderer.setAttribute(styleElement, 'id', styleId);
    this.renderer.setAttribute(styleElement, 'data-dynamic', 'true');
    
    if (style.media) {
      this.renderer.setAttribute(styleElement, 'media', style.media);
    }

    // Set CSS content
    const cssText = this.document.createTextNode(style.css);
    this.renderer.appendChild(styleElement, cssText);

    // Insert into document head
    this.renderer.appendChild(this.document.head, styleElement);
    
    // Store reference
    this.dynamicStyles.set(styleId, styleElement);

    return styleId;
  }

  /**
   * Remove dynamic CSS styles
   */
  removeDynamicStyle(styleId: string): boolean {
    const styleElement = this.dynamicStyles.get(styleId);
    if (styleElement) {
      this.renderer.removeChild(this.document.head, styleElement);
      this.dynamicStyles.delete(styleId);
      return true;
    }
    return false;
  }

  /**
   * Remove all dynamic styles
   */
  removeAllDynamicStyles(): void {
    this.dynamicStyles.forEach((styleElement, styleId) => {
      this.removeDynamicStyle(styleId);
    });
  }

  /**
   * Generate CSS from template and variables
   */
  generateCSS(template: string, variables: Record<string, string>): string {
    let css = template;
    
    // Replace CSS variables
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`\\$\\{${key}\\}`, 'g');
      css = css.replace(regex, value);
    });

    return css;
  }

  /**
   * Create component-specific styles
   */
  createComponentStyles(
    componentName: string,
    styles: Record<string, string>,
    theme: string = 'default'
  ): string {
    const cssRules: string[] = [];
    
    Object.entries(styles).forEach(([selector, properties]) => {
      const fullSelector = `.${componentName} ${selector}`;
      const cssProperties = Object.entries(properties)
        .map(([prop, value]) => `  ${prop}: ${value};`)
        .join('\n');
      
      cssRules.push(`${fullSelector} {\n${cssProperties}\n}`);
    });

    return cssRules.join('\n\n');
  }

  /**
   * Apply theme variant
   */
  applyThemeVariant(variantName: string): void {
    const variant = this.themeVariants.value.find(v => v.name === variantName);
    if (variant) {
      this.currentVariant.next(variantName);
      this.applyCSSVariables(variant.variables);
      
      if (variant.overrides) {
        this.applyThemeOverrides(variant.overrides);
      }
    }
  }

  /**
   * Apply CSS custom properties to root element
   */
  private applyCSSVariables(variables: Record<string, string>): void {
    const root = this.document.documentElement;
    
    Object.entries(variables).forEach(([property, value]) => {
      this.renderer.setStyle(root, property, value);
    });
  }

  /**
   * Apply theme overrides
   */
  private applyThemeOverrides(overrides: Record<string, any>): void {
    // Apply component-specific overrides
    Object.entries(overrides).forEach(([component, styles]) => {
      if (typeof styles === 'object') {
        this.applyComponentOverrides(component, styles);
      }
    });
  }

  /**
   * Apply component-specific overrides
   */
  private applyComponentOverrides(component: string, styles: Record<string, any>): void {
    const elements = this.document.querySelectorAll(`[data-component="${component}"]`);
    
    elements.forEach(element => {
      Object.entries(styles).forEach(([property, value]) => {
        this.renderer.setStyle(element, property, value);
      });
    });
  }

  /**
   * Create responsive styles
   */
  createResponsiveStyles(
    baseStyles: string,
    breakpoints: Record<string, string>
  ): string {
    let responsiveCSS = baseStyles;
    
    Object.entries(breakpoints).forEach(([breakpoint, styles]) => {
      responsiveCSS += `\n\n@media (${breakpoint}) {\n${styles}\n}`;
    });

    return responsiveCSS;
  }

  /**
   * Create animation keyframes
   */
  createKeyframes(
    animationName: string,
    keyframes: Record<string, Record<string, string>>
  ): string {
    const keyframeRules: string[] = [];
    
    Object.entries(keyframes).forEach(([percentage, properties]) => {
      const cssProperties = Object.entries(properties)
        .map(([prop, value]) => `    ${prop}: ${value};`)
        .join('\n');
      
      keyframeRules.push(`${percentage} {\n${cssProperties}\n  }`);
    });

    return `@keyframes ${animationName} {\n${keyframeRules.join('\n\n')}\n}`;
  }

  /**
   * Get current theme variant
   */
  getCurrentVariant(): Observable<string> {
    return this.currentVariant.asObservable();
  }

  /**
   * Get available theme variants
   */
  getThemeVariants(): Observable<ThemeVariant[]> {
    return this.themeVariants.asObservable();
  }

  /**
   * Add custom theme variant
   */
  addThemeVariant(variant: ThemeVariant): void {
    const currentVariants = this.themeVariants.value;
    const existingIndex = currentVariants.findIndex(v => v.name === variant.name);
    
    if (existingIndex >= 0) {
      currentVariants[existingIndex] = variant;
    } else {
      currentVariants.push(variant);
    }
    
    this.themeVariants.next([...currentVariants]);
  }

  /**
   * Remove theme variant
   */
  removeThemeVariant(variantName: string): void {
    const currentVariants = this.themeVariants.value;
    const filteredVariants = currentVariants.filter(v => v.name !== variantName);
    this.themeVariants.next(filteredVariants);
    
    // Switch to default if current variant is removed
    if (this.currentVariant.value === variantName) {
      this.applyThemeVariant('default');
    }
  }

  /**
   * Create CSS-in-JS component decorator
   */
  createStyledComponent(
    componentName: string,
    baseStyles: Record<string, string>,
    variants: Record<string, Record<string, string>> = {}
  ): string {
    let css = this.createComponentStyles(componentName, baseStyles);
    
    // Add variant styles
    Object.entries(variants).forEach(([variantName, variantStyles]) => {
      css += `\n\n.${componentName}.variant-${variantName} {\n`;
      Object.entries(variantStyles).forEach(([property, value]) => {
        css += `  ${property}: ${value};\n`;
      });
      css += '}';
    });

    return css;
  }

  /**
   * Cleanup on destroy
   */
  destroy(): void {
    this.removeAllDynamicStyles();
    this.themeVariants.complete();
    this.currentVariant.complete();
  }
}
