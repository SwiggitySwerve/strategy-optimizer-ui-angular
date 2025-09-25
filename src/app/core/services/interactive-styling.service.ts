import { Injectable, Renderer2, RendererFactory2, Inject, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';
import { map, distinctUntilChanged } from 'rxjs/operators';

export interface StyleState {
  id: string;
  element: HTMLElement;
  baseStyles: Record<string, string>;
  stateStyles: Record<string, Record<string, string>>;
  conditionalStyles: ConditionalStyle[];
  animations: AnimationConfig[];
  transitions: TransitionConfig[];
}

export interface ConditionalStyle {
  condition: string;
  styles: Record<string, string>;
  priority: number;
}

export interface AnimationConfig {
  name: string;
  duration: string;
  timing: string;
  delay?: string;
  iterationCount?: string;
  direction?: string;
  fillMode?: string;
}

export interface TransitionConfig {
  properties: string[];
  duration: string;
  timing: string;
  delay?: string;
}

export interface InteractiveStyle {
  element: HTMLElement;
  states: string[];
  currentState: string;
  transitions: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class InteractiveStylingService {
  private renderer: Renderer2;
  private styleStates = new Map<string, StyleState>();
  private interactiveElements = new Map<string, InteractiveStyle>();
  private globalState = new BehaviorSubject<Record<string, any>>({});
  private elementStates = new BehaviorSubject<Map<string, string>>(new Map());
  private styleCounter = 0;

  private rendererFactory = inject(RendererFactory2);
  private document = inject(DOCUMENT);

  constructor() {
    this.renderer = this.rendererFactory.createRenderer(null, null);
  }

  /**
   * Create a new style state for an element
   */
  createStyleState(
    element: HTMLElement,
    baseStyles: Record<string, string> = {},
    stateStyles: Record<string, Record<string, string>> = {}
  ): string {
    const stateId = `style-state-${++this.styleCounter}`;
    
    const styleState: StyleState = {
      id: stateId,
      element,
      baseStyles,
      stateStyles,
      conditionalStyles: [],
      animations: [],
      transitions: []
    };

    this.styleStates.set(stateId, styleState);
    this.applyBaseStyles(stateId);
    
    return stateId;
  }

  /**
   * Add state-specific styles
   */
  addStateStyles(
    stateId: string,
    stateName: string,
    styles: Record<string, string>
  ): void {
    const state = this.styleStates.get(stateId);
    if (state) {
      state.stateStyles[stateName] = styles;
      this.updateElementStyles(stateId);
    }
  }

  /**
   * Add conditional styles
   */
  addConditionalStyles(
    stateId: string,
    condition: string,
    styles: Record<string, string>,
    priority: number = 0
  ): void {
    const state = this.styleStates.get(stateId);
    if (state) {
      state.conditionalStyles.push({ condition, styles, priority });
      // Sort by priority (higher priority first)
      state.conditionalStyles.sort((a, b) => b.priority - a.priority);
      this.updateElementStyles(stateId);
    }
  }

  /**
   * Add animation configuration
   */
  addAnimation(
    stateId: string,
    animation: AnimationConfig
  ): void {
    const state = this.styleStates.get(stateId);
    if (state) {
      state.animations.push(animation);
      this.applyAnimations(stateId);
    }
  }

  /**
   * Add transition configuration
   */
  addTransition(
    stateId: string,
    transition: TransitionConfig
  ): void {
    const state = this.styleStates.get(stateId);
    if (state) {
      state.transitions.push(transition);
      this.applyTransitions(stateId);
    }
  }

  /**
   * Set element state
   */
  setElementState(elementId: string, state: string): void {
    const currentStates = this.elementStates.value;
    currentStates.set(elementId, state);
    this.elementStates.next(new Map(currentStates));
    
    // Update all style states for this element
    this.styleStates.forEach((styleState, stateId) => {
      if (styleState.element.getAttribute('data-style-state-id') === elementId) {
        this.updateElementStyles(stateId);
      }
    });
  }

  /**
   * Get element state
   */
  getElementState(elementId: string): Observable<string | undefined> {
    return this.elementStates.pipe(
      map(states => states.get(elementId)),
      distinctUntilChanged()
    );
  }

  /**
   * Set global state
   */
  setGlobalState(key: string, value: any): void {
    const currentState = this.globalState.value;
    this.globalState.next({ ...currentState, [key]: value });
  }

  /**
   * Get global state
   */
  getGlobalState(key: string): Observable<any> {
    return this.globalState.pipe(
      map(state => state[key]),
      distinctUntilChanged()
    );
  }

  /**
   * Create interactive element
   */
  createInteractiveElement(
    element: HTMLElement,
    states: string[],
    initialState: string = 'default',
    enableTransitions: boolean = true
  ): string {
    const elementId = `interactive-${++this.styleCounter}`;
    
    const interactiveStyle: InteractiveStyle = {
      element,
      states,
      currentState: initialState,
      transitions: enableTransitions
    };

    this.interactiveElements.set(elementId, interactiveStyle);
    this.renderer.setAttribute(element, 'data-interactive-id', elementId);
    this.setElementState(elementId, initialState);
    
    return elementId;
  }

  /**
   * Toggle element state
   */
  toggleElementState(elementId: string, states: string[]): void {
    const interactive = this.interactiveElements.get(elementId);
    if (interactive && states.length > 0) {
      const currentIndex = states.indexOf(interactive.currentState);
      const nextIndex = (currentIndex + 1) % states.length;
      const nextState = states[nextIndex];
      
      interactive.currentState = nextState;
      this.setElementState(elementId, nextState);
    }
  }

  /**
   * Apply base styles
   */
  private applyBaseStyles(stateId: string): void {
    const state = this.styleStates.get(stateId);
    if (state) {
      this.renderer.setAttribute(state.element, 'data-style-state-id', stateId);
      this.applyStyles(state.element, state.baseStyles);
    }
  }

  /**
   * Update element styles based on current state
   */
  private updateElementStyles(stateId: string): void {
    const state = this.styleStates.get(stateId);
    if (!state) return;

    const elementId = state.element.getAttribute('data-interactive-id');
    if (!elementId) return;

    const currentState = this.elementStates.value.get(elementId);
    if (!currentState) return;

    // Apply state-specific styles
    const stateStyles = state.stateStyles[currentState] || {};
    this.applyStyles(state.element, stateStyles);

    // Apply conditional styles
    this.applyConditionalStyles(stateId, elementId);
  }

  /**
   * Apply conditional styles
   */
  private applyConditionalStyles(stateId: string, elementId: string): void {
    const state = this.styleStates.get(stateId);
    if (!state) return;

    const globalState = this.globalState.value;
    const elementState = this.elementStates.value.get(elementId);

    state.conditionalStyles.forEach(conditional => {
      if (this.evaluateCondition(conditional.condition, { globalState, elementState })) {
        this.applyStyles(state.element, conditional.styles);
      }
    });
  }

  /**
   * Evaluate condition string
   */
  private evaluateCondition(
    condition: string,
    context: { globalState: Record<string, any>; elementState?: string }
  ): boolean {
    try {
      // Simple condition evaluation - can be extended for more complex logic
      const { globalState, elementState } = context;
      
      // Replace condition variables with actual values
      let evaluatedCondition = condition;
      
      // Replace global state variables
      Object.entries(globalState).forEach(([key, value]) => {
        const regex = new RegExp(`\\$\\{global\\.${key}\\}`, 'g');
        evaluatedCondition = evaluatedCondition.replace(regex, JSON.stringify(value));
      });
      
      // Replace element state variables
      if (elementState) {
        evaluatedCondition = evaluatedCondition.replace(/\$\{elementState\}/g, `"${elementState}"`);
      }
      
      // Evaluate the condition
      return eval(evaluatedCondition);
    } catch (error) {
      console.warn('Failed to evaluate condition:', condition, error);
      return false;
    }
  }

  /**
   * Apply animations
   */
  private applyAnimations(stateId: string): void {
    const state = this.styleStates.get(stateId);
    if (!state) return;

    state.animations.forEach(animation => {
      const keyframes = this.generateKeyframes(animation);
      const animationCSS = `
        @keyframes ${animation.name} {
          ${keyframes}
        }
      `;

      this.addDynamicStyle(`animation-${animation.name}`, animationCSS);
      
      const animationValue = [
        animation.name,
        animation.duration,
        animation.timing,
        animation.delay || '0s',
        animation.iterationCount || '1',
        animation.direction || 'normal',
        animation.fillMode || 'none'
      ].join(' ');

      this.renderer.setStyle(state.element, 'animation', animationValue);
    });
  }

  /**
   * Generate keyframes for animation
   */
  private generateKeyframes(animation: AnimationConfig): string {
    // Default keyframes - can be customized per animation
    return `
      0% { opacity: 0; transform: scale(0.8); }
      50% { opacity: 0.5; transform: scale(1.1); }
      100% { opacity: 1; transform: scale(1); }
    `;
  }

  /**
   * Apply transitions
   */
  private applyTransitions(stateId: string): void {
    const state = this.styleStates.get(stateId);
    if (!state) return;

    state.transitions.forEach(transition => {
      const transitionValue = [
        transition.properties.join(', '),
        transition.duration,
        transition.timing,
        transition.delay || '0s'
      ].join(' ');

      this.renderer.setStyle(state.element, 'transition', transitionValue);
    });
  }

  /**
   * Add dynamic style to document
   */
  private addDynamicStyle(id: string, css: string): void {
    // Remove existing style if it exists
    const existingStyle = this.document.getElementById(id);
    if (existingStyle) {
      this.renderer.removeChild(this.document.head, existingStyle);
    }

    // Create new style element
    const styleElement = this.renderer.createElement('style');
    this.renderer.setAttribute(styleElement, 'id', id);
    this.renderer.setAttribute(styleElement, 'data-dynamic-style', 'true');
    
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
   * Create reactive style binding
   */
  createReactiveStyle(
    element: HTMLElement,
    styleObservable: Observable<Record<string, string>>
  ): void {
    styleObservable.subscribe(styles => {
      this.applyStyles(element, styles);
    });
  }

  /**
   * Create computed style binding
   */
  createComputedStyle(
    element: HTMLElement,
    dependencies: Observable<any>[],
    computeFn: (values: any[]) => Record<string, string>
  ): void {
    combineLatest(dependencies).pipe(
      map(values => computeFn(values))
    ).subscribe(styles => {
      this.applyStyles(element, styles);
    });
  }

  /**
   * Get computed styles for element
   */
  getComputedStyles(element: HTMLElement): Record<string, string> {
    const computed = window.getComputedStyle(element);
    const styles: Record<string, string> = {};
    
    // Get common CSS properties
    const properties = [
      'color', 'background-color', 'border', 'margin', 'padding',
      'width', 'height', 'font-size', 'font-weight', 'display'
    ];
    
    properties.forEach(prop => {
      styles[prop] = computed.getPropertyValue(prop);
    });
    
    return styles;
  }

  /**
   * Remove style state
   */
  removeStyleState(stateId: string): boolean {
    const state = this.styleStates.get(stateId);
    if (state) {
      // Remove dynamic styles
      state.animations.forEach(animation => {
        const styleElement = this.document.getElementById(`animation-${animation.name}`);
        if (styleElement) {
          this.renderer.removeChild(this.document.head, styleElement);
        }
      });
      
      return this.styleStates.delete(stateId);
    }
    return false;
  }

  /**
   * Remove interactive element
   */
  removeInteractiveElement(elementId: string): boolean {
    const interactive = this.interactiveElements.get(elementId);
    if (interactive) {
      this.renderer.removeAttribute(interactive.element, 'data-interactive-id');
      return this.interactiveElements.delete(elementId);
    }
    return false;
  }

  /**
   * Cleanup on destroy
   */
  destroy(): void {
    // Remove all dynamic styles
    const dynamicStyles = this.document.querySelectorAll('style[data-dynamic-style="true"]');
    dynamicStyles.forEach(style => {
      this.renderer.removeChild(this.document.head, style);
    });

    // Clear all maps
    this.styleStates.clear();
    this.interactiveElements.clear();
    
    // Complete subjects
    this.globalState.complete();
    this.elementStates.complete();
  }
}
